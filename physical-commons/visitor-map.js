window.renderVisitorMap=async function(url){
 const status=document.querySelector('[data-map-status]');
 try{
  const response=await fetch(url,{cache:'no-store'});if(!response.ok)throw new Error();
  const data=await response.json(),countries=new Map((data.countries||[]).map(x=>[x.country,Number(x.visits)]));
  document.querySelectorAll('[data-visit-total]').forEach(n=>n.textContent=Number(data.visits||0).toLocaleString());
  const max=Math.max(1,...countries.values()),names=new Intl.DisplayNames(['en'],{type:'region'});
  const base=countries.size?'Hover or select a country.':'Countries will appear as new visits are recorded.';
  document.querySelectorAll('.world-map path').forEach(path=>{
   const count=countries.get(path.dataset.country)||0,name=path.dataset.name;
   const label=`${name}: ${count.toLocaleString()} ${count===1?'visit':'visits'}`;
   path.querySelector('title').textContent=label;
   if(count){path.style.fill=`hsl(204 35% ${66-28*Math.log1p(count)/Math.log1p(max)}%)`;path.classList.add('visited');path.setAttribute('tabindex','0');path.setAttribute('role','img');path.setAttribute('aria-label',label);path.onmouseenter=path.onfocus=()=>{if(status)status.textContent=label};path.onmouseleave=path.onblur=()=>{if(status)status.textContent=base}}
  });
  const summary=document.querySelector('[data-map-summary]');if(summary)summary.textContent=Array.from(countries,([code,count])=>`${names.of(code)||code}: ${count} visits`).join('. ');
  if(status)status.textContent=base;
 }catch{if(status)status.textContent='Visitor information is temporarily unavailable.'}
};
