import {handleContributions} from './contributions.mjs';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export default {
 async fetch(request, env) {
  const origin=request.headers.get('Origin');
  const allowed=(env.ALLOWED_ORIGINS||'https://yyueluo.com').split(',');
  const cors=allowed.includes(origin)?{'Access-Control-Allow-Origin':origin}:{};
  const reply=(data,status=200)=>Response.json(data,{status,headers:{...cors,'Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'}});
  if(origin&&!allowed.includes(origin))return reply({error:'Origin not allowed'},403);
  const path=new URL(request.url).pathname;
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers:{...cors,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type, Authorization, X-Submission-Token','Vary':'Origin'}});
  if(path.startsWith('/contributions')) {
   if(request.method==='POST'&&!allowed.includes(origin))return reply({error:'Origin required'},403);
   const response=await handleContributions(request,env);const headers=new Headers(response.headers);for(const [key,value] of Object.entries(cors))headers.set(key,value);headers.set('Vary','Origin');return new Response(response.body,{status:response.status,headers});
  }
  if(!env.DB)return reply({error:'Tracking not configured'},503);
  try {
   if(path==='/stats'&&request.method==='GET') {
    const [totals,countries]=await env.DB.batch([
     env.DB.prepare('SELECT COALESCE(SUM(visits),0) AS visits, MIN(first_seen) AS started_at FROM countries'),
     env.DB.prepare("SELECT country, visits FROM countries WHERE country != 'XX' ORDER BY visits DESC")
    ]);
    return reply({...totals.results[0],countries:countries.results,updatedAt:new Date().toISOString()});
   }
   if(path!=='/visit'||request.method!=='POST')return reply({error:'Not found'},404);
   if(!origin||!allowed.includes(origin))return reply({error:'Origin required'},403);
   if(request.headers.get('DNT')==='1'||request.headers.get('Sec-GPC')==='1'||/bot|crawler|spider|headless|preview/i.test(request.headers.get('User-Agent')||''))return reply({ignored:true});
   if(!request.headers.get('Content-Type')?.startsWith('application/json'))return reply({error:'JSON required'},415);
   // Bound the stream rather than trusting Content-Length.
   const reader=request.body?.getReader();let bytes=0,parts=[];
   if(!reader)return reply({error:'Body required'},400);
   for(;;){const {done,value}=await reader.read();if(done)break;bytes+=value.length;if(bytes>256){await reader.cancel();return reply({error:'Body too large'},413);}parts.push(value);}
   const raw=new Uint8Array(bytes);let offset=0;for(const p of parts){raw.set(p,offset);offset+=p.length;}
   let data;try{data=JSON.parse(new TextDecoder().decode(raw));}catch{return reply({error:'Invalid JSON'},400);}
   if(!UUID.test(data?.session||''))return reply({error:'Invalid session'},400);
   const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data.session));
   const id=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
   const code=request.cf?.country;
   const country=typeof code==='string'&&/^[A-Z]{2}$/.test(code)&&!['XX','T1'].includes(code)?code:'XX';
   // A primary key and insert trigger make retries atomic and idempotent.
   await env.DB.prepare('INSERT OR IGNORE INTO sessions (id,country,created_at) VALUES (?,?,?)').bind(id,country,Date.now()).run();
   return reply({ok:true});
  }catch{return reply({error:'Visitor information temporarily unavailable'},503);}
 },
 async scheduled(event,env){await env.DB.prepare("DELETE FROM contributions WHERE status!='published' AND created_at < ?").bind(Date.now()-30*86400000).run();await env.DB.prepare('DELETE FROM sessions WHERE created_at < ?').bind(Date.now()-90*86400000).run();}
};
