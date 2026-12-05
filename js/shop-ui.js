(function(){
  const style=document.createElement('style');
  style.textContent=`
    .shop-skeleton{position:fixed;inset:0;z-index:10000;overflow:auto;padding:0 0 28px;background:var(--bg,#f1effd);color:var(--ink,#1c1840);font-family:system-ui,sans-serif}
    .shop-skeleton *{box-sizing:border-box}
    .sk-head{height:76px;padding:16px max(18px,calc((100vw - 1200px)/2));display:flex;align-items:center;gap:18px;background:var(--card,#fff);border-bottom:1px solid var(--line,#dedbf3)}
    .sk{border-radius:12px;background:linear-gradient(90deg,var(--tint,#ece9ff) 25%,#fff 50%,var(--tint,#ece9ff) 75%);background-size:200% 100%}
    @media(prefers-reduced-motion:no-preference){.sk{animation:shimmer 1.4s linear infinite}@keyframes shimmer{to{background-position:-200% 0}}}
    .sk-main{width:min(1200px,calc(100% - 40px));margin:28px auto;display:grid;gap:18px}
    .sk-row{display:flex;align-items:center;gap:14px}.sk-grow{flex:1;min-width:0}.sk-stack{display:grid;gap:11px}
    .sk-panel{padding:20px;background:var(--card,#fff);border:1px solid var(--line,#dedbf3);border-radius:16px}
    .sk-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.sk-product{padding:10px;border:1px solid var(--line,#dedbf3);border-radius:14px;background:var(--card,#fff)}.sk-product .sk-img{height:190px;margin-bottom:13px}.sk-product .sk-bar{height:12px;margin:9px 0}.sk-product .sk-action{height:36px;margin-top:14px}
    .sk-columns{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(260px,1fr);gap:16px;align-items:start}.sk-card{padding:20px;border:1px solid var(--line,#dedbf3);border-radius:20px;background:var(--card,#fff)}
    .sk-line{height:13px;margin:10px 0}.sk-field{height:42px;margin:7px 0 13px}.sk-item{height:90px;margin:10px 0;border-bottom:1px solid var(--line,#dedbf3)}
    .sk-profile-hero{height:260px;position:relative;padding-top:130px;background:var(--card,#fff);border:1px solid var(--line,#dedbf3);border-radius:18px;overflow:hidden}.sk-cover{position:absolute;inset:0 0 auto;height:145px}.sk-avatar{position:absolute;top:100px;left:25px;width:100px;height:100px;border-radius:50%;border:5px solid var(--card,#fff)}
    .sk-footer{height:1px}
    .shop-dots-loader{position:fixed;inset:0;z-index:10001;display:grid;place-items:center;padding:18px;background:rgba(241,239,253,.78);font-family:system-ui,sans-serif}
    .shop-dots-loader .card{display:grid;justify-items:center;gap:16px;padding:28px 38px;background:var(--card,#fff);border:1px solid var(--line,#dedbf3);border-radius:24px;box-shadow:0 16px 48px rgba(59,47,158,.15)}
    .shop-dots-loader .card b{color:var(--deep,#3b2f9e);font-size:15px}
    .shop-dots-loader .dots{display:flex;gap:9px}.shop-dots-loader .dots i{width:13px;height:13px;border-radius:50%;background:var(--t,#14b8a6)}
    .shop-dots-loader .dots i:nth-child(2){background:var(--v,#7c6cf2)}.shop-dots-loader .dots i:nth-child(3){background:var(--p,#ff6fb1)}
    @media(prefers-reduced-motion:no-preference){.shop-dots-loader .dots i{animation:bounce 1s ease-in-out infinite}.shop-dots-loader .dots i:nth-child(2){animation-delay:.15s}.shop-dots-loader .dots i:nth-child(3){animation-delay:.3s}@keyframes bounce{0%,80%,100%{transform:translateY(0) scale(.8);opacity:.6}40%{transform:translateY(-12px) scale(1);opacity:1}}}
    @media(max-width:760px){.sk-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sk-product .sk-img{height:145px}.sk-columns{grid-template-columns:1fr}.sk-head{height:64px}.sk-profile-hero{height:230px}.sk-cover{height:125px}.sk-avatar{top:85px;width:86px;height:86px}}
  `;
  document.head.appendChild(style);

  const path=location.pathname.split('/').pop()||'index.html';
  const sharedHeader=['index.html','cart.html','profile.html','address.html','orders.html','wishlist.html','coupons.html','settings.html'].includes(path)
    ?'<div class="sk-head"><div class="sk" style="width:42px;height:42px"></div><div class="sk" style="width:130px;height:22px"></div><div class="sk sk-grow" style="height:42px"></div><div class="sk" style="width:84px;height:38px"></div></div>':'';
  const lines=(widths=[85,62,42])=>`<div class="sk-stack">${widths.map(width=>`<div class="sk sk-line" style="width:${width}%"></div>`).join('')}</div>`;
  const fieldRows=(count=4)=>Array.from({length:count},()=>'<div class="sk sk-field"></div>').join('');
  const cards=(count=4)=>`<div class="sk-grid">${Array.from({length:count},()=>`<div class="sk-product"><div class="sk sk-img"></div><div class="sk sk-bar" style="width:46%"></div><div class="sk sk-bar" style="width:86%"></div><div class="sk sk-bar" style="width:55%"></div><div class="sk sk-action"></div></div>`).join('')}</div>`;
  let body='';
  if(path==='index.html')body=`<div class="sk-main"><div class="sk-panel"><div class="sk-row"><div class="sk-grow">${lines([30,64,45])}</div><div class="sk" style="width:38%;height:230px"></div></div></div><div class="sk-row"><div class="sk sk-line sk-grow"></div><div class="sk" style="width:150px;height:38px"></div></div>${cards(8)}</div>`;
  else if(path==='product.html')body=`<div class="sk-main"><div class="sk-columns"><div class="sk-card"><div class="sk" style="width:100%;aspect-ratio:1"></div><div class="sk-row" style="margin-top:12px"><div class="sk" style="width:64px;height:64px"></div><div class="sk" style="width:64px;height:64px"></div><div class="sk" style="width:64px;height:64px"></div></div></div><div class="sk-card sk-stack"><div class="sk sk-line" style="width:35%"></div><div class="sk sk-line" style="height:26px;width:78%"></div>${lines([40,72])}<div class="sk sk-line" style="height:30px;width:48%"></div>${fieldRows(2)}<div class="sk-row"><div class="sk" style="height:48px;flex:1"></div><div class="sk" style="height:48px;flex:1"></div></div></div></div><div class="sk-card">${lines()}</div></div>`;
  else if(path==='checkout.html')body=`<div class="sk-main"><div class="sk-columns"><div class="sk-stack"><div class="sk-card">${lines([48,78])}</div><div class="sk-card"><div class="sk sk-line" style="width:35%"></div><div class="sk-item"></div><div class="sk-item"></div></div><div class="sk-card">${lines([35,70])}</div><div class="sk-card">${lines([30,55])}</div></div><div class="sk-card"><div class="sk sk-line" style="width:55%"></div>${lines([88,74,82,60])}<div class="sk sk-line" style="height:42px"></div></div></div></div>`;
  else if(path==='cart.html')body=`<div class="sk-main"><div class="sk-columns"><div class="sk-card"><div class="sk sk-line" style="width:35%"></div><div class="sk-item"></div><div class="sk-item"></div><div class="sk-item"></div><div class="sk-row"><div class="sk" style="height:40px;flex:1"></div><div class="sk" style="height:40px;width:130px"></div></div></div><div class="sk-card"><div class="sk sk-line" style="width:55%"></div>${lines([88,68,72])}<div class="sk sk-line" style="height:42px"></div></div></div></div>`;
  else if(path==='profile.html')body=`<div class="sk-main"><div class="sk-profile-hero"><div class="sk sk-cover"></div><div class="sk sk-avatar"></div><div style="margin:0 0 0 145px">${lines([34,55])}</div></div><div class="sk-card"><div class="sk sk-line" style="width:32%"></div>${fieldRows(6)}<div class="sk" style="height:42px;width:180px"></div></div></div>`;
  else if(path==='address.html')body=`<div class="sk-main"><div class="sk sk-line" style="width:25%;height:30px"></div><div class="sk-columns"><div class="sk-stack"><div class="sk-card">${lines()}</div><div class="sk-card">${lines()}</div></div><div class="sk-card"><div class="sk sk-line" style="width:50%"></div>${fieldRows(7)}</div></div></div>`;
  else if(path==='orders.html')body=`<div class="sk-main"><div class="sk sk-line" style="width:28%;height:30px"></div>${[1,2,3].map(()=>`<div class="sk-card"><div class="sk-row"><div class="sk sk-grow" style="height:16px"></div><div class="sk" style="width:90px;height:24px"></div></div><div class="sk sk-line" style="width:75%"></div><div class="sk sk-line" style="width:35%"></div></div>`).join('')}</div>`;
  else if(path==='wishlist.html')body=`<div class="sk-main"><div class="sk sk-line" style="width:32%;height:30px"></div>${cards(6)}</div>`;
  else if(path==='coupons.html')body=`<div class="sk-main"><div class="sk sk-line" style="width:28%;height:30px"></div><div class="sk-grid">${Array.from({length:4},()=>`<div class="sk-card">${lines([45,70,55])}<div class="sk" style="height:36px;width:110px;margin-top:18px"></div></div>`).join('')}</div></div>`;
  else if(path==='settings.html')body=`<div class="sk-main"><div class="sk sk-line" style="width:25%;height:30px"></div><div class="sk-card">${[1,2,3].map(()=>'<div class="sk-row"><div class="sk sk-grow" style="height:16px"></div><div class="sk" style="height:24px;width:44px"></div></div>').join('')}<div class="sk sk-line" style="width:40%;margin-top:26px"></div><div class="sk" style="height:40px;width:130px"></div></div></div>`;
  else if(path==='admin.html')body=`<div class="sk-main"><div class="sk-columns"><div class="sk-card">${fieldRows(8)}</div><div class="sk-stack"><div class="sk-card"><div class="sk sk-line" style="width:35%"></div>${cards(4)}</div><div class="sk-card">${lines()}</div></div></div></div>`;
  else if(path==='account.html')body=`<div class="sk-main" style="max-width:500px"><div class="sk-card"><div class="sk sk-line" style="width:45%;height:30px"></div>${fieldRows(3)}<div class="sk" style="height:44px"></div></div></div>`;
  else body=`<div class="sk-main">${cards(4)}</div>`;

  const skeleton=document.createElement('div');
  skeleton.id='shopSkeleton';skeleton.className='shop-skeleton';skeleton.setAttribute('aria-busy','true');skeleton.setAttribute('aria-label','Loading');
  skeleton.innerHTML=sharedHeader+body;
    if(path!=='notifications.html')document.body.appendChild(skeleton);
  let dots=null;
  function showContent(){if(skeleton.isConnected)skeleton.remove()}
  function showDotsLoader(message='Loading…'){
    if(!dots){dots=document.createElement('div');dots.className='shop-dots-loader';dots.setAttribute('role','status');dots.setAttribute('aria-live','polite');dots.innerHTML='<div class="card"><div class="dots"><i></i><i></i><i></i></div><b></b></div>';document.body.appendChild(dots)}
    dots.querySelector('b').textContent=message;
  }
  function hideDotsLoader(){if(dots){dots.remove();dots=null}}
  window.showContent=showContent;
  window.ShopUI={...(window.ShopUI||{}),showContent,showDotsLoader,hideDotsLoader};
})();
