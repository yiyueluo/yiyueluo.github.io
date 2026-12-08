import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Miniflare} from 'miniflare';
import {fileURLToPath} from 'node:url';
test('real D1 visits deduplicate retries, aggregate countries, and reject invalid traffic',async()=>{
 const mf=new Miniflare({modules:true,scriptPath:fileURLToPath(new URL('./.test-bundle/worker.js',import.meta.url)),compatibilityDate:'2026-05-15',d1Databases:['DB'],bindings:{ALLOWED_ORIGINS:'https://yyueluo.com'},cf:{country:'US'}});
 try{
  const db=await mf.getD1Database('DB');
  const sql=await readFile(new URL('./schema.sql',import.meta.url),'utf8');
  const start=sql.indexOf('CREATE TRIGGER');
  await db.batch([...sql.slice(0,start).split(';').filter(s=>s.trim()),sql.slice(start)].map(s=>db.prepare(s)));
  const visit=(id,extra={},origin='https://yyueluo.com')=>mf.dispatchFetch('https://counter.example/visit',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify({session:id})});
  const first=crypto.randomUUID();
  assert.equal((await visit(first)).status,200);assert.equal((await visit(first)).status,200);
  assert.equal((await visit(crypto.randomUUID(),{},'https://other.example')).status,403);
  assert.equal((await visit('bad')).status,400);
  assert.equal((await visit(crypto.randomUUID(),{DNT:'1'})).status,200);
  assert.equal((await visit(crypto.randomUUID(),{'User-Agent':'TestBot'})).status,200);
  assert.equal((await mf.dispatchFetch('https://counter.example/visit',{method:'POST',headers:{Origin:'https://yyueluo.com','Content-Type':'application/json'},body:'x'.repeat(257)})).status,413);
  await visit(crypto.randomUUID());
  const response=await mf.dispatchFetch('https://counter.example/stats',{headers:{Origin:'https://yyueluo.com'}});
  const stats=await response.json();assert.equal(stats.visits,2);assert.deepEqual(stats.countries,[{country:'US',visits:2}]);
  assert.equal(response.headers.get('Access-Control-Allow-Origin'),'https://yyueluo.com');
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM sessions').first()).n,2);
 }finally{await mf.dispose();}
});
