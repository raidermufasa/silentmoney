const cards=[...document.querySelectorAll('.product-card')];
const nav=document.querySelector('.main-nav');
const menuToggle=document.querySelector('.menu-toggle');
const title=document.querySelector('.collection-title');
const sizes=['XS','S','M','L','XL'];
const products={
  'pendant-black':{name:'Chrome Pendant Tee',color:'Black',image:'assets/tee-pendant-black.png',alt:'Black T-shirt with silver chain and SM pendant',description:'Black shirt with a chrome pendant print. Designed for everyday wear with a considered, easy silhouette. Fabric composition and country of manufacture will be confirmed with the final production sample.',colorways:['pendant-black','pendant-white']},
  'pendant-white':{name:'Chrome Pendant Tee',color:'White',image:'assets/tee-pendant-white.png',alt:'White T-shirt with silver chain and SM pendant',description:'White shirt with a chrome pendant print. Designed for everyday wear with a considered, easy silhouette. Fabric composition and country of manufacture will be confirmed with the final production sample.',colorways:['pendant-black','pendant-white']},
  'target-black':{name:'Target Print Tee',color:'Black',image:'assets/tee-target-black.png',alt:'Black T-shirt with silver oval and red target motif',description:'Black shirt with a silver oval graphic and red target detail. Designed for everyday wear with a considered, easy silhouette. Fabric composition and country of manufacture will be confirmed with the final production sample.'},
  'balaclava-black':{name:'Balaclava Tee',color:'Black',image:'assets/tee-balaclava-black.png',alt:'Black T-shirt with four balaclava portraits',description:'Black shirt with a four-face balaclava print. Designed for everyday wear with a considered, easy silhouette. Fabric composition and country of manufacture will be confirmed with the final production sample.'}
};
const labels={all:'SHOP ALL',tees:'T-SHIRT',hoodies:'HOODIES',tracksuits:'TRACKSUITS'};
const cart=[];
let activeKey=null;
let activeProduct=null;
let selectedSize='';

function closeMenu(){nav.classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}
function setView(view){
  document.body.dataset.view=view;
  if(labels[view])title.textContent=labels[view];
  cards.forEach(card=>card.hidden=Boolean(labels[view]&&view!=='all'&&card.dataset.category!==view));
  document.querySelectorAll('[data-view-link]').forEach(link=>link.classList.toggle('active',link.dataset.viewLink===view));
  closeMenu();document.querySelector('.profile-popover').classList.remove('open');
}
function setColorway(key){
  activeKey=key;activeProduct=products[key];selectedSize='';
  const image=document.querySelector('.detail-image img');image.src=activeProduct.image;image.alt=activeProduct.alt;image.dataset.product=key;
  document.querySelector('.detail-name').textContent=activeProduct.name;
  document.querySelector('.detail-color').textContent=`COLOR: ${activeProduct.color.toUpperCase()}`;
  document.querySelector('.detail-description').textContent=activeProduct.description;
  document.querySelector('.add-to-cart').disabled=true;
  document.querySelector('.size-feedback').textContent='';
  document.querySelectorAll('.colorway-option').forEach(button=>{
    const selected=button.dataset.product===key;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  });
  document.querySelectorAll('.size-option').forEach(button=>{button.classList.remove('selected');button.setAttribute('aria-pressed','false')});
}
function openProduct(key){
  if(!products[key])return;
  activeKey=key;activeProduct=products[key];selectedSize='';
  document.querySelector('.colorway-options').innerHTML=activeProduct.colorways
    ?activeProduct.colorways.map(colorKey=>`<button class="colorway-option" type="button" data-product="${colorKey}" aria-pressed="false"><span class="swatch ${products[colorKey].color.toLowerCase()}"></span>${products[colorKey].color}</button>`).join('')
    :`<span class="single-colorway"><i class="swatch black"></i>${activeProduct.color}</span>`;
  document.querySelectorAll('.colorway-option').forEach(button=>button.addEventListener('click',()=>setColorway(button.dataset.product)));
  document.querySelector('.size-options').innerHTML=sizes.map(size=>`<button class="size-option" type="button" data-size="${size}" aria-pressed="false">${size}</button>`).join('');
  document.querySelectorAll('.size-option').forEach(button=>button.addEventListener('click',()=>{
    selectedSize=button.dataset.size;
    document.querySelectorAll('.size-option').forEach(option=>{const selected=option===button;option.classList.toggle('selected',selected);option.setAttribute('aria-pressed',String(selected))});
    document.querySelector('.add-to-cart').disabled=false;document.querySelector('.size-feedback').textContent='';
  }));
  document.querySelectorAll('.detail-information details').forEach((detail,index)=>{
    detail.open=index===0;
    if(!detail.dataset.toggleBound){
      detail.dataset.toggleBound='true';
      detail.addEventListener('toggle',()=>{if(detail.open)document.querySelectorAll('.detail-information details').forEach(other=>{if(other!==detail)other.open=false})});
    }
  });
  setColorway(key);document.body.dataset.view='product';closeMenu();
  history.replaceState(null,'',`#product-${key}`);window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-view-link]').forEach(link=>link.addEventListener('click',event=>{
  event.preventDefault();const view=link.dataset.viewLink;setView(view);history.replaceState(null,'',link.getAttribute('href'));
}));
menuToggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open))});
cards.forEach(card=>card.querySelector('.product-open').addEventListener('click',()=>openProduct(card.dataset.product)));
document.querySelector('.back-to-collection').addEventListener('click',()=>{setView('tees');history.replaceState(null,'','#tees')});

function openCart(){document.body.classList.add('cart-open');document.querySelector('.cart-drawer').setAttribute('aria-hidden','false')}
function closeCart(){document.body.classList.remove('cart-open');document.querySelector('.cart-drawer').setAttribute('aria-hidden','true')}
document.querySelector('.bag-trigger').addEventListener('click',openCart);
document.querySelector('.cart-close').addEventListener('click',closeCart);
document.querySelector('.cart-backdrop').addEventListener('click',closeCart);
function renderCart(){
  const itemCount=cart.reduce((sum,item)=>sum+item.quantity,0);
  document.querySelector('.cart-count').textContent=itemCount;
  document.querySelector('.drawer-count').textContent=`(${itemCount})`;
  document.querySelector('.subtotal').textContent=`€${itemCount*39}`;
  const list=document.querySelector('.cart-items');
  if(!cart.length){list.innerHTML='<p class="empty-cart">Your cart is currently empty.</p>';return}
  list.innerHTML=cart.map((item,index)=>`<article class="cart-row"><img src="${item.image}" alt=""><div class="cart-item-details"><h3>${item.name}</h3><p>Color ${item.color} · Size ${item.size}</p><strong>€39</strong><div class="quantity-control"><button type="button" data-qty="-1" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-qty="1" data-index="${index}" aria-label="Increase quantity">+</button></div></div><button class="remove-cart-item" type="button" data-remove="${index}" aria-label="Remove ${item.name}">×</button></article>`).join('');
  list.querySelectorAll('[data-qty]').forEach(button=>button.addEventListener('click',()=>{
    const item=cart[Number(button.dataset.index)];item.quantity+=Number(button.dataset.qty);
    if(item.quantity<1)cart.splice(Number(button.dataset.index),1);renderCart();
  }));
  list.querySelectorAll('[data-remove]').forEach(button=>button.addEventListener('click',()=>{cart.splice(Number(button.dataset.remove),1);renderCart()}));
}
document.querySelector('.add-to-cart').addEventListener('click',()=>{
  if(!activeProduct||!selectedSize)return;
  const match=cart.find(item=>item.key===activeKey&&item.size===selectedSize);
  if(match)match.quantity+=1;else cart.push({key:activeKey,name:activeProduct.name,color:activeProduct.color,size:selectedSize,image:activeProduct.image,quantity:1});
  renderCart();openCart();
});
document.querySelector('.checkout').addEventListener('click',()=>{
  const checkout=document.querySelector('.checkout');checkout.innerHTML='CHECKOUT SETUP COMING SOON <span>↗</span>';
  setTimeout(()=>checkout.innerHTML='CHECKOUT <span>↗</span>',1800);
});

const profile=document.querySelector('.profile-popover');
document.querySelector('.profile-trigger').addEventListener('click',()=>profile.classList.toggle('open'));
document.querySelector('.profile-close').addEventListener('click',()=>profile.classList.remove('open'));
document.addEventListener('keydown',event=>{if(event.key==='Escape'){closeCart();profile.classList.remove('open');closeMenu()}});
document.querySelector('.signup').addEventListener('submit',event=>{
  event.preventDefault();const input=document.querySelector('#email');input.value='';input.placeholder='YOU’RE ON THE LIST';
  document.querySelector('.signup-note').textContent='THANK YOU — YOU’RE ON THE LIST.';
});

const viewFromHash={'#shop-all':'all','#tees':'tees','#hoodies':'hoodies','#tracksuits':'tracksuits'};
const productKey=location.hash.startsWith('#product-')?location.hash.slice(9):'';
if(productKey&&products[productKey])openProduct(productKey);else setView(viewFromHash[location.hash]||'home');
