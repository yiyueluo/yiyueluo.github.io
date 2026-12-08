import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {Miniflare} from 'miniflare';
const origin='https://yyueluo.com',secret='test-only-maintainer-key-not-production';
test('uploads stay private; receipts, validation, review and downloads work',async()=>{
 const mf=new Miniflare({modules:true,scriptPath:fileURLToPath(new URL('./.test-bundle/worker.js',import.meta.url)),compatibilityDate:'2026-05-15',d1Databases:['DB'],bindings:{ALLOWED_ORIGINS:origin,ADMIN_TOKEN:secret}});
 try{
  const db=await mf.getD1Database('DB');const schema=await readFile(new URL('./contribution-schema.sql',import.meta.url),'utf8');await db.batch(schema.split(';').filter(s=>s.trim()).map(s=>db.prepare(s)));
  const req=(p,o={})=>mf.dispatchFetch('https://api.example/contributions'+p,{...o,headers:{Origin:origin,...o.headers}});
  const upload=async(name,content,extra={})=>{const form=new FormData();Object.entries({title:'Sensor calibration example',description:'Sensor calibration measurements and a reproducible research example.',author:'Test contributor',license:'MIT',project:'Cross-project',rights:'yes',...extra}).forEach(([k,v])=>form.set(k,v));form.append('files',new File([content],name));const encoded=new Request('https://api.example',{method:'POST',body:form});const r=await req('',{method:'POST',headers:{'Content-Type':encoded.headers.get('Content-Type')},body:new Uint8Array(await encoded.arrayBuffer())});return {response:r,data:await r.json()};};
  assert.equal((await req('/review')).status,401);
  const first=await upload('calibration.json','{"sensor":1,"calibration":2}');assert.equal(first.response.status,201);assert.equal(first.data.status,'pending_review');assert.equal(first.data.report.codeExecution.status,'not_run');
  const {id,receipt}=first.data;const file=first.data.files[0];assert.ok(receipt);assert.equal((await req('/'+id)).status,404);assert.equal((await req('/'+id,{headers:{'X-Submission-Token':receipt}})).status,200);assert.equal((await req('/'+id+'/files/'+file.id)).status,404);
  const admin={Authorization:'Bearer '+secret};const review=await req('/review',{headers:admin});assert.equal((await review.json()).submissions.length,1);
  const decision={action:'publish',note:'Reviewed reproducibility, license and contents.',checks:{description:true,rights:true,reproducibility:true,code_status:true}};
  assert.equal((await req('/'+id+'/review',{method:'POST',headers:{...admin,'Content-Type':'application/json'},body:JSON.stringify({...decision,checks:{}})})).status,400);
  assert.equal((await req('/'+id+'/review',{method:'POST',headers:{...admin,'Content-Type':'application/json'},body:JSON.stringify(decision)})).status,200);
  assert.equal((await (await req('/published')).json()).submissions.length,1);
  const download=await req('/'+id+'/files/'+file.id);assert.equal(download.status,200);assert.match(download.headers.get('Content-Disposition'),/^attachment/);assert.equal(await download.text(),'{"sensor":1,"calibration":2}');
  const broken=await upload('broken.json','{bad');assert.equal(broken.data.status,'changes_requested');assert.equal(broken.data.report.passed,false);assert.equal(broken.data.files.length,0);
  const badCode=await upload('example.js','export function test( {');assert.equal(badCode.data.status,'changes_requested');
  const goodCode=await upload('example.py','def calibrate(value):\n    return value * 2\n');assert.equal(goodCode.data.report.files[0].syntax.status,'passed');assert.equal(goodCode.data.report.codeExecution.status,'not_run');
  const svg=await upload('active.svg','<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');assert.equal(svg.data.report.passed,false);
  const quota=await upload('sample.txt','sensor calibration test');assert.equal(quota.response.status,429);
  const badOrigin=await mf.dispatchFetch('https://api.example/contributions',{method:'POST',headers:{Origin:'https://bad.example'},body:'x'});assert.equal(badOrigin.status,403);
 }finally{await mf.dispose();}
});
