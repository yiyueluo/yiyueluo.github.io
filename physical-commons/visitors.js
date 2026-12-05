(async()=>{
 const endpoint=window.PHYSICAL_COMMONS_ANALYTICS?.replace(/\/$/,'');
 const status=document.querySelector('[data-map-status]');
 if(!endpoint){if(status)status.textContent='Visitor tracking is awaiting connection to the free analytics service.';return;}
 const optedOut=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
 try{
  if(!optedOut){
   let session;
   try{const previous=JSON.parse(sessionStorage.getItem('pc-visit')||'null');const now=Date.now();session=previous&&now-previous.last<1800000?previous.id:crypto.randomUUID();sessionStorage.setItem('pc-visit',JSON.stringify({id:session,last:now}));}catch{session=null;}
   if(session)await fetch(endpoint+'/visit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({session}),credentials:'omit',referrerPolicy:'no-referrer'});
  }
  if(status)await window.renderVisitorMap(endpoint+'/stats');
 }catch{if(status)status.textContent='Visitor information is temporarily unavailable.';}
})();
