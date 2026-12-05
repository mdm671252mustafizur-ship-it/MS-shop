(function(){
  'use strict';
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const normalizedCode=value=>String(value||'').trim().toUpperCase();
  const expiryDate=value=>{
    if(!value)return null;
    if(value&&typeof value.toDate==='function')return value.toDate();
    const text=String(value);
    const date=new Date(text.length<=10?text+'T23:59:59':text);
    return Number.isNaN(date.getTime())?null:date;
  };
  const activeCoupon=coupon=>{
    if(coupon.active===false||coupon.enabled===false)return false;
    const expiry=expiryDate(coupon.expiry??coupon.validUntil??coupon.expiresAt);
    if((coupon.expiry??coupon.validUntil??coupon.expiresAt)&&!expiry)return false;
    return !expiry||expiry>=new Date();
  };
  const money=value=>'৳'+Math.round(Number(value)||0).toLocaleString('en-US');
  const discountInfo=coupon=>{
    const type=String(coupon.type||coupon.discountType||'percent').trim().toLowerCase();
    if(coupon.freeDelivery||['delivery','free_delivery','shipping'].includes(type))return{value:'FREE',label:'DELIVERY'};
    if(['fixed','amount','flat','taka'].includes(type))return{value:money(coupon.value??coupon.discountAmount??coupon.amount),label:String(coupon.label||'OFF').toUpperCase()};
    const percent=Number(coupon.discountPercent??coupon.value??coupon.percent)||0;
    return{value:percent+'%',label:String(coupon.label||'OFF').toUpperCase()};
  };
  const minimumOrder=coupon=>Math.max(0,Number(coupon.minSpend??coupon.minOrder??coupon.minimumOrder??coupon.minimumOrderAmount??coupon.minimumPurchase)||0);
  const formatExpiry=coupon=>{
    const expiry=expiryDate(coupon.expiry??coupon.validUntil??coupon.expiresAt);
    return expiry?'Valid until '+expiry.toLocaleDateString('en-GB'):'No expiry date';
  };
  function init(zone){
    const track=zone.querySelector('.voucher-track'),status=zone.querySelector('.voucher-zone-status');
    const service=window.ShopData&&window.ShopData.CouponService;
    if(!track||!service){if(status)status.textContent='Voucher offers are temporarily unavailable.';return;}

    const hideIfEmpty=()=>{
      if(!track.querySelector('.voucher-card'))zone.hidden=true;
    };
    (async()=>{
      try{
        const [couponRows,collectedRows,usedRows]=await Promise.all([service.getAll(),service.getCollected(),service.getUsed()]);
        const collected=new Set((Array.isArray(collectedRows)?collectedRows:[]).map(normalizedCode));
        const used=new Set((Array.isArray(usedRows)?usedRows:[]).map(normalizedCode));
        const available=(Array.isArray(couponRows)?couponRows:[]).filter(coupon=>{
          if(!coupon||!coupon.code||!activeCoupon(coupon))return false;
          const code=normalizedCode(coupon.code);
          return code&&!collected.has(code)&&!used.has(code);
        });
        if(!available.length){zone.hidden=true;return;}
        track.innerHTML=available.map(coupon=>{
          const code=normalizedCode(coupon.code),discount=discountInfo(coupon),min=minimumOrder(coupon);
          const title=coupon.title||coupon.name||code;
          const description=coupon.description||coupon.details||'';
          const minText=min?`Min. order ${money(min)}`:'';
          return `<article class="voucher-card" aria-label="Voucher ${escapeHTML(code)}"><div class="voucher-left"><strong class="voucher-big">${escapeHTML(discount.value)}</strong><span class="voucher-off">${escapeHTML(discount.label)}</span></div><div class="voucher-right"><h3 class="voucher-title">${escapeHTML(title)}</h3>${description?`<p class="voucher-description">${escapeHTML(description)}</p>`:''}<div class="voucher-meta"><span class="voucher-code" title="${escapeHTML(code)}">${escapeHTML(code)}</span>${minText?`<span>${escapeHTML(minText)}</span>`:''}<span>${escapeHTML(formatExpiry(coupon))}</span></div><button class="voucher-collect" type="button" data-collect="${escapeHTML(code)}">Collect</button></div></article>`;
        }).join('');

        track.querySelectorAll('[data-collect]').forEach(button=>button.addEventListener('click',async()=>{
          const code=normalizedCode(button.dataset.collect);
          button.disabled=true;
          try{
            await service.collect(code);
            const card=button.closest('.voucher-card');
            card?.remove();
            if(status)status.textContent='Voucher collected.';
            hideIfEmpty();
          }catch(error){
            button.disabled=false;
            if(status)status.textContent=error?.message==='COUPON_USED'?'This voucher has already been used.':error?.message==='COUPON_UNAVAILABLE'?'This voucher is no longer available.':'Could not collect this voucher. Please try again.';
          }
        }));
      }catch(error){
        console.warn('Voucher Zone could not load coupon data:',error);
        if(status)status.textContent='Could not load vouchers right now.';
      }
    })();
  }
  document.querySelectorAll('[data-voucher-zone]').forEach(init);
})();
