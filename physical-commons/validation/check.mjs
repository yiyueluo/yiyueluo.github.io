import fs from 'node:fs/promises';
import path from 'node:path';
import {validateFile,summarizeReports,MAX_TOTAL} from './file-validation.mjs';
const root=path.resolve(process.argv[2]||'physical-commons/contributions');let failed=false,checked=0;
for(const item of await fs.readdir(root,{withFileTypes:true})){
 if(!item.isDirectory())continue;const folder=path.join(root,item.name);
 try{
  const data=JSON.parse(await fs.readFile(path.join(folder,'submission.json'),'utf8'));
  for(const key of ['title','description','author','license','limitations'])if(typeof data[key]!=='string'||!data[key].trim())throw Error(`Missing ${key}`);
  if(!Array.isArray(data.files)||!data.files.length||data.files.length>5)throw Error('Declare 1–5 files');
  let total=0;const reports=[],names=new Set();
  for(const file of data.files){if(typeof file.name!=='string'||path.basename(file.name)!==file.name||names.has(file.name))throw Error('Invalid or duplicate filename');names.add(file.name);if(!file.description?.trim())throw Error('Missing file description');if(file.expectedFields&&!Array.isArray(file.expectedFields))throw Error('expectedFields must be an array');const stat=await fs.lstat(path.join(folder,file.name));if(!stat.isFile()||stat.isSymbolicLink())throw Error('Only regular files are accepted');const bytes=new Uint8Array(await fs.readFile(path.join(folder,file.name)));total+=bytes.length;reports.push(await validateFile(file.name,bytes,file,data));}
  if(total>MAX_TOTAL)throw Error('Submission exceeds 10 MB');
  const extra=(await fs.readdir(folder)).filter(n=>n!=='submission.json'&&!names.has(n));if(extra.length)throw Error('Undeclared files: '+extra.join(', '));
  const summary=summarizeReports(reports);console.log(JSON.stringify({submission:item.name,...summary},null,2));if(!summary.passed)failed=true;checked++;
 }catch(e){failed=true;console.error(item.name+': '+e.message)}
}
console.log(`${checked} submissions checked. Human review is always required.`);if(failed)process.exitCode=1;
