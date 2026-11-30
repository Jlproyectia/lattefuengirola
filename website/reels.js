(() => {
 const track=document.querySelector('#reels-track');if(!track)return;
 const cards=[...track.querySelectorAll('.reel-card')],dots=document.querySelector('.reels-dots');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stops=[],page=0;
 function update(){page=stops.reduce((best,x,i)=>Math.abs(x-track.scrollLeft)<Math.abs(stops[best]-track.scrollLeft)?i:best,0);[...dots.children].forEach((dot,i)=>dot.setAttribute('aria-pressed',String(i===page)));}
 function go(i){track.scrollTo({left:stops[(i+stops.length)%stops.length],behavior:reduced.matches?'instant':'smooth'});}
 function layout(){const step=cards[0].getBoundingClientRect().width+(parseFloat(getComputedStyle(track).gap)||0),max=Math.max(0,track.scrollWidth-track.clientWidth);stops=[0];for(let x=step;x<max-2;x+=step)stops.push(x);if(max>2)stops.push(max);dots.replaceChildren();stops.forEach((_,i)=>{const dot=document.createElement('button');dot.type='button';dot.setAttribute('aria-label',`Mostrar Reel ${i+1}`);dot.addEventListener('click',()=>go(i));dots.append(dot);});update();}
 document.querySelector('#reels-prev').addEventListener('click',()=>go(page-1));document.querySelector('#reels-next').addEventListener('click',()=>go(page+1));
 track.addEventListener('scroll',update,{passive:true});track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();go(page+(e.key==='ArrowRight'?1:-1));}});new ResizeObserver(layout).observe(track);
 const icons={play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',pause:'<path d="M9 5v14M16 5v14" stroke-width="3"/>',muted:'<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="m16 9 6 6m0-6-6 6"/>',sound:'<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>'};
 const svg=type=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[type]}</svg>`;
 const states=[];
 function play(state){
  if(document.hidden||!state.visible||state.pending||!state.video.paused)return;
  state.pending=true;
  state.video.play().then(()=>{if(!state.visible||document.hidden)state.video.pause();}).catch(error=>{
    if(error.name==='NotAllowedError')state.video.muted=true;
    state.interrupted=error.name==='AbortError';
  }).finally(()=>{state.pending=false;if(state.interrupted&&state.visible&&!document.hidden){state.interrupted=false;clearTimeout(state.timer);state.timer=setTimeout(()=>play(state),100);}});
 }
 cards.forEach((card,i)=>{
  const trigger=card.querySelector('.reel-trigger'),poster=card.querySelector('img');
  trigger.hidden=true;trigger.replaceChildren();trigger.classList.add('reel-retry');trigger.textContent='Reintentar vídeo';trigger.setAttribute('aria-label',`Reintentar Reel ${i+1}`);
  const video=document.createElement('video');video.className='reel-inline-video';video.playsInline=true;video.muted=true;video.defaultMuted=true;video.loop=true;video.preload='none';video.poster=poster.src;video.dataset.src=card.dataset.video;video.setAttribute('aria-label',`Reel ${i+1} de Latte Brew Lab`);video.setAttribute('playsinline','');video.setAttribute('muted','');
  const state={video,trigger,visible:false,pending:false,timer:null};states.push(state);
  const controls=document.createElement('div');controls.className='reel-video-controls';
  const sound=document.createElement('button');sound.type='button';
  const sync=()=>{sound.innerHTML=svg(video.muted?'muted':'sound');sound.setAttribute('aria-label',`${video.muted?'Activar':'Silenciar'} sonido del Reel ${i+1}`);};
  sound.addEventListener('click',()=>{const mute=!video.muted;states.forEach(s=>s.video.muted=true);video.muted=mute;sync();});
  trigger.addEventListener('click',()=>{state.userPaused=false;if(video.error)video.load();video.play().catch(()=>{trigger.textContent='Reintentar vídeo';trigger.hidden=false;});});
  video.addEventListener('canplay',()=>play(state));
  video.addEventListener('playing',()=>{trigger.hidden=true;sync();});video.addEventListener('pause',sync);video.addEventListener('volumechange',sync);video.addEventListener('error',()=>{trigger.hidden=false;trigger.textContent='Reintentar vídeo';});
  controls.append(sound);card.append(video,controls);sync();
 });
 function load(state){if(!state.video.getAttribute('src')){state.video.preload='auto';state.video.src=state.video.dataset.src;}}
 const nearby=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){load(states[cards.indexOf(entry.target)]);nearby.unobserve(entry.target);}}),{rootMargin:'600px 220px'});
 const visibility=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const state=states[cards.indexOf(entry.target)],ratio=entry.intersectionRatio;
   // Different entry/exit thresholds prevent rapid play/pause at viewport edges.
   const visible=entry.isIntersecting&&(state.visible?ratio>.15:ratio>=.55);
   if(visible===state.visible)return;
   state.visible=visible;clearTimeout(state.timer);
   if(visible){load(state);state.timer=setTimeout(()=>play(state),100);}
   else{state.video.pause();state.video.muted=true;}
 }),{threshold:[0,.15,.55]});
 cards.forEach(card=>{nearby.observe(card);visibility.observe(card);});
 document.addEventListener('visibilitychange',()=>states.forEach(s=>document.hidden?s.video.pause():play(s)));layout();
})();
