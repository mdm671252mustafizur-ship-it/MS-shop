(function(){
  const $=(selector,root=document)=>root.querySelector(selector);
  window.shopToast=function(message){const region=$('#toastRegion');if(!region)return;const toast=document.createElement('div');toast.className='toast';toast.textContent=message;region.append(toast);setTimeout(()=>toast.remove(),3000)};

  const drawer=$('#drawer'),scrim=$('#scrim'),open=$('#open'),close=$('#close');
  function closeDrawer(){if(!drawer)return;drawer.classList.remove('on');drawer.setAttribute('aria-hidden','true');open?.setAttribute('aria-expanded','false');scrim?.classList.remove('on');document.body.classList.remove('no-scroll');open?.focus()}
  function openDrawer(){if(!drawer)return;drawer.classList.add('on');drawer.setAttribute('aria-hidden','false');open?.setAttribute('aria-expanded','true');scrim?.classList.add('on');document.body.classList.add('no-scroll');close?.focus()}
  open?.addEventListener('click',openDrawer);close?.addEventListener('click',closeDrawer);scrim?.addEventListener('click',closeDrawer);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&drawer?.classList.contains('on'))closeDrawer()});

    const account=$('#acct'),initial=$('#ini'),name=$('#nm'),signout=$('#so'),signoutText=$('#sot');
  function updateAccount(user){const signedIn=Boolean(user&&!user.isAnonymous);const label=signedIn?String(user.displayName||user.email||'Account').trim():'Account';if(account)account.href=signedIn?'profile.html':'account.html';if(initial)initial.textContent=signedIn?(label[0]||'A').toUpperCase():'A';if(name)name.textContent=signedIn?label.split(/[\s@]/)[0]:'Account';if(signoutText)signoutText.textContent=signedIn?'Sign Out':'Sign In';if(signout)signout.href=signedIn?'#':'account.html';if(signout)signout.onclick=signedIn?async event=>{event.preventDefault();try{await window.ShopData?.UserService?.signOut()}catch{window.shopToast?.('Could not sign out')}}:null}
  const ui=window.ShopUI||(window.ShopUI={});
  if(typeof ui.showDotsLoader==='function')ui.showDotsLoader=ui.showDotsLoader.bind(ui);
  if(typeof ui.hideDotsLoader==='function')ui.hideDotsLoader=ui.hideDotsLoader.bind(ui);
  async function syncAccount(){try{updateAccount(await window.ShopData?.currentUser?.()||null)}catch{updateAccount(null)}}
  if(window.firebase&&firebase.apps?.length){try{firebase.auth().onAuthStateChanged(updateAccount)}catch{syncAccount()}}else syncAccount();

  $('#searchForm')?.addEventListener('submit',event=>{event.preventDefault();const input=$('#searchInput'),products=$('#products');if(!input||!document.querySelector('#productGrid'))return;input.dispatchEvent(new Event('input',{bubbles:true}));products?.scrollIntoView({behavior:'smooth',block:'start'})});
  $$('[data-dismiss]').forEach(button=>button.addEventListener('click',()=>$('#announcement')?.remove()));
  async function badges(){if(!window.ShopData?.CartService||!window.ShopData?.WishlistService)return;try{const [cart,wishlist]=await Promise.all([ShopData.CartService.get(),ShopData.WishlistService.get()]);const cartCount=cart.reduce((count,item)=>count+(Number(item.qty)||1),0);const wishCount=wishlist.length;document.querySelectorAll('[data-cart-count]').forEach(el=>el.textContent=cartCount||'');document.querySelectorAll('[data-wishlist-count]').forEach(el=>el.textContent=wishCount||'')}catch{}}
  window.refreshShopBadges=badges;badges();window.addEventListener('storage',badges);
})();
function $$(selector,root=document){return [...root.querySelectorAll(selector)]}

(function(){
  const footer=document.querySelector('.ft');
  if(!footer)return;

  const $=id=>footer.querySelector(`#${id}`);
  const year=$('yr');
  if(year)year.textContent=new Date().getFullYear();

  function fill(settings){
    if(!settings||typeof settings!=='object')return;
    const email=$('v-email');
    const phone=$('v-phone');
    const address=$('v-address');

    if(settings.email&&email){
      email.textContent=settings.email;
      email.href=`mailto:${settings.email}`;
    }
    if(settings.phone&&phone){
      phone.textContent=settings.phone;
      phone.href=`tel:${String(settings.phone).replace(/[^\d+]/g,'')}`;
    }
    if(settings.address&&address)address.textContent=settings.address;

    ['facebook','instagram','youtube','tiktok','telegram'].forEach(key=>{
      const link=$(`s-${key}`);
      if(!link)return;
      if(settings[key]&&new RegExp('^https?://','i').test(settings[key])){
        link.href=settings[key];
        link.hidden=false;
      }else{
        link.hidden=true;
      }
    });
  }

  async function hydrateFooter(){
    if(window.ShopData?.UserService?.getStoreSettings){
      try{
        fill(await window.ShopData.UserService.getStoreSettings());
        return;
      }catch{}
    }

    if(window.firebase&&firebase.apps?.length){
      try{
        const snapshot=await firebase.firestore().collection('settings').doc('site').get();
        if(snapshot.exists){
          fill(snapshot.data());
          return;
        }
      }catch{}
    }

    try{
      const settings=JSON.parse(localStorage.getItem('msshop-store-settings')||'{}');
      fill(settings);
    }catch{}
  }

  hydrateFooter();
})();