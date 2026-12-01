(async function(){
  const D=window.ShopData;
  if(!D){window.ShopUI?.showContent();return;}

  const $=(selector,root=document)=>root.querySelector(selector);
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money=value=>`৳${Number(value||0).toLocaleString('en-US')}`;
  const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"/></svg>';
  const TRUCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>';
  let products=[];
  try{products=await D.ProductService.getAll()}catch{window.ShopUI?.showContent();shopToast('Could not load products')}
  async function refreshReviewStats(){
    if(!window.firebase||!firebase.apps?.length||typeof firebase.firestore!=='function')return;
    const db=firebase.firestore();
    await Promise.all(products.map(async product=>{
      try{
        const snapshot=await db.collection('products').doc(String(product.id)).collection('reviews').get();
        if(snapshot.empty)return;
        const ratings=snapshot.docs.map(doc=>doc.data()).filter(review=>review.hidden!==true&&Number.isFinite(Number(review.rating))&&Number(review.rating)>=1&&Number(review.rating)<=5);
        product.ratingCount=ratings.length;
        product.reviewCount=ratings.length;
        product.reviews=ratings.length;
        product.rating=ratings.length?ratings.reduce((sum,review)=>sum+Number(review.rating),0)/ratings.length:0;
      }catch{}
    }));
    render();
  }
  let query=new URLSearchParams(location.search).get('q')||'';
  let sort='featured';
  let favorites=new Set();
  try{favorites=new Set(await D.WishlistService.get())}catch{}
  $('#searchInput').value=query;

  function productImages(product){return Array.isArray(product.images)&&product.images.length?product.images.filter(Boolean):product.image?[product.image]:[]}
  function deliveryMarkup(product){
    const box=content=>`<div class="dv">${TRUCK}${content}</div>`;
    if(product.freeDelivery)return box('<span><b>Free</b> Delivery</span>');
    if(Number(product.freeAbove)>0)return box(`<span><b>Free</b> delivery over ${money(product.freeAbove)}</span>`);
    const quantity=Number(product.freeQty)||0;
    if(quantity<=0)return box('<span>Delivery available</span>');
    const offer=escapeHTML(String(product.offerText||'').trim()||'Buy {n} items, get free delivery')
      .replace(/\{n\}/g,`<b>${quantity}</b>`)
      .replace(/\bfree\b/gi,match=>`<b>${match}</b>`);
    if(product.scroll===false)return box(`<span>${offer}</span>`);
    const repeat=`<i>${offer}</i>`.repeat(4);
    const speed=product.speed==='Slow'?.65:product.speed==='Fast'?.25:.4;
    const duration=Math.max(6,(String(product.offerText||'').length+quantity+(product.offerText?0:22))*speed);
    return box(`<div class="mw"><div class="mt" style="animation-duration:${duration.toFixed(1)}s">${repeat}</div></div>`);
  }
  function card(product){
    const id=escapeHTML(product.id),name=escapeHTML(product.name),images=productImages(product);
    const stock=Number(product.stock),out=Number.isFinite(stock)&&stock<=0;
    const oldPrice=Number(product.previousPrice??product.compareAtPrice??product.oldPrice??product.originalPrice)||0;
    const currentPrice=Number(product.price)||0;
    const discount=oldPrice>currentPrice?Math.round((oldPrice-currentPrice)/oldPrice*100):0;
    const reviewCount=Math.max(0,Math.round(Number(product.ratingCount??product.reviewCount??product.reviews)||0));
    const rating=Number(product.rating)>0&&reviewCount>0?Number(product.rating):0;
    const sold=Number(product.sold)>0?`<span>${Number(product.sold).toLocaleString('en-US')} sold</span>`:'';
    const saved=favorites.has(product.id);
    return `<article class="pc" data-p="${id}" tabindex="0" role="button" aria-label="Quick view ${name}">
      <div class="im">${images[0]?`<img src="${escapeHTML(images[0])}" alt="${name}" loading="lazy">`:escapeHTML((product.name||'?').slice(0,1))}${images[1]?`<img class="i2" src="${escapeHTML(images[1])}" alt="" loading="lazy">`:''}${discount?`<span class="offc">-${discount}%</span>`:''}<div class="bd">${out?'<span class="out">Sold out</span>':''}</div></div>
      <div class="inf"><div class="rs"><span class="rt${rating?'':' z'}" title="${reviewCount} review${reviewCount===1?'':'s'}">${STAR}${rating?rating.toFixed(1):'0'}<em>(${reviewCount})</em></span>${sold}</div><h3 title="${name}">${name}</h3><div class="pr"><b>${money(currentPrice)}</b>${oldPrice>currentPrice?`<s>${money(oldPrice)}</s>`:''}</div><div class="tg">${deliveryMarkup(product)}</div>
      <div class="ac"><button type="button" class="add" data-a="${id}" ${out?'disabled':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/></svg><span>${out?'Sold out':'Add to cart'}</span></button><button type="button" class="fv${saved?' on':''}" data-f="${id}" aria-label="${saved?'Remove from':'Add to'} favorites" aria-pressed="${saved}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/></svg><span>${saved?'Saved':'Favorite'}</span></button></div></div>
    </article>`;
  }
  function render(){
    let list=products.filter(product=>`${product.name} ${product.category} ${product.description||''}`.toLowerCase().includes(query.toLowerCase()));
    if(sort==='price-asc')list.sort((a,b)=>a.price-b.price);
    if(sort==='price-desc')list.sort((a,b)=>b.price-a.price);
    if(sort==='newest')list.sort((a,b)=>(b.newest||0)-(a.newest||0));
    if(sort==='rating')list.sort((a,b)=>(b.rating||0)-(a.rating||0));
    $('#productGrid').innerHTML=list.map(card).join('');
    $('#resultsCount').textContent=`Showing ${list.length} of ${products.length} finds`;
    $('#emptyState').hidden=list.length>0;
    $('#productGrid').hidden=!list.length;
  }
  function closeQuick(){const modal=$('#quickViewModal');modal.classList.remove('visible');modal.setAttribute('aria-hidden','true');document.body.classList.remove('no-scroll')}
  function openQuick(id){
    const product=products.find(item=>String(item.id)===String(id));
    if(!product)return;
    const image=productImages(product)[0]||'';
    const out=Number.isFinite(Number(product.stock))&&Number(product.stock)<=0;
    const oldPrice=Number(product.previousPrice??product.compareAtPrice??product.oldPrice??product.originalPrice)||0;
    $('#quickViewContent').innerHTML=`<div class="quick-view-layout"><img class="quick-view-image" src="${escapeHTML(image)}" alt="${escapeHTML(product.name)}"><div class="quick-view-copy"><span class="eyebrow">${escapeHTML(product.category||'')} · ${escapeHTML(product.tag||'Find')}</span><h2>${escapeHTML(product.name)}</h2><div class="price-row"><strong>${money(product.price)}</strong>${oldPrice>Number(product.price)?`<span class="old-price">${money(oldPrice)}</span>`:''}</div><p>${escapeHTML(product.description||'')}</p><p>${out?'Currently sold out':'✓ &nbsp; In stock and ready to ship'}</p><button type="button" class="button button-primary" data-quick-add="${escapeHTML(product.id)}" ${out?'disabled':''}>${out?'Sold out':'Add to bag'}</button></div></div>`;
    const modal=$('#quickViewModal');modal.classList.add('visible');modal.setAttribute('aria-hidden','false');document.body.classList.add('no-scroll');
  }

  render();
  window.ShopUI?.showContent();
  refreshReviewStats();
  $('#searchInput').addEventListener('input',event=>{query=event.target.value;render()});
  $('#sortSelect').addEventListener('change',event=>{sort=event.target.value;render()});
  $('#clearSearch').addEventListener('click',()=>{query='';$('#searchInput').value='';render()});
  $('#productGrid').addEventListener('click',async event=>{
    const add=event.target.closest('[data-a]'),favorite=event.target.closest('[data-f]'),cardElement=event.target.closest('[data-p]');
    if(add){await D.CartService.add(add.dataset.a);window.refreshShopBadges();shopToast('Added to your bag');return}
    if(favorite){try{favorites=new Set(await D.WishlistService.toggle(favorite.dataset.f));window.refreshShopBadges();render()}catch{shopToast('Could not update favorites')}return}
    if(cardElement)location.href=`product.html?id=${encodeURIComponent(cardElement.dataset.p)}`;
  });
  $('#productGrid').addEventListener('keydown',event=>{const cardElement=event.target.closest('[data-p]');if(cardElement&&event.target===cardElement&&(event.key==='Enter'||event.key===' ')){event.preventDefault();location.href=`product.html?id=${encodeURIComponent(cardElement.dataset.p)}`}});
  $('#quickViewContent').addEventListener('click',async event=>{const button=event.target.closest('[data-quick-add]');if(!button)return;await D.CartService.add(button.dataset.quickAdd);window.refreshShopBadges();closeQuick();shopToast('Added to your bag')});
  $('[data-close-quick]').addEventListener('click',closeQuick);
  $('#quickViewModal').addEventListener('click',event=>{if(event.target===$('#quickViewModal'))closeQuick()});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&$('#quickViewModal').classList.contains('visible'))closeQuick()});
})();