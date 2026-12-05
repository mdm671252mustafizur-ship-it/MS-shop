(function(){
  const D=window.ShopData;
  if(!D)return;
  const $=selector=>document.querySelector(selector);
  const escapeHTML=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const showToast=message=>window.shopToast?.(message);
  const money=value=>D.money(Number(value)||0);
  const loginUrl=()=>`account.html?redirect=${encodeURIComponent(window.location.pathname.split('/').pop()+window.location.search+window.location.hash)}`;
    async function profilePage(){
    const form=$('#profileForm');if(!form)return;
        let profile=await D.UserService.getProfile(),user=await D.currentUser(),pending={};
    const readLocation=data=>{let parsed={};try{parsed=JSON.parse(data.address||'{}')}catch{}return{...parsed,division:data.division||parsed.division||'',district:data.district||parsed.district||'',upazila:data.thana||data.upazila||parsed.upazila||''}};
    let location=readLocation(profile);
    const fields={name:$('#profileNameInput'),phone:$('#profilePhone'),email:$('#profileEmailInput'),address:$('#profileAddress')};
    const controls={edit:$('#editProfile'),cancel:$('#cancelProfile'),save:$('#saveProfile'),view:$('#profileViewActions'),editing:$('#profileEditActions'),hint:$('#profileHint'),photo:$('#profilePhoto'),initial:$('#profileAvatarInitial'),cover:$('#profileCover'),      stamp:$('#ad'),adminLink:$('#adb'),warning:$('#vw'),verified:$('#profileVerified'),toast:$('#profileToast')};
    let isAdmin=profile.role==='admin'||String(user?.email||'').toLowerCase()==='mdm671252mustafizur@gmail.com';
    try{isAdmin=isAdmin||(await user?.getIdTokenResult?.())?.claims?.admin===true}catch{}
    try{isAdmin=isAdmin||Boolean(await D.isAdmin?.())}catch{}
    const selectors=D.LocationService.bind(form,location);
    const notify=message=>{controls.toast.textContent=message;controls.toast.classList.add('on');clearTimeout(notify.timer);notify.timer=setTimeout(()=>controls.toast.classList.remove('on'),2400)};
        const value=key=>Object.prototype.hasOwnProperty.call(pending,key)?pending[key]:(profile[key]||'');
    const syncProfileAddress=()=>D.UserService.upsertProfileAddress({name:fields.name.value||profile.name||(user&&user.displayName)||'',phone:fields.phone.value||profile.phone||'',division:form.elements.division.value||location.division||'',district:form.elements.district.value||location.district||'',sector:form.elements.upazila.value||location.upazila||profile.thana||'',detail:fields.address.value||location.street||''});
    function paint(){
      const name=profile.name||(user&&user.displayName)||'Your name',email=(user&&user.email)||profile.email||'';
      $('#profileName').textContent=name;$('#profileEmail').textContent=email;
      controls.initial.textContent=(name.trim()[0]||'A').toUpperCase();
      controls.photo.hidden=!value('photo');if(value('photo'))controls.photo.src=value('photo');controls.initial.hidden=!!value('photo');
      controls.cover.classList.toggle('has-image',!!value('cover'));controls.cover.style.backgroundImage=value('cover')?`url("${value('cover')}")`:'';
      controls.stamp.hidden=!isAdmin;controls.adminLink.hidden=!isAdmin;
      const emailVerified=!!(user&&user.emailVerified===true);
      controls.verified.hidden=!emailVerified;controls.warning.hidden=emailVerified;
      $('#changePhoto').hidden=$('#changeCover').hidden=!editing;
      $('#removePhoto').hidden=!(editing&&value('photo'));$('#removeCover').hidden=!(editing&&value('cover'));
    }
    let editing=false;
    function setEditing(on){
      editing=on;
      for(const field of [fields.name,fields.phone,fields.address])field.disabled=!on;
      form.elements.division.disabled=!on;form.elements.district.disabled=!on||!form.elements.division.value;form.elements.upazila.disabled=!on||!form.elements.district.value;
      fields.email.disabled=true;controls.view.hidden=on;controls.editing.hidden=!on;
      controls.hint.textContent=on?'Make your changes, then tap “Save changes”. You can also change your photo and cover now.':'Your details are locked. Tap “Edit information” below to change them.';
      paint();if(on)fields.name.focus();
    }
    function fill(){
      fields.name.value=profile.name||(user&&user.displayName)||'';fields.phone.value=profile.phone||'';fields.email.value=(user&&user.email)||profile.email||'';
      const address=profile.address||'';fields.address.value=address.startsWith('{')?String(location.street||''):address;
      if(selectors){
        const division=form.elements.division,district=form.elements.district,upazila=form.elements.upazila;
        division.value=location.division||'';division.dispatchEvent(new Event('change'));
        district.value=location.district||'';district.dispatchEvent(new Event('change'));upazila.value=location.upazila||'';
      }
      setEditing(false);
    }
    const crop=(file,width,height,quality)=>new Promise((resolve,reject)=>{const image=new Image(),url=URL.createObjectURL(file);image.onload=()=>{const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;const ratio=width/height,sw=Math.min(image.width,image.height*ratio),sh=sw/ratio;canvas.getContext('2d').drawImage(image,(image.width-sw)/2,(image.height-sh)/2,sw,sh,0,0,width,height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/jpeg',quality))};image.onerror=()=>{URL.revokeObjectURL(url);reject()};image.src=url});
    function bindFile(input,key,width,height,quality){input.addEventListener('change',async event=>{const file=event.target.files[0];input.value='';if(!file)return;if(!file.type.startsWith('image/'))return notify('Please choose an image');if(file.size>8*1024*1024)return notify('Image is too big (max 8 MB)');try{pending[key]=await crop(file,width,height,quality);paint();notify('Tap “Save changes” to keep it')}catch{notify('Could not read this image')}})}
    bindFile($('#photoFile'),'photo',256,256,.82);bindFile($('#coverFile'),'cover',1200,150,.8);
    $('#changePhoto').addEventListener('click',()=>$('#photoFile').click());$('#changeCover').addEventListener('click',()=>$('#coverFile').click());
    $('#removePhoto').addEventListener('click',()=>{pending.photo='';paint()});$('#removeCover').addEventListener('click',()=>{pending.cover='';paint()});
    controls.edit.addEventListener('click',()=>setEditing(true));
    controls.cancel.addEventListener('click',()=>{pending={};fill()});
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(!editing||!form.reportValidity())return;
      const name=fields.name.value.trim(),phone=fields.phone.value.trim();
      if(name.length<2)return notify('Enter your full name');
      if(phone&&!/^([+]?88)?01[3-9]\d{8}$/.test(phone))return notify('Enter a valid phone like 01XXXXXXXXX');
            controls.save.disabled=true;
      window.ShopUI?.showDotsLoader('Saving your profile…');
      try{
                const values={name,phone,email:(user&&user.email)||profile.email||'',address:fields.address.value.trim(),division:form.elements.division.value,district:form.elements.district.value,thana:form.elements.upazila.value,...pending};
        profile=await D.UserService.saveProfileDetails(values);
        let addressSync;try{addressSync=await D.UserService.upsertProfileAddress({...values,sector:values.thana})}catch{addressSync={saved:false,error:true}}
        pending={};fill();notify(addressSync.saved?'Profile saved and Address Book synced':addressSync.error?'Profile saved, but Address Book sync failed':'Profile saved; complete all address fields to sync');
      }catch{notify('Could not save')}
      finally{window.ShopUI?.hideDotsLoader();controls.save.disabled=false}
    });
    user=user||null;
    if(D.firebaseEnabled()&&!user){window.location.href=loginUrl();return}
    async function refreshVerification(){
      if(!user)return;
      try{
        const authUser=window.firebase?.auth?.().currentUser||user;
        if(typeof authUser.reload==='function')await authUser.reload();
        user=window.firebase?.auth?.().currentUser||authUser;
        paint();
      }catch{}
    }
    $('#sendVerification').addEventListener('click',async()=>{
      if(!user||typeof user.sendEmailVerification!=='function')return notify('Sign in to verify your email');
      const button=$('#sendVerification');button.disabled=true;
      try{await user.sendEmailVerification();notify('Verification link sent')}
      catch{notify('Could not send the verification link. Try again later')}
      finally{button.disabled=false}
    });
        window.addEventListener('focus',refreshVerification);
    window.addEventListener('pageshow',refreshVerification);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshVerification()});
        fill();
    syncProfileAddress().catch(()=>{});
    let activeUid=user?.uid||null,authChangeToken=0;
    window.firebase?.auth?.().onAuthStateChanged(async next=>{
      next=next&&!next.isAnonymous?next:null;const nextUid=next?.uid||null;
      if(nextUid===activeUid)return;
      activeUid=nextUid;const token=++authChangeToken;user=next;profile={};pending={};location={};isAdmin=false;
      $('#photoFile').value='';$('#coverFile').value='';fill();
      if(!next){window.location.href=loginUrl();return;}
      try{
        const nextProfile=await D.UserService.getProfile();if(token!==authChangeToken)return;
        profile=nextProfile;location=readLocation(profile);isAdmin=profile.role==='admin'||String(next.email||'').toLowerCase()==='mdm671252mustafizur@gmail.com';
        try{isAdmin=isAdmin||(await next.getIdTokenResult?.())?.claims?.admin===true}catch{}
                if(token===authChangeToken){fill();syncProfileAddress().catch(()=>{});}
      }catch{if(token===authChangeToken)fill();}
    });
    refreshVerification();
  }
  async function ordersPage(){
    const target=$('#ordersList');if(!target)return;
    const orders=await D.OrderService.getAll();
    if(!orders.length){target.innerHTML='<div class="panel empty-state">No orders yet. <a class="text-link" href="index.html">Explore the shop →</a></div>';return}
    target.innerHTML=orders.map(order=>{const items=Array.isArray(order.items)?order.items:[],itemText=items.map(item=>`${escapeHTML(item.name||'Product')} × ${Number(item.qty)||1}`).join(', ')||'Order details unavailable',status=escapeHTML(order.status||'Pending'),date=order.createdAt?new Date(order.createdAt).toLocaleDateString():order.date?new Date(order.date).toLocaleDateString():'';return`<article class="order-card"><div class="order-card-head"><div><strong>${escapeHTML(order.id||'Order')}</strong><small>${escapeHTML(date)}${order.customer?.name?` · ${escapeHTML(order.customer.name)}`:''}</small></div><span class="badge">${status}</span></div><div class="order-card-items">${itemText}</div><div class="order-card-foot"><span>Total ${money(order.total)}</span><div class="inline-actions"><button class="small-button" type="button" data-order-details="${escapeHTML(order.id)}">View Details</button><button class="small-button" type="button" data-reorder="${escapeHTML(order.id)}">Reorder</button></div></div></article>`}).join('');
    target.addEventListener('click',async event=>{const details=event.target.closest('[data-order-details]'),reorder=event.target.closest('[data-reorder]');if(details){const order=(await D.OrderService.getAll()).find(item=>item.id===details.dataset.orderDetails);showToast((order?.items||[]).map(item=>`${item.name||'Product'} × ${item.qty||1}`).join(', ')||'No item details available')}if(reorder){const order=(await D.OrderService.getAll()).find(item=>item.id===reorder.dataset.reorder);for(const item of order?.items||[])if(item.id)await D.CartService.add(item.id,Number(item.qty)||1);if(order?.items?.length){await window.refreshShopBadges?.();showToast('Order items added to your cart')}else showToast('No items available to reorder')}});
  }
  async function addressesPage(){
        const list=$('#addressList'),form=$('#addressForm');if(!list||!form)return;
    D.LocationService.bind(form);
    const initialUser=await D.currentUser();
    if(D.firebaseEnabled()&&!initialUser){window.location.href=loginUrl();return;}
    let activeUid=initialUser?.uid||null,renderToken=0;
    async function render(){
      const token=++renderToken,uid=activeUid,addresses=await D.UserService.getAddresses();
      if(token!==renderToken||((await D.currentUser())?.uid||null)!==uid)return;
      list.innerHTML=addresses.length?addresses.map(address=>`<article class="address-card ${address.default?'default':''}"><strong>${escapeHTML(address.label||'Address')}${address.default?' <span class="badge">Default</span>':''}</strong><p>${escapeHTML(address.name)}<br>${escapeHTML(address.street)}<br>${escapeHTML([address.city,address.postal,address.division,address.district,address.upazila].filter(Boolean).join(', '))}<br>${escapeHTML(address.phone)}</p><div class="address-actions">${address.default?'':'<button class="small-button" type="button" data-default-address="'+escapeHTML(address.id)+'">Set default</button>'}<button class="small-button" type="button" data-edit-address="'+escapeHTML(address.id)+'">Edit</button><button class="small-button" type="button" data-delete-address="'+escapeHTML(address.id)+'">Delete</button></div></article>`).join(''):'<div class="empty-state">No saved addresses yet.</div>';
    }
    window.firebase?.auth?.().onAuthStateChanged(next=>{
      const uid=next&&!next.isAnonymous?next.uid:null;if(uid===activeUid)return;activeUid=uid;++renderToken;form.reset();
      form.elements.district.innerHTML='<option value="">Select district</option>';form.elements.upazila.innerHTML='<option value="">Select thana / upazila</option>';list.replaceChildren();render();
    });
    form.addEventListener('submit',async event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const values=Object.fromEntries(new FormData(form));values.default=form.elements.default.checked;
            window.ShopUI?.showDotsLoader('Saving address…');
      try{await D.UserService.saveAddress(values);form.reset();
        form.elements.district.innerHTML='<option value="">Select district</option>';
        form.elements.upazila.innerHTML='<option value="">Select thana / upazila</option>';
        await render();showToast('Address saved');
      }catch{showToast('Could not save address')}
      finally{window.ShopUI?.hideDotsLoader()}
    });
    list.addEventListener('click',async event=>{
      const setDefault=event.target.closest('[data-default-address]'),edit=event.target.closest('[data-edit-address]'),remove=event.target.closest('[data-delete-address]'),addresses=await D.UserService.getAddresses();
            if(setDefault){window.ShopUI?.showDotsLoader('Saving address…');try{await D.UserService.updateAddress(setDefault.dataset.defaultAddress,{default:true});await render();showToast('Default address updated')}catch{showToast('Could not update address')}finally{window.ShopUI?.hideDotsLoader()}}
      if(remove){window.ShopUI?.showDotsLoader('Removing address…');try{await D.UserService.removeAddress(remove.dataset.deleteAddress);await render();showToast('Address deleted')}catch{showToast('Could not remove address')}finally{window.ShopUI?.hideDotsLoader()}}
      if(edit){const address=addresses.find(item=>item.id===edit.dataset.editAddress);if(!address)return;const updates={};for(const field of ['label','name','street','city','postal','division','district','upazila','phone']){const value=prompt(`Update ${field}:`,address[field]||'');if(value===null)return;updates[field]=value.trim()}window.ShopUI?.showDotsLoader('Saving address…');try{await D.UserService.updateAddress(address.id,updates);await render();showToast('Address updated')}catch{showToast('Could not update address')}finally{window.ShopUI?.hideDotsLoader()}}
    });
    await render();
  }
  async function couponsPage(){
    const target=$('#couponList');if(!target)return;
    const coupons=await D.CouponService.getAll();
    target.innerHTML=coupons.length?coupons.map(coupon=>`<article class="coupon-card"><div class="coupon-discount">${Number(coupon.discountPercent)||0}% off</div><div class="coupon-code">${escapeHTML(coupon.code)}</div><p>Minimum spend: ${money(coupon.minSpend||0)}</p><p>Expires: ${escapeHTML(coupon.expiry||'No expiry listed')}</p><button class="small-button" type="button" data-copy-coupon="${escapeHTML(coupon.code)}">Copy Code</button></article>`).join(''):'<div class="empty-state">No coupon cards are available right now.</div>';
    target.addEventListener('click',async event=>{const button=event.target.closest('[data-copy-coupon]');if(!button)return;const code=button.dataset.copyCoupon;try{await navigator.clipboard.writeText(code);showToast(`${code} copied`)}catch{const input=document.createElement('textarea');input.value=code;input.style.position='fixed';input.style.opacity='0';document.body.append(input);input.select();const copied=document.execCommand('copy');input.remove();showToast(copied?`${code} copied`:'Could not copy the code')}});
  }
    async function settingsPage(){
    const toggles=[...document.querySelectorAll('[data-setting]')],timeSelect=$('[data-setting-value="quietHours"]');if(!toggles.length&&!$('#signout'))return;
    const settings=await D.UserService.getSettings();
    const persist=async(key,value,control)=>{window.ShopUI?.showDotsLoader('Saving settings…');try{const next=await D.UserService.getSettings();next[key]=value;await D.UserService.saveSettings(next);showToast('Settings saved');return true}catch{showToast('Could not save settings');if(control.type==='checkbox')control.checked=!control.checked;else control.value=control.dataset.previousValue;return false}finally{window.ShopUI?.hideDotsLoader()}};
    toggles.forEach(toggle=>{toggle.checked=Object.hasOwn(settings,toggle.dataset.setting)?Boolean(settings[toggle.dataset.setting]):toggle.dataset.default==='true';toggle.addEventListener('change',()=>persist(toggle.dataset.setting,toggle.checked,toggle))});
    if(timeSelect){timeSelect.value=settings.quietHours||'10 PM – 8 AM';timeSelect.dataset.previousValue=timeSelect.value;timeSelect.addEventListener('change',async()=>{const value=timeSelect.value;if(await persist('quietHours',value,timeSelect))timeSelect.dataset.previousValue=value})}
    $('#signout')?.addEventListener('click',async()=>{await D.UserService.signOut();showToast('You are signed out')});
  }
  Promise.all([profilePage(),ordersPage(),addressesPage(),couponsPage(),settingsPage()]).finally(()=>window.ShopUI?.showContent());
})();
