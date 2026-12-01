(async function(){
  const D=window.ShopData,$=selector=>document.querySelector(selector),page=location.pathname.split('/').pop();
  let products=[];
  try{products=await D.ProductService.getAll()}catch(error){console.error('Could not load products:',error)}
  const product=id=>products.find(item=>item.id===id);

  if(page==='wishlist.html'){
    async function render(){
      const ids=await D.WishlistService.get(),list=ids.map(product).filter(Boolean);
      $('#wishlistGrid').innerHTML=list.map(p=>`<article class="product-card"><div class="product-image-wrap"><img src="${p.image}" alt="${p.name}"><span class="product-tag">${p.tag||'Find'}</span></div><div class="product-info"><p class="product-category">${p.category}</p><h3 class="product-name">${p.name}</h3><div class="price-row"><span class="current-price">${D.money(p.price)}</span></div><div class="inline-actions"><button class="small-button" data-move="${p.id}">Move to Cart</button><button class="small-button" data-remove="${p.id}">Remove</button></div></div></article>`).join('');
      $('#wishlistEmpty').hidden=list.length>0;
      window.refreshShopBadges();
    }
    $('#wishlistGrid').addEventListener('click',async event=>{
      const move=event.target.closest('[data-move]'),remove=event.target.closest('[data-remove]');
      if(move){await D.CartService.add(move.dataset.move);await D.WishlistService.remove(move.dataset.move);shopToast('Moved to your cart')}
      if(remove){await D.WishlistService.remove(remove.dataset.remove);shopToast('Removed from your wishlist')}
      render();
    });
    render();
  }

  if(page==='cart.html'){
    let discount=0,couponCode='',storeSettings={};
    const checkout=$('#checkoutForm'),locationSelects=D.LocationService?.bind(checkout)||null;
    try{storeSettings=await D.UserService.getStoreSettings()}catch(error){console.error('Could not load delivery settings:',error)}
    async function totals(){
      const cart=await D.CartService.get();
      const subtotal=cart.reduce((sum,item)=>sum+(product(item.id)?.price||0)*item.qty,0);
      const place=locationSelects?locationSelects.getValue():{};
      const configuredCharge=D.LocationService?D.LocationService.resolveDeliveryCharge(place,storeSettings):6.95;
      const freeByThreshold=subtotal>=75||(Number(storeSettings.delivery?.freeOver)>0&&subtotal>=Number(storeSettings.delivery.freeOver));
      const freeByProduct=cart.length>0&&cart.every(item=>Boolean(product(item.id)?.freeDelivery))||cart.some(item=>{const current=product(item.id);return current&&Number(current.freeAbove)>0&&Number(current.price)*Number(item.qty)>=Number(current.freeAbove)});
      const shipping=subtotal===0||freeByThreshold||freeByProduct?0:configuredCharge;
      const discountAmount=Math.min(subtotal,subtotal*discount/100);
      $('#cartLines').innerHTML=cart.map(item=>{
        const p=product(item.id);if(!p)return '';
        return `<div class="cart-line"><img src="${p.image}" alt="${p.name}"><div><strong>${p.name}</strong><small>${p.category}</small><div class="quantity-control"><button data-qty="${p.id}" data-change="-1" aria-label="Decrease quantity">−</button><span>${item.qty}</span><button data-qty="${p.id}" data-change="1" aria-label="Increase quantity">+</button></div></div><strong>${D.money(p.price*item.qty)}</strong></div>`;
      }).join('');
      $('#cartEmpty').hidden=cart.length>0;
      $('#couponForm').hidden=cart.length===0;
      checkout.hidden=cart.length===0;
      $('#cartSubtotal').textContent=D.money(subtotal);
      $('#cartShipping').textContent=shipping?D.money(shipping):'Free';
      $('#discountRow').hidden=!discount;
      $('#cartDiscount').textContent=`−${D.money(discountAmount)}`;
      $('#cartTotal').textContent=D.money(subtotal+shipping-discountAmount);
      window.refreshShopBadges();
    }
    $('#cartLines').addEventListener('click',async event=>{
      const button=event.target.closest('[data-qty]');if(!button)return;
      const cart=await D.CartService.get(),row=cart.find(item=>item.id===button.dataset.qty);
      if(row)await D.CartService.update(row.id,row.qty+Number(button.dataset.change));
      totals();
    });
    locationSelects?.onChange(totals);
    $('#couponForm').addEventListener('submit',async event=>{
      event.preventDefault();
      const code=new FormData(event.currentTarget).get('code');
      const subtotal=(await D.CartService.get()).reduce((sum,item)=>sum+(product(item.id)?.price||0)*item.qty,0);
      const coupon=await D.CouponService.getValid(code,subtotal);
      if(!coupon){discount=0;couponCode='';$('#couponMessage').textContent='That code is invalid, expired, or the minimum spend has not been met.';$('#couponMessage').className=''}
      else{discount=coupon.discountPercent;couponCode=coupon.code;$('#couponMessage').textContent=`${coupon.code} applied — ${coupon.discountPercent}% off.`;$('#couponMessage').className='success-message'}
      totals();
    });
    checkout.addEventListener('submit',async event=>{
      event.preventDefault();if(!checkout.reportValidity())return;
      const cart=await D.CartService.get();if(!cart.length){shopToast('Your cart is empty');return}
      const form=Object.fromEntries(new FormData(checkout));
      const items=cart.map(item=>{const p=product(item.id);return{id:item.id,name:p?.name||'Product',price:Number(p?.price)||0,qty:Number(item.qty)||1}});
      const subtotal=items.reduce((sum,item)=>sum+item.price*item.qty,0);
      const place=locationSelects?locationSelects.getValue():{};
      const configuredCharge=D.LocationService?D.LocationService.resolveDeliveryCharge(place,storeSettings):6.95;
      const freeByThreshold=subtotal>=75||(Number(storeSettings.delivery?.freeOver)>0&&subtotal>=Number(storeSettings.delivery.freeOver));
      const freeByProduct=cart.length>0&&cart.every(item=>Boolean(product(item.id)?.freeDelivery))||cart.some(item=>{const current=product(item.id);return current&&Number(current.freeAbove)>0&&Number(current.price)*Number(item.qty)>=Number(current.freeAbove)});
      const deliveryCharge=freeByThreshold||freeByProduct?0:configuredCharge;
      const discountAmount=Math.min(subtotal,subtotal*discount/100);
            Object.assign(form,place);
      window.ShopUI?.showDotsLoader('Processing your order…');
      try{
        const order=await D.OrderService.create({customer:form,items,subtotal,deliveryCharge,district:String(place.district||''),discount:discountAmount,coupon:couponCode,total:subtotal+deliveryCharge-discountAmount,payment:'Cash on delivery'});
        await D.CartService.set([]);shopToast(`Order ${order.id} placed successfully`);setTimeout(()=>location.href='orders.html',900);
      }catch(error){
        if(error.message==='AUTH_REQUIRED'){shopToast('Please sign in before placing your order');setTimeout(()=>location.href='account.html?redirect='+encodeURIComponent('cart.html'),700)}
                else{shopToast(error.message==='ADMIN_REQUIRED'?'This action requires admin access':'Could not place your order. Please try again.');console.error(error)}
      }finally{window.ShopUI?.hideDotsLoader()}
    });
        totals();
  }
  window.ShopUI?.showContent();
})();
