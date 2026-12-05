(function(){
  const $=(selector,root=document)=>root.querySelector(selector);
    window.shopToast=function(message){const region=$('#toastRegion');if(!region)return;const toast=document.createElement('div');toast.className='toast';toast.textContent=message;region.append(toast);setTimeout(()=>toast.remove(),3000)};

  let pendingSignout=null;
  let logoutPop=$('#logoutPop');
  if(!logoutPop){
    const style=document.createElement('style');
    style.textContent='.lpop{position:fixed;inset:0;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:18px}.lpop[hidden]{display:none!important}.lpop-box{background:var(--card,#fff);color:var(--ink,#1f2937);border-radius:20px;padding:22px;max-width:340px;width:100%;text-align:center}.lpop-ic{width:56px;height:56px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f3efff;color:#db2777}.lpop-t{font-size:18px;font-weight:800;margin-top:14px}.lpop-s{font-size:13px;color:var(--mute,#6b7280);margin-top:6px}.lpop-btns{display:flex;gap:10px;margin-top:18px}.lpop-btns button{flex:1;border:0;border-radius:12px;padding:12px;font:inherit;font-weight:700;cursor:pointer}#logoutNo{background:#f3f4f6;color:#1f2937}#logoutYes{background:linear-gradient(90deg,#7c3aed,#db2777);color:#fff;font-weight:800}[data-theme="dark"] .lpop-box{background:#241040;color:#f5f3ff}[data-theme="dark"] .lpop-ic{background:#150826}[data-theme="dark"] #logoutNo{background:#150826;color:#f5f3ff}[data-theme="dark"] .lpop-s{color:#c4b5fd}';
    document.head.append(style);
    const template=document.createElement('template');
    template.innerHTML='<div id="logoutPop" class="lpop" hidden><div class="lpop-box"><div class="lpop-ic"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg></div><div class="lpop-t">Log out?</div><div class="lpop-s">Are you sure you want to log out of MS Shop?</div><div class="lpop-btns"><button id="logoutNo" type="button">Cancel</button><button id="logoutYes" type="button">Log out</button></div></div></div>';
    document.body.append(template.content);
    logoutPop=$('#logoutPop');
  }
  document.addEventListener('click',async event=>{
    const target=event.target instanceof Element?event.target:null;
    if(!target)return;
    const cancel=target.closest('#logoutNo'),confirm=target.closest('#logoutYes');
    if(cancel){event.preventDefault();event.stopImmediatePropagation();logoutPop.hidden=true;pendingSignout=null;return}
    if(confirm){
      event.preventDefault();event.stopImmediatePropagation();logoutPop.hidden=true;
      const control=pendingSignout;pendingSignout=null;
      try{
        await window.ShopData?.UserService?.signOut();
        if(control?.id==='signout'||control?.id==='securitySignout')window.location.href='account.html';
      }catch{window.shopToast?.('Could not sign out')}
      return;
    }
    const control=target.closest('#so,#signout,#securitySignout,[data-signout]');
    if(control){event.preventDefault();event.stopImmediatePropagation();pendingSignout=control;logoutPop.hidden=false}
  },true);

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

  (function trackPublicVisit(){
    if(!window.firebase||!firebase.apps?.length)return;
    try{
      const storageKey='msshop-visitor-id';
      let visitorId=localStorage.getItem(storageKey);
      if(!visitorId){
        const bytes=new Uint8Array(16);
        if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);
        else for(let index=0;index<bytes.length;index++)bytes[index]=Math.floor(Math.random()*256);
        visitorId=Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');
        localStorage.setItem(storageKey,visitorId);
      }
      const userAgent=navigator.userAgent||'',width=window.screen?.width||window.innerWidth||0;
      const isTablet=/tablet|ipad|playbook|silk/i.test(userAgent)||(width>767&&width<=1024);
      const device=isTablet?'tablet':(/mobi|iphone|ipod|android/i.test(userAgent)||width<=767)?'mobile':'desktop';
      const isBot=/bot|crawl|spider|slurp|bingpreview|facebookexternalhit/i.test(userAgent);
      const path=window.location.pathname.split('/').filter(Boolean).pop()||'index.html';
      firebase.firestore().collection('visits').add({
        time:firebase.firestore.FieldValue.serverTimestamp(),
        page:path,
        referrer:document.referrer||'Direct',
        device,
        isBot,
        visitorId
      }).catch(()=>{});
    }catch{}
  })();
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