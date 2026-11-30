const maps = 'https://www.google.com/maps/dir/?api=1&destination=Latte+Brew+Lab,+Paseo+Maritimo+Rey+de+Espana+95,+Fuengirola';
document.querySelectorAll('.directions').forEach(link => link.href = maps);
const dialog = document.querySelector('#space-dialog');
document.querySelector('#space-button').addEventListener('click',()=>dialog.showModal());
document.querySelector('.close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
const translations={es:{menu:'Carta',space:'El espacio',visit:'Visítanos',subtitle:'Café, algo dulce y tiempo para ti.',viewMenu:'Ver la carta',directions:'Cómo llegar',spaceTitle:'Tu pausa, frente al mar.',spaceText:'Nos encontrarás en el Paseo Marítimo de Fuengirola. Ven a tomar un café, descubrir tu próximo favorito y disfrutar del momento.',headline:['El buen café','tiene otro nivel.']},en:{menu:'Menu',space:'Our place',visit:'Visit us',subtitle:'Coffee, a little sweetness, and time for you.',viewMenu:'View the menu',directions:'Get directions',spaceTitle:'Your pause, by the sea.',spaceText:'Find us on the seafront in Fuengirola. Drop in for a coffee, discover your next favourite and enjoy the moment.',headline:['Good coffee.','On another level.']}};
document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{const lang=button.dataset.lang;document.documentElement.lang=lang;document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=translations[lang][el.dataset.i18n]);document.querySelectorAll('#headline span').forEach((el,i)=>el.textContent=translations[lang].headline[i]);document.querySelector('#moments-title').textContent=lang==='es'?'Elige tu momento.':'Choose your moment.';document.querySelector('.moments-footer>a').textContent=lang==='es'?'Explora nuestra carta':'Explore our menu';document.querySelectorAll('[data-lang]').forEach(el=>{el.classList.toggle('active',el===button);el.setAttribute('aria-pressed',String(el===button));});}));
const scrollHeader=document.querySelector('.scroll-header');
scrollHeader.hidden=false;
function updateScrollHeader(){const visible=document.querySelector('#momentos').getBoundingClientRect().top<=0;scrollHeader.classList.toggle('is-visible',visible);scrollHeader.inert=!visible;scrollHeader.setAttribute('aria-hidden',String(!visible));}
window.addEventListener('scroll',updateScrollHeader,{passive:true});
window.addEventListener('resize',updateScrollHeader);
window.addEventListener('load',updateScrollHeader);
updateScrollHeader();
