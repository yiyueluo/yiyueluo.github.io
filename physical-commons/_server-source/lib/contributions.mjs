import { validateFile, summarizeReports, digest, MAX_FILE, MAX_TOTAL } from './file-validation.mjs';
export const REVIEW_CHECKS=['description_match','readability','reproducibility','license_provenance','privacy_safety'];
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const licenses=new Set(['MIT','Apache-2.0','BSD-3-Clause','CC-BY-4.0','CC0-1.0','CERN-OHL-P-2.0','CERN-OHL-S-2.0','Other (review required)']);
const kinds=new Set(['Dataset','Hardware design','Firmware / code','Protocol / tutorial','Calibration / analysis']);
const projects=new Set(['Stickies','OpenTouch','Circuit2Yarn','Cross-platform','Other']);
function identity(request,env){const id=request.headers.get('oai-authenticated-user-id'),email=request.headers.get('oai-authenticated-user-email');if(!id||!email)return null;return{id,email,reviewer:(env.REVIEWER_EMAILS||'').toLowerCase().split(',').map(x=>x.trim()).filter(Boolean).includes(email.toLowerCase())}}
const rows=async statement=>(await statement.all()).results||[];
async function limitedBytes(request,limit){const reader=request.body?.getReader();if(!reader)throw Error('Request body missing.');let total=0;const chunks=[];while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();const error=Error('Upload is too large. Maximum total file size is 10 MB.');error.status=413;throw error}chunks.push(value)}const bytes=new Uint8Array(total);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength}return bytes}
async function bodyJson(request){const b=await limitedBytes(request,16000);try{return JSON.parse(new TextDecoder().decode(b))}catch{throw Error('Invalid JSON')}}
function validUrl(value){if(!value)return '';try{const u=new URL(value);if(u.protocol!=='https:'||u.username||u.password)throw Error();return u.href}catch{throw Error('Source URL must be an HTTPS link without credentials.')}}
function field(form,key,min,max){const s=String(form.get(key)||'').trim();if(s.length<min||s.length>max)throw Error(`${key}: use ${min}–${max} characters.`);return s}
function publicSubmission(row,files){return{id:row.id,title:row.title,description:row.description,project:row.project,kind:row.kind,license:row.license,sourceUrl:row.source_url,author:row.author_name,publishedAt:row.published_at,files:files.map(f=>({id:f.id,name:f.name,size:f.size,sha256:f.sha256,description:f.description,url:`/api/contributions/${row.id}/files/${f.id}`}))}}
async function detail(db,row){const files=await rows(db.prepare('SELECT * FROM submission_files WHERE submission_id=? ORDER BY name').bind(row.id));const events=await rows(db.prepare('SELECT action,note,checklist,created_at FROM review_events WHERE submission_id=? ORDER BY created_at').bind(row.id));return{...publicSubmission(row,files),status:row.status,createdAt:row.created_at,revisionOf:row.revision_of,keywords:JSON.parse(row.keywords),report:JSON.parse(row.report),reviewerNote:row.reviewer_note,files:files.map(f=>({...publicSubmission(row,[f]).files[0],expectedFields:JSON.parse(f.expected_fields),report:JSON.parse(f.report)})),events:events.map(e=>({...e,checklist:JSON.parse(e.checklist)}))}}
export async function handleContributions(request,env){
 const url=new URL(request.url),parts=url.pathname.split('/').filter(Boolean).slice(2),user=identity(request,env),db=env.DB,bucket=env.BUCKET;
 if(!db)return json({error:'Contribution service temporarily unavailable.'},503);
 try{
  if(request.method==='GET'&&parts[0]==='me')return json({signedIn:!!user,reviewer:!!user?.reviewer});
  if(request.method==='GET'&&parts[0]==='published'){
   const submissions=await rows(db.prepare("SELECT * FROM submissions WHERE status='published' ORDER BY published_at DESC LIMIT 100"));const result=[];for(const s of submissions)result.push(publicSubmission(s,await rows(db.prepare('SELECT * FROM submission_files WHERE submission_id=?').bind(s.id))));return json({submissions:result});
  }
  if(request.method==='GET'&&parts[0]==='mine'){
   if(!user)return json({error:'Sign in to see your submissions.'},401);const list=await rows(db.prepare('SELECT * FROM submissions WHERE author_id=? ORDER BY created_at DESC LIMIT 100').bind(user.id));return json({submissions:list.map(s=>({id:s.id,title:s.title,status:s.status,createdAt:s.created_at,reviewerNote:s.reviewer_note}))});
  }
  if(request.method==='GET'&&parts[0]==='review'){
   if(!user?.reviewer)return json({error:'Maintainer access required.'},403);const list=await rows(db.prepare("SELECT id,title,author_name,project,kind,status,created_at FROM submissions ORDER BY created_at DESC LIMIT 100"));return json({submissions:list});
  }
  if(request.method==='POST'){
   if(!user)return json({error:'Sign in before submitting or reviewing.'},401);
   if(request.headers.get('origin')!==url.origin)return json({error:'Same-origin request required.'},403);
  }
  if(request.method==='POST'&&parts.length===0){
   if(!bucket)return json({error:'File storage unavailable. Please try again.'},503);
   if(!request.headers.get('content-type')?.startsWith('multipart/form-data'))return json({error:'A multipart file upload is required.'},415);
   const bytes=await limitedBytes(request,MAX_TOTAL+128*1024);const form=await new Request(url,{method:'POST',headers:{'Content-Type':request.headers.get('content-type')},body:bytes}).formData();
   const id=field(form,'requestId',36,36);if(!uuid.test(id))throw Error('Invalid submission identifier.');
   const existing=await db.prepare('SELECT * FROM submissions WHERE id=?').bind(id).first();if(existing){if(existing.author_id!==user.id)return json({error:'Submission identifier is already in use.'},409);return json(await detail(db,existing),200)}
   const quota=await db.prepare('SELECT COUNT(*) AS n FROM submissions WHERE author_id=? AND created_at>?').bind(user.id,Date.now()-86400000).first();if(quota.n>=10)return json({error:'Submission limit reached: 10 per day. Please try tomorrow.'},429);
   const title=field(form,'title',8,140),description=field(form,'description',60,4000),authorName=field(form,'authorName',2,100),project=field(form,'project',1,40),kind=field(form,'kind',1,40),license=field(form,'license',1,100),sourceUrl=validUrl(field(form,'sourceUrl',0,500));
   if(!projects.has(project)||!kinds.has(kind)||!licenses.has(license))throw Error('Choose a valid project, contribution type, and license.');
   if(form.get('rights')!=='yes')throw Error('Confirm sharing rights and that private participant data and credentials have been removed.');
   const keywords=field(form,'keywords',5,300).split(',').map(x=>x.trim()).filter(Boolean);if(keywords.length<2||keywords.length>12||keywords.some(k=>k.length<3||k.length>40))throw Error('Provide 2–12 descriptive keywords, separated by commas.');
   const revisionOf=String(form.get('revisionOf')||'').trim()||null;if(revisionOf){const parent=await db.prepare('SELECT author_id FROM submissions WHERE id=?').bind(revisionOf).first();if(!parent||parent.author_id!==user.id)throw Error('You can only revise your own submission.');}
   const files=form.getAll('files');if(files.length<1||files.length>5||files.some(f=>typeof f==='string'||!f.name))throw Error('Upload 1–5 named files.');if(files.reduce((n,f)=>n+f.size,0)>MAX_TOTAL||files.some(f=>f.size>MAX_FILE))throw Error('Maximum: 5 MB per file, 10 MB total.');if(new Set(files.map(f=>f.name)).size!==files.length)throw Error('Filenames must be unique within a submission.');
   let metadata;try{metadata=JSON.parse(String(form.get('fileMetadata')||'[]'))}catch{throw Error('Invalid file descriptions.')}if(!Array.isArray(metadata)||metadata.length!==files.length)throw Error('Describe each uploaded file.');
   for(let i=0;i<files.length;i++){const m=metadata[i];if(m.name!==files[i].name||typeof m.description!=='string'||m.description.trim().length<20||m.description.length>1000)throw Error('Each file needs a matching filename and a 20–1000 character description.');if(!Array.isArray(m.expectedFields)||m.expectedFields.length>40||m.expectedFields.some(f=>typeof f!=='string'||!f||f.length>80))throw Error('Invalid declared columns/fields.');if(kind==='Dataset'&&/\.(csv|tsv|json)$/i.test(files[i].name)&&!m.expectedFields.length)throw Error('For CSV/TSV/JSON datasets, declare the columns or top-level fields you expect.');}
   const now=Date.now();const reserved=await db.prepare("INSERT OR IGNORE INTO submissions (id,author_id,author_name,title,description,project,kind,license,source_url,keywords,status,report,revision_of,created_at) VALUES (?,?,?,?,?,?,?,?,?,?,'validating','{}',?,?)").bind(id,user.id,authorName,title,description,project,kind,license,sourceUrl,JSON.stringify(keywords),revisionOf,now).run();
   if(!reserved.meta?.changes)return json({error:'This submission is already being processed. Refresh My submissions.'},409);
   const fileRows=[],reports=[];
   try{
    for(let i=0;i<files.length;i++){const content=new Uint8Array(await files[i].arrayBuffer());const report=await validateFile(files[i].name,content,metadata[i],{title,description,keywords});const fileId=crypto.randomUUID(),key=`quarantine/${id}/${fileId}`;await bucket.put(key,content,{httpMetadata:{contentType:'application/octet-stream'},customMetadata:{sha256:report.sha256}});fileRows.push({id:fileId,key,name:files[i].name,size:content.length,report,metadata:metadata[i]});reports.push(report)}
    const report=summarizeReports(reports);if(license==='Other (review required)')report.licensingNote='This contribution is not assumed to be unrestricted open source; the maintainer must inspect the actual license.';
    const status=report.passed?'pending_review':'validation_failed';
    await db.batch([...fileRows.map(f=>db.prepare('INSERT INTO submission_files (id,submission_id,object_key,name,size,sha256,description,expected_fields,report) VALUES (?,?,?,?,?,?,?,?,?)').bind(f.id,id,f.key,f.name,f.size,f.report.sha256,f.metadata.description,JSON.stringify(f.metadata.expectedFields),JSON.stringify(f.report))),db.prepare('UPDATE submissions SET status=?,report=? WHERE id=?').bind(status,JSON.stringify(report),id),db.prepare('INSERT INTO review_events (id,submission_id,actor_id,action,note,checklist,created_at) VALUES (?,?,?,?,?,?,?)').bind(crypto.randomUUID(),id,user.id,'submitted',`Automated validation: ${report.passed?'passed; awaiting maintainer review':'failed; revision required'}`,'{}',now)]);
    return json(await detail(db,await db.prepare('SELECT * FROM submissions WHERE id=?').bind(id).first()),201);
   }catch(e){await db.prepare("UPDATE submissions SET status='validation_failed',report=? WHERE id=?").bind(JSON.stringify({passed:false,requiresHumanReview:true,errors:['Validation or storage did not complete. Submit a revised version.']}),id).run();throw e}
  }
  if(parts.length>=1&&uuid.test(parts[0])){
   const id=parts[0],submission=await db.prepare('SELECT * FROM submissions WHERE id=?').bind(id).first();if(!submission)return json({error:'Submission not found.'},404);
   const canRead=submission.status==='published'||user?.id===submission.author_id||user?.reviewer;
   if(request.method==='GET'&&parts.length===1){if(!canRead)return json({error:'Submission not found.'},404);if(submission.status==='published'&&!user?.reviewer&&user?.id!==submission.author_id){const files=await rows(db.prepare('SELECT * FROM submission_files WHERE submission_id=?').bind(id));return json(publicSubmission(submission,files))}return json(await detail(db,submission))}
   if(request.method==='GET'&&parts[1]==='files'&&uuid.test(parts[2]||'')){
    if(!canRead)return json({error:'File not found.'},404);const file=await db.prepare('SELECT * FROM submission_files WHERE submission_id=? AND id=?').bind(id,parts[2]).first();if(!file||!bucket)return json({error:'File not found.'},404);const object=await bucket.get(file.object_key);if(!object)return json({error:'File unavailable.'},404);return new Response(object.body,{headers:{'Content-Type':'application/octet-stream','Content-Disposition':`attachment; filename="${file.name.replace(/[^a-zA-Z0-9 .()_-]/g,'_')}"`,'X-Content-Type-Options':'nosniff','Content-Security-Policy':"sandbox; default-src 'none'",'Cache-Control':'no-store'}});
   }
   if(request.method==='POST'&&parts[1]==='review'){
    if(!user.reviewer)return json({error:'Maintainer access required.'},403);const data=await bodyJson(request);if(!['approve','request_changes','reject'].includes(data.action)||typeof data.note!=='string'||data.note.trim().length<10||data.note.length>3000)throw Error('Choose a decision and write a review note of 10–3000 characters.');
    if(!['pending_review','validation_failed'].includes(submission.status))return json({error:'This submission has already been reviewed or is still processing.'},409);
    if(data.action==='approve'){
     if(submission.status!=='pending_review'||!JSON.parse(submission.report).passed)return json({error:'Automated validation must pass before publication. Ask for a revised submission.'},422);
     if(!REVIEW_CHECKS.every(key=>data.checklist?.[key]===true))return json({error:'Complete all five review checks before publishing.'},422);
     const files=await rows(db.prepare('SELECT * FROM submission_files WHERE submission_id=?').bind(id));if(!files.length||!bucket)return json({error:'Submission files are unavailable.'},422);
     for(const file of files){const object=await bucket.get(file.object_key);if(!object)return json({error:'A submission file is missing.'},422);const bytes=new Uint8Array(await object.arrayBuffer());if(await digest(bytes)!==file.sha256)return json({error:'File integrity changed. Publication blocked.'},422);const report=await validateFile(file.name,bytes,{description:file.description,expectedFields:JSON.parse(file.expected_fields)},{title:submission.title,description:submission.description,keywords:JSON.parse(submission.keywords)});if(!report.passed)return json({error:'A file no longer passes validation. Publication blocked.',report},422)}
    }
    const status=data.action==='approve'?'published':data.action==='request_changes'?'changes_requested':'rejected',now=Date.now();
    const result=await db.batch([db.prepare('UPDATE submissions SET status=?,reviewer_note=?,published_at=? WHERE id=? AND status=?').bind(status,data.note.trim(),status==='published'?now:null,id,submission.status),db.prepare('INSERT INTO review_events (id,submission_id,actor_id,action,note,checklist,created_at) SELECT ?,?,?,?,?,?,? WHERE changes()>0').bind(crypto.randomUUID(),id,user.id,data.action,data.note.trim(),JSON.stringify(data.checklist||{}),now)]);
    if(!result[0].meta?.changes)return json({error:'Another reviewer changed this submission. Refresh the queue.'},409);return json(await detail(db,await db.prepare('SELECT * FROM submissions WHERE id=?').bind(id).first()));
   }
  }
  return json({error:'Not found.'},404);
 }catch(e){return json({error:String(e.message||'Unable to process contribution.').slice(0,300)},e.status||400)}
}
