const products = [
  {id:'linen-throw',name:'Cloud-soft Linen Throw',category:'Home',price:68,originalPrice:84,rating:4.9,reviews:128,tag:'Best Seller',newest:10,color:'Natural',image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=82',description:'A beautifully lived-in layer for slow mornings and cozy evenings. Woven from breathable, softened linen with a relaxed drape.'},
  {id:'wireless-speaker',name:'Pebble Bluetooth Speaker',category:'Tech',price:54,originalPrice:null,rating:4.8,reviews:86,tag:'New',newest:12,color:'Stone',image:'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=82',description:'Rich, room-filling sound in a compact, considered design. Enjoy up to 12 hours of listening wherever the day takes you.'},
  {id:'ceramic-vase',name:'Sculpted Ceramic Vase',category:'Home',price:42,originalPrice:52,rating:4.7,reviews:64,tag:'Sale',newest:5,color:'Cream',image:'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=82',description:'An artful silhouette that looks just as lovely with a few stems as it does on its own. Hand-finished stoneware, made to be kept.'},
  {id:'weekender-bag',name:'The Everyday Weekender',category:'Style',price:89,originalPrice:null,rating:4.9,reviews:203,tag:'Best Seller',newest:8,color:'Olive',image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=82',description:'From the quick overnight to your long-awaited getaway, this roomy recycled-canvas carryall keeps everything in its place.'},
  {id:'face-oil',name:'Nourish Botanical Face Oil',category:'Wellness',price:36,originalPrice:null,rating:4.8,reviews:97,tag:'New',newest:11,color:'Amber',image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=82',description:'A lightweight daily ritual with nourishing plant oils that leave skin feeling soft, balanced, and comfortably hydrated.'},
  {id:'table-lamp',name:'Sunday Glow Table Lamp',category:'Home',price:76,originalPrice:92,rating:4.6,reviews:51,tag:'Sale',newest:3,color:'Warm white',image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=82',description:'Set a softer scene with a warm ambient glow and a timeless, sculptural profile. A little atmosphere for any corner.'},
  {id:'headphones',name:'Studio Wireless Headphones',category:'Tech',price:119,originalPrice:null,rating:4.9,reviews:174,tag:'Best Seller',newest:7,color:'Charcoal',image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=82',description:'Your soundtrack, without the noise. Thoughtful comfort, clear detailed audio, and effortless wireless listening all day.'},
  {id:'tote',name:'Market Day Cotton Tote',category:'Style',price:28,originalPrice:35,rating:4.7,reviews:112,tag:'Sale',newest:4,color:'Natural',image:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=82',description:'A sturdy, easygoing tote for market mornings and everyday errands. Made from heavyweight cotton with room for all the good stuff.'},
  {id:'water-bottle',name:'Flow Insulated Bottle',category:'Wellness',price:32,originalPrice:null,rating:4.6,reviews:73,tag:'New',newest:9,color:'Sage',image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=82',description:'Keep your favorite drink just right from first sip to last. Double-wall insulation in a durable, grab-and-go design.'},
  {id:'desk-organizer',name:'Calm Space Desk Set',category:'Tech',price:48,originalPrice:null,rating:4.5,reviews:44,tag:'New',newest:6,color:'Natural oak',image:'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=82',description:'Bring a little calm to the workday. A clean, considered organizer that gives everyday desk essentials a proper home.'},
  {id:'hand-cream',name:'Soft Hands Mini Set',category:'Wellness',price:24,originalPrice:null,rating:4.8,reviews:91,tag:'Best Seller',newest:2,color:'Botanical',image:'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=800&q=82',description:'Three pocket-sized moments of care. Plant-powered hand creams made to comfort dry hands without a greasy finish.'},
  {id:'sunglasses',name:'Sunday Classic Sunglasses',category:'Style',price:62,originalPrice:74,rating:4.6,reviews:58,tag:'Sale',newest:1,color:'Tortoise',image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=82',description:'A forever shape with a fresh point of view. Lightweight frames, comfortable fit, and everyday UV protection.'}
];
const categories = [
  {name:'Home',count:'4 thoughtful finds',image:'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=650&q=80'},
  {name:'Tech',count:'3 clever upgrades',image:'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=650&q=80'},
  {name:'Style',count:'3 everyday favorites',image:'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=650&q=80'},
  {name:'Wellness',count:'3 little rituals',image:'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=650&q=80'}
];
const readStore = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
const state = {
  cart:readStore('msshop-cart',[]), wishlist:readStore('msshop-wishlist',[]), wishlistView:false,
  filters:{category:'all',search:'',searchCategory:'all',min:'',max:'',rating:'0',tag:'',sort:'featured',...readStore('msshop-filters',{})}
};
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const money = value => `$${Number(value).toFixed(2)}`;
const save = () => { localStorage.setItem('msshop-cart',JSON.stringify(state.cart)); localStorage.setItem('msshop-wishlist',JSON.stringify(state.wishlist)); localStorage.setItem('msshop-filters',JSON.stringify(state.filters)); };
const findProduct = id => products.find(product => product.id === id);

function toast(message){const item=document.createElement('div');item.className='toast';item.innerHTML=`<span aria-hidden="true">✓</span>${message}`;$('#toastRegion').append(item);setTimeout(()=>item.remove(),3000);}
function renderCategories(){ $('#categoryGrid').innerHTML=categories.map(item=>`<button class="category-card" data-category="${item.name}" aria-label="Shop ${item.name}"><div class="category-art"><img src="${item.image}" alt="${item.name} collection" loading="lazy"></div><div class="category-caption"><strong>${item.name}</strong><span>${item.count}</span></div></button>`).join(''); }
function filteredProducts(){let list=products.filter(product=>{
  const query=state.filters.search.trim().toLowerCase();
  return (state.filters.category==='all'||product.category===state.filters.category)&&
   (state.filters.searchCategory==='all'||product.category===state.filters.searchCategory)&&
   (!query||`${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query))&&
   (!state.filters.min||product.price>=Number(state.filters.min))&&(!state.filters.max||product.price<=Number(state.filters.max))&&
   (product.rating>=Number(state.filters.rating))&&(!state.filters.tag||product.tag===state.filters.tag)&&
   (!state.wishlistView||state.wishlist.includes(product.id));
});
  if(state.filters.sort==='price-asc')list.sort((a,b)=>a.price-b.price);
  else if(state.filters.sort==='price-desc')list.sort((a,b)=>b.price-a.price);
  else if(state.filters.sort==='newest')list.sort((a,b)=>b.newest-a.newest);
  else if(state.filters.sort==='rating')list.sort((a,b)=>b.rating-a.rating);
  return list;
}
function renderActiveFilters(){const active=[];if(state.filters.category!=='all')active.push(['category',state.filters.category]);if(state.filters.search)active.push(['search',`“${state.filters.search}”`]);if(state.filters.min||state.filters.max)active.push(['price',`${state.filters.min||'$0'} – ${state.filters.max||'any'}`]);if(state.filters.rating!=='0')active.push(['rating',`${state.filters.rating}+ stars`]);if(state.filters.tag)active.push(['tag',state.filters.tag]);$('#activeFilters').innerHTML=active.map(([key,label])=>`<button class="active-filter" data-remove="${key}">${label}<span aria-hidden="true">×</span></button>`).join('');$$('.tag-filter').forEach(button=>button.classList.toggle('active',button.dataset.tag===state.filters.tag));}
function productCard(product){const saved=state.wishlist.includes(product.id);const tagClass=product.tag.toLowerCase().replace(' ','-');return `<article class="product-card"><div class="product-image-wrap" data-quick="${product.id}" tabindex="0" role="button" aria-label="Quick view ${product.name}"><img src="${product.image}" alt="${product.name}" loading="lazy"><span class="product-tag ${tagClass}">${product.tag}</span><button class="wishlist-button ${saved?'saved':''}" data-wishlist="${product.id}" aria-label="${saved?'Remove from':'Add to'} wishlist" aria-pressed="${saved}">${saved?'♥':'♡'}</button><button class="quick-view-button" data-quick="${product.id}">Quick view</button></div><div class="product-info"><p class="product-category">${product.category}</p><h3 class="product-name">${product.name}</h3><div class="rating-line"><span class="stars" aria-label="${product.rating} out of 5 stars">★★★★★</span><span>${product.rating} (${product.reviews})</span></div><div class="price-row"><span class="current-price">${money(product.price)}</span>${product.originalPrice?`<span class="old-price">${money(product.originalPrice)}</span>`:''}</div><button class="add-button" data-add="${product.id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.2 11.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.5L22 8H6"></path><circle cx="10" cy="20" r="1"></circle><circle cx="18" cy="20" r="1"></circle></svg>Add to bag</button></div></article>`;}
function renderProducts(){const list=filteredProducts();$('#productGrid').innerHTML=list.map(productCard).join('');$('#resultsCount').textContent=state.wishlistView?`Your ${list.length} saved ${list.length===1?'find':'finds'}`:`Showing ${list.length} of ${products.length} finds`;$('#emptyState').hidden=list.length>0;$('#productGrid').hidden=list.length===0;renderActiveFilters();}
function syncControls(){ $('#searchInput').value=state.filters.search;$('#sortSelect').value=state.filters.sort; }
function update(){save();renderProducts();$('#drawerCartCount').textContent=state.cart.reduce((sum,item)=>sum+item.qty,0);$('#drawerWishlistCount').textContent=state.wishlist.length;renderCart();}
function addToCart(id,qty=1){const existing=state.cart.find(item=>item.id===id);if(existing)existing.qty+=qty;else state.cart.push({id,qty});update();toast(`${findProduct(id).name} added to your bag`);}
function toggleWishlist(id){if(state.wishlist.includes(id)){state.wishlist=state.wishlist.filter(item=>item!==id);toast('Removed from your saved finds');}else{state.wishlist.push(id);toast('Added to your saved finds');}update();}
function setFilter(key,value){state.wishlistView=false;state.filters[key]=value;save();renderProducts();}
function clearFilters(){state.wishlistView=false;state.filters={category:'all',search:'',searchCategory:'all',min:'',max:'',rating:'0',tag:'',sort:'featured'};syncControls();renderProducts();save();}
function showWishlist(){if(!state.wishlist.length){toast('Tap the heart on a find to save it for later');return;}state.wishlistView=true;state.filters={category:'all',search:'',searchCategory:'all',min:'',max:'',rating:'0',tag:'',sort:'featured'};syncControls();renderProducts();$('#products').scrollIntoView({behavior:'smooth'});}

const overlay=$('#overlay'),drawer=$('#cartDrawer');let previousFocus=null;
function showOverlay(){overlay.hidden=false;requestAnimationFrame(()=>overlay.classList.add('visible'));document.body.classList.add('no-scroll');}
function hideOverlay(){overlay.classList.remove('visible');setTimeout(()=>{overlay.hidden=true;},250);document.body.classList.remove('no-scroll');}
function openCart(){previousFocus=document.activeElement;showOverlay();drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');$('#closeCart').focus();}
function closeCart(){drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');hideOverlay();if(previousFocus)previousFocus.focus();}
function renderCart(){const count=state.cart.reduce((sum,item)=>sum+item.qty,0);const subtotal=state.cart.reduce((sum,item)=>sum+findProduct(item.id).price*item.qty,0);$('#drawerCount').textContent=count?`(${count})`:'';$('#cartSubtotal').textContent=money(subtotal);$('#cartItems').innerHTML=state.cart.map(item=>{const product=findProduct(item.id);return `<div class="cart-line"><img src="${product.image}" alt="${product.name}"><div class="cart-line-info"><strong>${product.name}</strong><small>${product.color}</small><div class="quantity-control"><button data-qty="${product.id}" data-change="-1" aria-label="Decrease ${product.name} quantity">−</button><span>${item.qty}</span><button data-qty="${product.id}" data-change="1" aria-label="Increase ${product.name} quantity">+</button></div></div><div class="cart-line-end"><strong>${money(product.price*item.qty)}</strong><button class="remove-item" data-remove-cart="${product.id}">Remove</button></div></div>`;}).join('');const empty=count===0;$('#cartEmpty').classList.toggle('visible',empty);$('#cartItems').style.display=empty?'none':'block';$('#drawerFooter').hidden=empty;const remaining=Math.max(0,75-subtotal);const percent=Math.min(100,subtotal/75*100);$('#shippingProgress').innerHTML=empty?'Free shipping on orders over $75':`${remaining?`You’re ${money(remaining)} away from free shipping!`:'You unlocked free shipping — lovely!'}<div class="progress-track"><span style="width:${percent}%"></span></div>`;}
function adjustQuantity(id,change){const item=state.cart.find(entry=>entry.id===id);if(!item)return;item.qty+=change;if(item.qty<=0)state.cart=state.cart.filter(entry=>entry.id!==id);update();}
function openModal(modal){previousFocus=document.activeElement;showOverlay();modal.classList.add('visible');modal.setAttribute('aria-hidden','false');modal.focus();}
function closeModal(modal){modal.classList.remove('visible');modal.setAttribute('aria-hidden','true');hideOverlay();if(previousFocus)previousFocus.focus();}
function openQuickView(id){const product=findProduct(id);if(!product)return;$('#quickViewContent').innerHTML=`<div class="quick-view-layout"><div class="quick-view-image"><img src="${product.image}" alt="${product.name}"></div><div class="quick-view-copy"><span class="eyebrow">${product.category} · ${product.tag}</span><h2 id="quickViewTitle">${product.name}</h2><div class="rating-line"><span class="stars">★★★★★</span><span>${product.rating} (${product.reviews} reviews)</span></div><div class="price-row"><span class="current-price">${money(product.price)}</span>${product.originalPrice?`<span class="old-price">${money(product.originalPrice)}</span>`:''}</div><p>${product.description}</p><div class="quick-stock">✓ &nbsp; In stock and ready to ship</div><div class="variant-label">Color: ${product.color}</div><div class="variant-options"><button class="selected">${product.color}</button><button>Gift wrap</button></div><div class="quick-buy-row"><div class="quick-quantity"><button data-quick-qty="-1" aria-label="Decrease quantity">−</button><span id="quickQty">1</span><button data-quick-qty="1" aria-label="Increase quantity">+</button></div><button class="button button-primary" data-quick-add="${id}">Add to bag · ${money(product.price)}</button></div></div></div>`;openModal($('#quickViewModal'));}
function updateQuickPrice(id){const qty=Number($('#quickQty').textContent);$('.quick-buy-row [data-quick-add]').textContent=`Add to bag · ${money(findProduct(id).price*qty)}`;}
function openCheckout(){if(!state.cart.length)return;closeCart();renderCheckout();setTimeout(()=>openModal($('#checkoutModal')),260);}
function renderCheckout(){const subtotal=state.cart.reduce((sum,item)=>sum+findProduct(item.id).price*item.qty,0);const shipping=subtotal>=75?0:6.95;$('#checkoutContent').innerHTML=`<span class="eyebrow">Almost yours</span><h2 class="checkout-title" id="checkoutTitle">A few details, then it’s on its way.</h2><p class="checkout-intro">Demo checkout · Your payment details are not collected or processed.</p><div class="checkout-layout"><form class="checkout-form" id="checkoutForm"><h3>Contact & delivery</h3><div class="checkout-fields"><label>Email address<input type="email" name="email" required placeholder="you@example.com" autocomplete="email"></label><label>Phone number<input type="tel" name="phone" required placeholder="(555) 123-4567" autocomplete="tel"></label><label class="full">Full name<input name="name" required placeholder="Your name" autocomplete="name"></label><label class="full">Street address<input name="address" required placeholder="123 Main Street" autocomplete="street-address"></label><label>City<input name="city" required placeholder="City" autocomplete="address-level2"></label><label>ZIP / postal code<input name="zip" required placeholder="10001" autocomplete="postal-code"></label></div><h3 style="margin-top:18px">Delivery</h3><div class="delivery-options"><label class="choice-card"><input type="radio" name="delivery" value="standard" checked> Standard delivery <span>Free over $75</span></label><label class="choice-card"><input type="radio" name="delivery" value="express"> Express delivery <span>$12.00</span></label></div><h3>Payment preference</h3><div class="payment-options"><label class="choice-card"><input type="radio" name="payment" value="card" checked> Credit or debit card <span>Demo only</span></label><label class="choice-card"><input type="radio" name="payment" value="mobile"> Mobile banking</label><label class="choice-card"><input type="radio" name="payment" value="cod"> Cash on delivery</label></div><button class="button button-primary checkout-submit" type="submit">Place demo order <span>→</span></button></form><aside class="order-summary"><h3>Order summary</h3><div class="summary-lines">${state.cart.map(item=>{const product=findProduct(item.id);return `<div class="summary-line"><span>${product.name} × ${item.qty}</span><strong>${money(product.price*item.qty)}</strong></div>`;}).join('')}</div><div class="summary-totals"><div><span>Subtotal</span><strong>${money(subtotal)}</strong></div><div><span>Shipping</span><strong>${shipping?money(shipping):'Free'}</strong></div><div class="total"><span>Total</span><strong>${money(subtotal+shipping)}</strong></div></div></aside></div>`;}
function finishOrder(event){event.preventDefault();if(!event.currentTarget.reportValidity())return;const order=Math.random().toString(36).slice(2,8).toUpperCase();state.cart=[];update();$('#checkoutContent').innerHTML=`<div class="confirmation"><div class="confirmation-icon">✓</div><span class="eyebrow">Order received</span><h2 id="checkoutTitle">That’s a good choice.</h2><p>Your demo order <strong>#NM-${order}</strong> is confirmed. A confirmation would be on its way to your inbox. Thanks for shopping small moments of joy with MS Shop.</p><button class="button button-primary" id="finishShopping">Back to the good stuff <span>→</span></button></div>`;$('#finishShopping').addEventListener('click',()=>closeModal($('#checkoutModal')));}

renderCategories();syncControls();renderProducts();update();
$('#dismissAnnouncement').addEventListener('click',()=>$('#announcement').remove());
$('#searchInput').addEventListener('input',event=>setFilter('search',event.target.value));
$('#searchForm').addEventListener('submit',event=>{event.preventDefault();setFilter('search',$('#searchInput').value.trim());$('#products').scrollIntoView({behavior:'smooth'});});
$('#sortSelect').addEventListener('change',event=>setFilter('sort',event.target.value));
$('#categoryGrid').addEventListener('click',event=>{const card=event.target.closest('[data-category]');if(card){setFilter('category',card.dataset.category);$('#products').scrollIntoView({behavior:'smooth'});}});
$('#emptyClear').addEventListener('click',clearFilters);
$('#activeFilters').addEventListener('click',event=>{const button=event.target.closest('[data-remove]');if(!button)return;const key=button.dataset.remove;if(key==='price'){state.filters.min='';state.filters.max='';}else if(key==='search')state.filters.search='';else if(key==='rating')state.filters.rating='0';else if(key==='category')state.filters.category='all';else state.filters.tag='';syncControls();renderProducts();save();});
$('#productGrid').addEventListener('click',event=>{const add=event.target.closest('[data-add]'),wish=event.target.closest('[data-wishlist]'),quick=event.target.closest('[data-quick]');if(add)addToCart(add.dataset.add);else if(wish)toggleWishlist(wish.dataset.wishlist);else if(quick)openQuickView(quick.dataset.quick);});
$('#productGrid').addEventListener('keydown',event=>{if((event.key==='Enter'||event.key===' ')&&event.target.matches('[data-quick]')){event.preventDefault();openQuickView(event.target.dataset.quick);}});

$('#accountButton').addEventListener('click',()=>toast('Account features are coming soon'));
$('#closeCart').addEventListener('click',closeCart);$('#continueShopping').addEventListener('click',closeCart);
$('#cartItems').addEventListener('click',event=>{const qty=event.target.closest('[data-qty]'),remove=event.target.closest('[data-remove-cart]');if(qty)adjustQuantity(qty.dataset.qty,Number(qty.dataset.change));if(remove){state.cart=state.cart.filter(item=>item.id!==remove.dataset.removeCart);update();}});
$('#checkoutButton').addEventListener('click',openCheckout);
$('#quickViewContent').addEventListener('click',event=>{if(event.target.matches('[data-quick-qty]')){const qty=$('#quickQty');qty.textContent=Math.max(1,Number(qty.textContent)+Number(event.target.dataset.quickQty));const add=$('[data-quick-add]');updateQuickPrice(add.dataset.quickAdd);}const add=event.target.closest('[data-quick-add]');if(add){const qty=Number($('#quickQty').textContent);addToCart(add.dataset.quickAdd,qty);closeModal($('#quickViewModal'));}});
$('#checkoutContent').addEventListener('submit',finishOrder);
$$('[data-close-modal]').forEach(button=>button.addEventListener('click',()=>closeModal(button.closest('.modal'))));
overlay.addEventListener('click',()=>{if(drawer.classList.contains('open'))closeCart();$$('.modal.visible').forEach(closeModal);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){if(drawer.classList.contains('open'))closeCart();$$('.modal.visible').forEach(closeModal);}});
$('#newsletterForm').addEventListener('submit',event=>{event.preventDefault();if(!event.currentTarget.reportValidity())return;event.currentTarget.reset();toast('You’re on the list — watch your inbox for a little treat!');});
$$('[data-tag-link]').forEach(link=>link.addEventListener('click',()=>{const tag=link.dataset.tagLink;setFilter('tag',tag);}));

// Left drawer navigation
const leftDrawer=$('#leftDrawer');
const drawerBackdrop=$('#drawerBackdrop');
const openMenuButton=$('#openMenu');
const closeLeftDrawer=()=>{
  leftDrawer.classList.remove('is-open');
  drawerBackdrop.classList.remove('is-open');
  leftDrawer.setAttribute('aria-hidden','true');
  drawerBackdrop.setAttribute('aria-hidden','true');
  openMenuButton.setAttribute('aria-expanded','false');
  document.body.classList.remove('no-scroll');
  openMenuButton.focus();
};
const openLeftDrawer=()=>{
  leftDrawer.classList.add('is-open');
  drawerBackdrop.classList.add('is-open');
  leftDrawer.setAttribute('aria-hidden','false');
  drawerBackdrop.setAttribute('aria-hidden','false');
  openMenuButton.setAttribute('aria-expanded','true');
  document.body.classList.add('no-scroll');
  $('#closeLeftDrawer').focus();
};
openMenuButton.addEventListener('click',openLeftDrawer);
$('#closeLeftDrawer').addEventListener('click',closeLeftDrawer);
drawerBackdrop.addEventListener('click',closeLeftDrawer);
$('#drawerSignOut').addEventListener('click',()=>{
  closeLeftDrawer();
  toast('You have been signed out.');
});
leftDrawer.addEventListener('click',event=>{
  const action=event.target.closest('[data-drawer-action]')?.dataset.drawerAction;
  if(!action)return;
  closeLeftDrawer();
  if(action==='cart')openCart();
  if(action==='wishlist')showWishlist();
});
$$('[data-menu-section]').forEach(button=>button.addEventListener('click',()=>{
  const section=button.dataset.menuSection;
  if(section==='Home'){
    closeLeftDrawer();
    window.scrollTo({top:0,behavior:'smooth'});
    return;
  }
  const descriptions={
    'My Profile':'Profile details and account preferences will appear here.',
    'Order':'Your recent and past orders will appear here.',
    'Address Book':'Saved shipping addresses will appear here.',
    'Coupon Card':'Your available coupons and offers will appear here.',
    'Settings':'Account and notification settings will appear here.'
  };
  $('#accountSectionTitle').textContent=section;
  $('#accountSectionDescription').textContent=descriptions[section]||'Your account information will appear here.';
  closeLeftDrawer();
  openMenuButton.focus();
  openModal($('#accountSectionModal'));
}));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&leftDrawer.classList.contains('is-open'))closeLeftDrawer();
});
