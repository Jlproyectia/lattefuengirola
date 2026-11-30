const container = document.querySelector('#products');
const categoryBar = document.querySelector('#categories');
const search = document.querySelector('#search');
search.value = new URLSearchParams(location.search).get('q') || '';
const count = document.querySelector('#count');
const dialog = document.querySelector('#product-dialog');
let products = [], selected = 'Todo';
const groups = {'Café':['Clásicos','Lattes Especiales'],'Matcha':['Cloud Matchas'],'Brunch':['Bowls','Sándwiches Gourmet','Croissant Salados','Tostadas'],'Dulce':['Croissants Dulces','Pastelería'],'Más':['Smoothies Proteicos','Limonadas Frescas','Chupitos de Bienestar','Frutas Frescas']};
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function el(tag, cls, text) { const node = document.createElement(tag); if(cls) node.className=cls; if(text) node.textContent=text; return node; }
function openProduct(product) {
  const detail = document.querySelector('#detail'); detail.replaceChildren();
  if(product.image){const img=el('img');img.src=product.image;img.alt=product.name;detail.append(img);}
  const copy=el('div','detail-copy');copy.append(el('p','eyebrow',product.category));
  const title=el('h2','',product.name);title.id='product-title';copy.append(title,el('p','price',product.price));
  if(product.description)copy.append(el('p','',product.description));
  if(product.imageKind)copy.append(el('p','image-note',product.imageKind==='illustration'?'Imagen ilustrativa creada con IA; la presentación real puede variar.':'Imagen recreada con IA a partir de la fotografía de referencia; la presentación real puede variar.'));
  copy.append(el('p','description','Precios de referencia de Uber Eats; pueden variar en el local.'));detail.append(copy);dialog.showModal();
}
function render(){
  const query=normalize(search.value.trim());
  const filtered=products.filter(p=>(selected==='Todo'||groups[selected]?.includes(p.category))&&normalize(p.name+' '+p.description+' '+p.category).includes(query));
  container.replaceChildren();
  for(const p of filtered){
    const card=el('button','product'+(!p.image?' text-only':''));card.type='button';card.setAttribute('aria-label',p.name+', '+p.price+'. Ver detalle');
    if(p.image){const frame=el('span','product-image');const img=el('img');img.src=p.image;img.alt=p.name;if(p.imageOffsetX){img.style.setProperty('--image-shift',p.imageOffsetX+'%');img.style.setProperty('--image-scale',String(1+Math.abs(p.imageOffsetX)/50));}img.loading='lazy';img.decoding='async';frame.append(img);card.append(frame);}
    card.append(el('span','category',p.category));const row=el('span','name-price');row.append(el('span','',p.name),el('span','price',p.price));card.append(row);
    if(!p.image&&p.description)card.append(el('span','description',p.description));
    card.addEventListener('click',()=>openProduct(p));container.append(card);
  }
  count.textContent=filtered.length+(filtered.length===1?' producto':' productos');document.querySelector('#empty').hidden=filtered.length>0;
}
async function init(){
  try{
    const response=await fetch('menu-data.json');if(!response.ok)throw new Error('Menu unavailable');const data=await response.json();
    products=data.categories.flatMap(c=>c.items.map(p=>({...p,category:c.category})));
    const featured=['Iced Latte','Strawberry Cloud Matcha','Croissant Nordic Salmón','Yogur Bowl'];
    const rank=p=>featured.includes(p.name)?featured.indexOf(p.name):-1;
    products.sort((a,b)=>(rank(a)<0?99:rank(a))-(rank(b)<0?99:rank(b)));
    for(const category of ['Todo',...Object.keys(groups)]){
      const button=el('button','',category);button.type='button';button.setAttribute('aria-pressed',String(category===selected));
      button.addEventListener('click',()=>{selected=category;for(const b of categoryBar.children)b.setAttribute('aria-pressed',String(b===button));render();});categoryBar.append(button);
    }render();
  }catch{count.textContent='No hemos podido cargar la carta. Recarga la página para volver a intentarlo.';}
}
search.addEventListener('input',render);document.querySelector('.close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});init();
