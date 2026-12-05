export const MATERIALS = new Set(['stickies-source.zip','sensing-sticky.hex','feedback-sticky.hex','stickies-ble-api.md','stickies-LICENSE.txt','stickies-firmware-setup.md','readout-gerbers.zip','glove-top-large.zip','glove-bottom-large.zip','readout-bom.csv','readout-positions.csv','glove-cut-large.svg','housing-top.stl','housing-bottom.stl','session-template.json','manifest.json','circuit2yarn-sensor-reference.csv','circuit2yarn-build-materials.csv','circuit2yarn-workflow.md']);
const TARGETS = new Set(['site','stickies','glove']);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const headers = {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
const json = (body,status=200) => new Response(JSON.stringify(body),{status,headers});
export const isAutomated = r => /bot|crawler|spider|headless|preview|slurp/i.test(r.headers.get('user-agent') || '') || /prefetch|prerender/i.test(r.headers.get('sec-purpose') || r.headers.get('purpose') || '');
const optedOut = r => r.headers.get('sec-gpc') === '1' || r.headers.get('dnt') === '1';
async function hash(id) { const b = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)); return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join(''); }
const rows = async p => (await p.all()).results || [];
export async function getStats(db) {
 const [totals,likes,downloads,dailyVisits,dailyDownloads,countries] = await Promise.all([
  db.prepare('SELECT (SELECT COUNT(*) FROM visits) AS visits, (SELECT COUNT(*) FROM visitors) AS visitors, (SELECT COALESCE(SUM(count),0) FROM downloads) AS downloads, (SELECT MIN(created_at) FROM visits) AS started_at').first(),
  rows(db.prepare('SELECT target, COUNT(*) AS count FROM likes GROUP BY target')),
  rows(db.prepare('SELECT material, SUM(count) AS count FROM downloads GROUP BY material ORDER BY count DESC, material')),
  rows(db.prepare("SELECT date(created_at / 1000, 'unixepoch') AS day, COUNT(*) AS visits FROM visits WHERE created_at >= ? GROUP BY day ORDER BY day DESC").bind(Date.now()-30*86400000)),
  rows(db.prepare('SELECT day, SUM(count) AS downloads FROM downloads WHERE day >= ? GROUP BY day ORDER BY day DESC').bind(new Date(Date.now()-30*86400000).toISOString().slice(0,10))),
  rows(db.prepare('SELECT country, COUNT(*) AS visits FROM visits WHERE country IS NOT NULL GROUP BY country ORDER BY visits DESC'))
 ]);
 return {...totals,likes:Object.fromEntries(likes.map(x=>[x.target,x.count])),materials:downloads,dailyVisits,dailyDownloads,countries,updatedAt:new Date().toISOString()};
}
export async function handleApi(request,db) {
 if (!db) return json({error:'Metrics temporarily unavailable'},503);
 const path=new URL(request.url).pathname;
 try {
  if (path==='/api/stats' && request.method==='GET') return json(await getStats(db));
  if (!['/api/visit','/api/like','/api/like-state'].includes(path) || request.method!=='POST') return json({error:'Not found'},404);
  const origin=request.headers.get('origin');
  if (origin!==new URL(request.url).origin) return json({error:'Same-origin request required'},403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json({error:'JSON required'},415);
  if (Number(request.headers.get('content-length') || 0)>1024) return json({error:'Request too large'},413);
  const raw=await request.text(); if(raw.length>1024)return json({error:'Request too large'},413);
  let data;try{data=JSON.parse(raw)}catch{return json({error:'Invalid JSON'},400)}
  if (!data || !UUID.test(data.visitor || '')) return json({error:'Invalid browser identifier'},400);
  const visitor=await hash(data.visitor), now=Date.now();
  if (path==='/api/like-state') {
   const liked=await rows(db.prepare('SELECT target FROM likes WHERE visitor_id = ?').bind(visitor));
   return json({liked:liked.map(x=>x.target)});
  }
  if (isAutomated(request)) return json({ignored:true});
  if (path==='/api/visit') {
   if (optedOut(request)) return json({ignored:true});
   if (!UUID.test(data.session || '')) return json({error:'Invalid session identifier'},400);
   const session=await hash(data.session);
   // Prefer edge metadata; the browser can supply a country-only hint from
   // same-origin Cloudflare trace when the hosting proxy omits it. Never use this for authorization.
   const edgeCountry=request.cf?.country || request.headers.get('cf-ipcountry') || data.country;
   const country=typeof edgeCountry==='string' && /^[A-Z]{2}$/.test(edgeCountry) && edgeCountry!=='XX' ? edgeCountry : null;
   await db.batch([
    db.prepare('INSERT OR IGNORE INTO visitors (id,first_seen) VALUES (?,?)').bind(visitor,now),
    db.prepare('INSERT OR IGNORE INTO visits (id,visitor_id,created_at,country) SELECT ?,?,?,? WHERE (SELECT COUNT(*) FROM visits WHERE visitor_id=? AND created_at>=?) < 100').bind(session,visitor,now,country,visitor,now-86400000),
    db.prepare('UPDATE visits SET country=? WHERE id=? AND visitor_id=? AND country IS NULL AND created_at>=? AND ? IS NOT NULL').bind(country,session,visitor,now-30*60*1000,country)
   ]);
   return json({ok:true});
  }
  if (!TARGETS.has(data.target) || typeof data.liked!=='boolean') return json({error:'Invalid like'},400);
  if(data.liked) await db.prepare('INSERT OR IGNORE INTO likes (visitor_id,target,created_at) VALUES (?,?,?)').bind(visitor,data.target,now).run();
  else await db.prepare('DELETE FROM likes WHERE visitor_id=? AND target=?').bind(visitor,data.target).run();
  const total=await db.prepare('SELECT COUNT(*) AS count FROM likes WHERE target=?').bind(data.target).first();
  return json({liked:data.liked,count:total.count});
 } catch { return json({error:'Metrics temporarily unavailable. Please try again.'},503); }
}
export async function handleDownload(request,db) {
 const url=new URL(request.url), file=decodeURIComponent(url.pathname.split('/').pop() || '');
 if(!MATERIALS.has(file))return new Response('Material not found',{status:404});
 // Counts a valid download start, not completion or a unique person.
 // Failure to record metrics must never prevent access to the research files.
 if(request.method==='GET' && url.searchParams.get('count')!=='0' && !optedOut(request) && !isAutomated(request) && db) {
  try { await db.prepare('INSERT INTO downloads (day,material,count) VALUES (?,?,1) ON CONFLICT(day,material) DO UPDATE SET count=count+1').bind(new Date().toISOString().slice(0,10),file).run(); }catch{}
 }
 return new Response(null,{status:302,headers:{Location:'/materials/'+file,'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}
