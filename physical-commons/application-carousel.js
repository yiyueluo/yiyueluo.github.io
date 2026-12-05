(()=>{
 const track=document.querySelector('#application-track');if(!track)return;
 const root=track.closest('.application-carousel'),cards=[...track.querySelectorAll('figure')];
 const controls=root.querySelector('.carousel-controls'),prev=root.querySelector('[data-carousel-prev]'),next=root.querySelector('[data-carousel-next]'),status=root.querySelector('[data-carousel-status]');
 controls.hidden=false;status.setAttribute('aria-live','off');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');let timer;
 const step=()=>cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:track.clientWidth;
 function update(){const width=step(),first=Math.round(track.scrollLeft/width),visible=Math.max(1,Math.round(track.clientWidth/width));prev.disabled=track.scrollLeft<2;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-2;const last=Math.min(cards.length,first+visible);status.textContent=first+1===last?`${last} of ${cards.length}`:`${first+1}–${last} of ${cards.length}`}
 function move(direction){const width=step(),index=Math.round(track.scrollLeft/width);track.scrollTo({left:(index+direction)*width,behavior:reduce.matches?'instant':'smooth'})}
 function schedule(delay=5000){clearTimeout(timer);if(document.hidden)return;timer=setTimeout(()=>{if(track.scrollLeft+track.clientWidth>=track.scrollWidth-2)track.scrollTo({left:0,behavior:reduce.matches?'instant':'smooth'});else move(1);schedule()},delay)}
 prev.addEventListener('click',()=>{move(-1);schedule()});next.addEventListener('click',()=>{move(1);schedule()});
 track.addEventListener('pointerdown',()=>schedule(8000));track.addEventListener('wheel',()=>schedule(8000),{passive:true});
 track.addEventListener('keydown',e=>{if(e.target!==track)return;if(['ArrowRight','ArrowLeft','Home','End'].includes(e.key)){e.preventDefault();if(e.key==='Home'||e.key==='End')track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:reduce.matches?'instant':'smooth'});else move(e.key==='ArrowRight'?1:-1);schedule(8000)}});
 let scheduled=false;track.addEventListener('scroll',()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{update();scheduled=false})},{passive:true});
 document.addEventListener('visibilitychange',()=>schedule());new ResizeObserver(update).observe(track);update();schedule();
})();
