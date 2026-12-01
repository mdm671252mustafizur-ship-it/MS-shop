(function(){
  'use strict';
  const $=id=>document.getElementById(id),D=window.ShopData;
  const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  const raw=(key,fallback='')=>{try{return localStorage.getItem(key)||fallback}catch{return fallback}};
  const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const money=value=>'৳'+Math.round(Number(value)||0).toLocaleString('en-US');
  const params=new URLSearchParams(location.search),origin=params.get('from'),originPage=origin==='checkout'?'checkout.html':origin==='cart'?'cart.html':'',hasOrderOrigin=origin==='checkout'||origin==='cart';
  let coupons=[],collectedCodes=new Set(),usedCodes=new Set(),filter='all',selectedCoupon=null,toastTimer,productPrices=new Map();
  const eligibleRows=()=>{
    if(!hasOrderOrigin)return [];
    if(origin==='checkout'){const staged=read('checkoutItems',[]);if(Array.isArray(staged)&&staged.length)return staged}
    const rows=read('cart',[]);if(Array.isArray(rows)&&rows.length)return rows.filter(row=>row&&row.sel!==false);
    const shared=read('msshop-cart',[]);return Array.isArray(shared)?shared:[];
  };

  function expiryDate(coupon){
    const value=coupon.expiry??coupon.validUntil??coupon.expiresAt;
    if(!value)return null;
    const date=value&&typeof value.toDate==='function'?value.toDate():new Date(String(value).length<=10?String(value)+'T23:59:59':value);
    return Number.isNaN(date.getTime())?null:date;
  }
  function couponStatus(coupon){
    const expiry=expiryDate(coupon),today=new Date();today.setHours(0,0,0,0);
    if(coupon.active===false||coupon.enabled===false)return'expired';
    if((coupon.expiry||coupon.validUntil||coupon.expiresAt)&&(!expiry||expiry<today))return'expired';
    if(expiry){const left=Math.ceil((expiry-today)/86400000);if(left<=1)return'soon'}
    return'active';
  }
  function minimum(coupon){return Math.max(0,Number(coupon.minSpend??coupon.minOrder??coupon.minimumOrder??coupon.minimumOrderAmount??coupon.minimumPurchase)||0)}
  function subtotal(){return eligibleRows().reduce((sum,row)=>{const price=Number(row.price??productPrices.get(String(row.id))?.price)||0;return sum+price*(Number(row.qty)||0)},0)}
  function minimumMessage(coupon){const short=Math.max(0,minimum(coupon)-subtotal());return short?`Add ${money(short)} more to meet the ${money(minimum(coupon))} minimum.`:''}
  function discount(coupon){
    const type=String(coupon.type||coupon.discountType||'percent').toLowerCase();
    if(type==='fixed'||type==='amount')return money(coupon.value??coupon.discountAmount??coupon.amount)+' off';
    const percent=Number(coupon.discountPercent??coupon.value??coupon.percent)||0;
    return percent+'% off';
  }
  function discountPercent(coupon){
    const type=String(coupon.type||coupon.discountType||'percent').toLowerCase();
    if(type==='fixed'||type==='amount'){
      const amount=Number(coupon.value??coupon.discountAmount??coupon.amount)||0,sub=subtotal();
      return sub?Math.min(100,amount/sub*100):0;
    }
    return Number(coupon.discountPercent??coupon.value??coupon.percent)||0;
  }
  async function loadCoupons(){
    let rows=[],collected=[],used=[],products=[];
    try{[rows,collected,used,products]=await Promise.all([D?.CouponService?.getAll()||[],D?.CouponService?.getCollected()||[],D?.CouponService?.getUsed()||[],D?.ProductService?.getAll()||[]])}catch(error){console.warn('Coupon service unavailable.',error)}
    if(Array.isArray(products))productPrices=new Map(products.map(product=>[String(product.id),product]));
    if(!Array.isArray(rows))rows=[];collectedCodes=new Set((Array.isArray(collected)?collected:[]).map(code=>String(code).toUpperCase()));usedCodes=new Set((Array.isArray(used)?used:[]).map(code=>String(code).toUpperCase()));
    const merged=new Map();
    rows.forEach(item=>{if(item&&item.code){const code=String(item.code).trim().toUpperCase();if(code)merged.set(code,{...item,code})}});
    coupons=[...merged.values()].sort((a,b)=>a.code.localeCompare(b.code));
    render();
  }
  function currentCoupon(){return String(read('coupon','')||raw('checkoutCoupon')).replace(/^"|"$/g,'').toUpperCase()}
  function say(message,type=''){const node=$('couponMessage');node.textContent=message;node.className='coupon-msg show'+(type?' '+type:'')}
  function toast(message){const node=$('couponToast');node.textContent=message;node.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('on'),2000)}
  function formatDate(date){return date?date.toLocaleDateString('en-GB'):'No expiry date'}
  function expiryLabel(status,expiry){
    if(status==='expired')return expiry?'Expired '+formatDate(expiry):'Expired';
    if(!expiry)return 'No expiry date';
    const today=new Date();today.setHours(0,0,0,0);
    const date=new Date(expiry);date.setHours(0,0,0,0);
    const days=Math.round((date-today)/86400000);
    if(days<=0)return 'Expires today';
    if(days===1)return 'Ends tomorrow';
    return 'Valid until '+formatDate(expiry);
  }
  function cardDiscount(coupon){
    const type=String(coupon.type||coupon.discountType||'percent').toLowerCase();
    if(coupon.freeDelivery||['delivery','free_delivery','shipping'].includes(type))return {value:'FREE',label:'DELIVERY'};
    if(type==='fixed'||type==='amount')return {value:money(coupon.value??coupon.discountAmount??coupon.amount),label:String(coupon.label||'OFF').toUpperCase()};
    const percent=Number(coupon.discountPercent??coupon.value??coupon.percent)||0;
    return {value:percent+'%',label:String(coupon.label||'OFF').toUpperCase()};
  }
  function setReturnLink(){
    const back=$('couponReturn');if(!back)return;
    if(originPage){back.href=originPage;back.textContent=origin==='checkout'?'← Return to checkout':'← Return to cart';back.hidden=false;return}
    let destination=location.pathname+location.search+location.hash;
    try{const referrer=new URL(document.referrer);if(referrer.origin===location.origin)destination=referrer.href}catch{}
    back.href=destination;back.textContent='← Back';back.hidden=false;
  }
  function render(){
    const target=$('couponList'),nowSubtotal=subtotal(),saved=currentCoupon();
    setReturnLink();
    const collected=coupons.filter(item=>collectedCodes.has(String(item.code).toUpperCase()));
    const counts={all:collected.length,available:0,expired:0};
    collected.forEach(item=>{if(couponStatus(item)==='expired')counts.expired++;else if(!usedCodes.has(String(item.code).toUpperCase()))counts.available++});
    $('couponCount').textContent=counts.available+' available '+(counts.available===1?'offer':'offers');
    $('couponTabs').innerHTML=[['all','All'],['available','Available'],['expired','Expired']].map(([key,label])=>`<button class="coupon-tab" type="button" data-filter="${key}" aria-pressed="${filter===key}">${label}<b>${counts[key]}</b></button>`).join('');
    const list=collected.filter(item=>filter==='all'||(filter==='expired'?couponStatus(item)==='expired':couponStatus(item)!=='expired'&&!usedCodes.has(String(item.code).toUpperCase()))).sort((a,b)=>{
      const rank=item=>{
        const code=String(item.code).toUpperCase();
        if(couponStatus(item)==='expired'||usedCodes.has(code))return 2;
        return hasOrderOrigin&&minimum(item)>nowSubtotal?1:0;
      };
      return rank(a)-rank(b)||a.code.localeCompare(b.code);
    });
    
    if(!collected.length){target.innerHTML='<div class="coupon-empty">No vouchers collected yet. Collect a voucher from the Voucher Zone first.</div>';return}
    if(!list.length){target.innerHTML='<div class="coupon-empty">No vouchers in this category.</div>';return}
    target.innerHTML=list.map((coupon,index)=>{
      const code=String(coupon.code).toUpperCase(),status=couponStatus(coupon),min=minimum(coupon),left=Math.max(0,min-nowSubtotal),expiry=expiryDate(coupon),isExpired=status==='expired',isBelowMinimum=hasOrderOrigin&&min>nowSubtotal,isUsed=usedCodes.has(code);
      const title=coupon.title||coupon.name||discount(coupon),description=coupon.description||coupon.details||coupon.title||'Use this offer on your next order.';
      const savedHere=saved===code,progress=min?Math.min(100,Math.round(nowSubtotal/min*100)):100;
      const value=cardDiscount(coupon),tag=String(coupon.tag||coupon.badge||''),disabled=isExpired||isBelowMinimum||isUsed;
      return `<article class="coupon-card-wrap cpw" style="animation-delay:${index*45}ms"><div class="cp${isUsed?' is-used':''}"><div class="l"><strong class="big">${esc(value.value)}</strong><span class="off">${esc(value.label)}</span></div><div class="r">${tag?`<span class="tag">${esc(tag)}</span>`:''}<h2 class="ttl">${esc(title)}</h2><p class="desc">${esc(description)}</p><p class="exp">${esc(expiryLabel(status,expiry))}</p>${hasOrderOrigin&&min?`<div class="coupon-progress${left===0?' ready':''}">${left?`Add ${money(left)} more to meet ${money(min)} minimum`:''}<div class="coupon-progress-track"><i style="width:${progress}%"></i></div></div>`:''}<div class="codeRow"><code class="code">${esc(code)}</code><button class="copy" type="button" data-apply="${esc(code)}" aria-label="Apply ${esc(code)} coupon" ${disabled?'disabled':''}>${isUsed?'Used':isExpired?'Unavailable':isBelowMinimum?`Minimum ${money(min)} required`:savedHere?'Applied ✓':'Apply'}</button></div></div>${isUsed?'<span class="used-stamp" aria-label="Coupon used">USED</span>':''}</div></article>`;
    }).join('');
  }
  function stage(coupon){
    const code=String(coupon.code||'').toUpperCase(),percent=Number(coupon.discountPercent)||0;
    write('coupon',code);write('couponDiscount',percent);write('couponType',coupon.type||'percent');write('couponValue',Number(coupon.value)||0);write('couponMinSpend',minimum(coupon));
    try{localStorage.setItem('checkoutCoupon',code);localStorage.setItem('checkoutCouponPercent',String(percent));localStorage.removeItem('couponDraft');localStorage.removeItem('checkoutCouponDraft')}catch{}
    $('codeInput').value=code;selectedCoupon=coupon;render();return true;
  }
  function returnToOrigin(){if(originPage){location.href=originPage;return true}return false}
  async function selectCoupon(coupon){
    const code=String(coupon.code||'').trim().toUpperCase(),required=minimum(coupon),current=subtotal();
    if(!collectedCodes.has(code)){say('Collect this voucher from the Voucher Zone before using it.','err');return false}
    if(usedCodes.has(code)){say('This voucher has already been used and cannot be reused.','err');return false}
    if(couponStatus(coupon)==='expired'){say('This coupon is expired or inactive.','err');return false}
    if(hasOrderOrigin&&current<required){say(`Minimum order ${money(required)} required. Add ${money(required-current)} more to use this coupon.`,'err');return false}
    let valid=coupon;
    if(hasOrderOrigin){try{valid=await D?.CouponService?.getValid(code,current)}catch{valid=null}}
    if(!valid){say('This coupon is no longer eligible for this order. Check its status, expiry, and minimum spend.','err');return false}
    stage(valid);say('Coupon applied: '+(valid.title||discount(valid)),'ok');
    if(returnToOrigin())return true;
    openSheet(valid);return true;
  }
  function stageSelectedItems(){
    const rows=read('cart',[]);if(!Array.isArray(rows)||!rows.length)return true;
    const selected=rows.filter(row=>row&&row.sel!==false);if(!selected.length)return false;
    write('selectedIds',selected.map(row=>String(row.id)));
    write('checkoutItems',selected.map(row=>({...row})));
    return true;
  }
  function openSheet(coupon){
    selectedCoupon=coupon;$('sheetTitle').textContent=String(coupon.code).toUpperCase()+' saved';
    $('sheetText').textContent=(coupon.title||discount(coupon))+' is saved for your order. Choose where to use it.';
    const code=encodeURIComponent(coupon.code);$('goCart').href='cart.html?coupon='+code;$('goCheckout').href='checkout.html?coupon='+code;
    $('couponShade').classList.add('on');$('couponSheet').classList.add('on');$('couponSheet').setAttribute('aria-hidden','false');$('sheetClose').focus();
  }
  function closeSheet(){ $('couponShade').classList.remove('on');$('couponSheet').classList.remove('on');$('couponSheet').setAttribute('aria-hidden','true') }
  function confetti(from){
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    const rect=from.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,colors=['#4fb3bf','#4a8fd4','#ff7a59','#ffd166','#7ae582'];
    for(let i=0;i<16;i++){
      const particle=document.createElement('span'),angle=Math.random()*Math.PI*2,distance=40+Math.random()*60;
      particle.style.cssText=`position:fixed;z-index:999;pointer-events:none;width:7px;height:10px;border-radius:2px;left:${cx}px;top:${cy}px;background:${colors[i%colors.length]}`;
      document.body.appendChild(particle);
      if(particle.animate)particle.animate([{transform:'translate(0,0) rotate(0)',opacity:1},{transform:`translate(${Math.cos(angle)*distance}px,${Math.sin(angle)*distance+30}px) rotate(${Math.random()*540}deg)`,opacity:0}],{duration:700+Math.random()*300,easing:'cubic-bezier(.2,.8,.3,1)'});
      setTimeout(()=>particle.remove(),1050);
    }
  }
  async function copyCode(code,button){
    let copied=false;
    try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(code);copied=true}}catch{}
    if(!copied){try{const field=document.createElement('textarea');field.value=code;field.style.position='fixed';field.style.opacity='0';document.body.append(field);field.select();copied=document.execCommand('copy');field.remove()}catch{}}
    if(copied){button?.classList.add('done');confetti(button||document.body);window.dispatchEvent(new CustomEvent('coupon-copy',{detail:code}));setTimeout(()=>button?.classList.remove('done'),1300)}
    toast(copied?'Code copied: '+code:'Could not copy code');
  }
  async function submitCode(code){
    const normalized=String(code||'').trim().toUpperCase();
    if(!normalized){say('Please enter a coupon code.','err');return false}
    const coupon=coupons.find(item=>item.code===normalized);
    if(!coupon){say('That code is not valid. Please check and try again.','err');return false}
    $('codeInput').value='';return selectCoupon(coupon);
  }
  function setTheme(theme){
    if(theme==='light'||theme==='dark'){document.documentElement.setAttribute('data-theme',theme);try{localStorage.setItem('theme',theme)}catch{}}
    else{document.documentElement.removeAttribute('data-theme');try{localStorage.removeItem('theme')}catch{}}
    document.querySelectorAll('[data-coupon-theme]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.couponTheme===theme)));
  }
  $('couponForm').addEventListener('submit',event=>{event.preventDefault();submitCode($('codeInput').value)});
     $('couponTabs').addEventListener('click',event=>{const button=event.target.closest('[data-filter]');if(!button)return;filter=button.dataset.filter;render()});
  $('couponList').addEventListener('click',async event=>{const applyButton=event.target.closest('[data-apply]');if(!applyButton)return;const coupon=coupons.find(item=>item.code===applyButton.dataset.apply);if(coupon)await selectCoupon(coupon)});
  document.querySelectorAll('[data-coupon-theme]').forEach(button=>button.addEventListener('click',()=>setTheme(button.dataset.couponTheme)));
  $('couponShade').addEventListener('click',closeSheet);$('sheetClose').addEventListener('click',closeSheet);
  $('goCheckout').addEventListener('click',event=>{if(!stageSelectedItems()){event.preventDefault();closeSheet();toast('Select items in your cart before checkout');location.href='cart.html'}});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')closeSheet()});
  window.addEventListener('storage',event=>{if(event.key==='theme')setTheme(raw('theme')||'system');if(['coupon','couponDiscount','checkoutCoupon','checkoutCouponPercent','cart','msshop-cart','msshop-coupons'].includes(event.key))render()});
  setTheme(raw('theme')||'system');
  loadCoupons().catch(error=>{console.error('Coupon cards could not be loaded:',error);coupons=[];render()}).finally(()=>window.ShopUI?.showContent?.());
})();
