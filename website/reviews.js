(async () => {
  const section=document.querySelector('#reviews');
  if(!section)return;
  const cards=document.querySelector('#reviews-cards'),position=document.querySelector('#reviews-position'),count=document.querySelector('#reviews-count');
  const dialog=document.querySelector('#review-dialog');
  let businessUrl="",entries=[],current=0,opener,moving=false;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const initials=name=>name.trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase();
  function stars(element,rating){element.textContent='★'.repeat(rating)+'☆'.repeat(5-rating);element.setAttribute('aria-label',rating+' de 5 estrellas');}
  function fullReview(review,button){
    opener=button;document.querySelector('#review-author').textContent=review.name;
    stars(document.querySelector('#review-dialog-stars'),review.rating);
    const text=document.querySelector('#review-full-text');text.textContent=review.text||'Este cliente dejó una valoración sin comentario.';text.lang=review.language||'es';
    document.querySelector('#review-date').textContent=review.date+' · Publicada en Google Maps';
    document.querySelector('#review-profile').href=businessUrl;dialog.showModal();
  }
  function render(){
    cards.replaceChildren();
    // Current review sits in the highlighted central card, including on mobile.
    [-2,-1,0,1,2].forEach(offset=>{
      const review=entries[(current+offset+entries.length)%entries.length];
      const card=document.createElement('article');card.className='review-card';card.style.setProperty('--offset',offset);card.dataset.active=String(offset===0);card.inert=offset!==0;card.setAttribute('aria-hidden',String(offset!==0));
      card.setAttribute('aria-label','Reseña de '+review.name);
      const mark=document.createElement('span');mark.className='review-quote-mark';mark.textContent='“';mark.setAttribute('aria-hidden','true');
      const quote=document.createElement('blockquote');quote.className='review-quote';quote.lang=review.language||'es';
      const long=review.text.length>210;
      quote.textContent=long?review.text.slice(0,210).replace(/\s+\S*$/,'')+'…':review.text||'Valoración sin comentario.';
      if(!review.text)mark.style.visibility='hidden';
      card.append(quote);
      const more=document.createElement('button');more.className='review-read-more';more.type='button';more.textContent='Leer reseña completa';more.setAttribute('aria-label','Leer reseña completa de '+review.name);more.addEventListener('click',()=>fullReview(review,more));card.append(more);
      const rating=document.createElement('div');rating.className='review-stars';stars(rating,review.rating);card.prepend(rating);
      const person=document.createElement('div');person.className='review-person';
      const avatar=document.createElement('span');avatar.className='review-avatar';avatar.textContent=initials(review.name);avatar.setAttribute('aria-hidden','true');
      const name=document.createElement('a');name.className='review-person-name';name.textContent=review.name;name.href=businessUrl;name.target='_blank';name.rel='noopener noreferrer';person.append(name);const date=document.createElement('span');date.className='review-card-date';date.textContent=review.date+' · Google Maps';person.append(date);card.append(person);cards.append(card);
    });
    position.value=current;position.setAttribute('aria-valuetext','Reseña '+(current+1)+' de '+entries.length);count.textContent=(current+1)+' / '+entries.length;
  }
  function move(direction){
    if(moving||!entries.length)return;
    moving=true;
    const duration=reduced.matches?0:620;
    cards.classList.add('is-moving');
    [...cards.children].forEach((card,index)=>{const offset=index-2-direction;card.style.setProperty('--offset',offset);card.dataset.active=String(offset===0);card.inert=true;});
    setTimeout(()=>{current=(current+direction+entries.length)%entries.length;cards.classList.remove('is-moving');render();moving=false;},duration);
  }
  document.querySelector('.review-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>opener?.focus());
  dialog.addEventListener('click',event=>{if(event.target===dialog){const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();}});
  try{
    const response=await fetch('reviews-data.json');if(!response.ok)throw Error('No data');const data=await response.json();entries=data.reviews;businessUrl=data.sourceUrl;
    document.querySelector('#reviews-source').href=data.sourceUrl;position.max=entries.length-1;current=1;render();
    document.querySelector('#reviews-prev').addEventListener('click',()=>move(-1));
    document.querySelector('#reviews-next').addEventListener('click',()=>move(1));
    position.addEventListener('input',()=>{current=Number(position.value);render();});
    let touchStart;
    cards.addEventListener('touchstart',e=>{touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
    cards.addEventListener('touchend',e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){move(dx<0?1:-1);}touchStart=null;},{passive:true});
  }catch{cards.textContent='No se han podido cargar las reseñas. Recarga la página para volver a intentarlo.';}
})();
