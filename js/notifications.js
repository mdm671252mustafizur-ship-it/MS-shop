(function(){
  'use strict';
  const init=()=>{
  window.ShopUI?.showContent?.();
  document.getElementById('shopSkeleton')?.remove();
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const STORAGE={items:'msshop-notifications',prefs:'msshop-notification-prefs',language:'msshop-language'};
  const I18N={
    en:{back:'Back',title:'Notifications',subtitle:'Order updates, offers and important notices — all in one place.',markAll:'Mark all as read',clearAll:'Clear all',fAll:'All',fOrders:'Orders',fOffers:'Offers',fWishlist:'Wishlist',fSystem:'System',emptyTitle:'No notifications yet',emptyText:'When you place an order, get an offer or a price drops on your wishlist, it will appear here.',restore:'Show sample notifications again',setTitle:'Notification Settings',setSub:'Choose how MS Shop can reach you. Turn anything off anytime.',tPush:'Push notifications',tPushD:'All notifications on this phone / browser',tOrder:'Order updates',tOrderD:'Order placed, shipped, out for delivery & delivered',tOffer:'Offers & discounts',tOfferD:'Sales, coupons and special campaign alerts',tWish:'Wishlist price drop',tWishD:'Alert when a favourite product gets cheaper or back in stock',tSms:'SMS notifications',tSmsD:'Important order updates by SMS to your mobile number',tEmail:'Email notifications',tEmailD:'Order receipts, offers and account notices by email',tSound:'Notification sound',tSoundD:'Play a sound when a new notification arrives',tQuiet:'Quiet hours',tQuietD:'Pause offer alerts at night (orders still come through)',foot:'This is page 2 of 3 — Settings • Notifications • Address. Payment is managed separately at checkout.',unread:'unread',allRead:'All caught up',newChip:'NEW',toastRead:'All notifications marked as read',toastClear:'All notifications cleared',toastDel:'Notification deleted',toastOne:'Marked as read',catOrder:'Order',catOffer:'Offer',catWishlist:'Wishlist',catSystem:'System',markOne:'Mark as read',deleteOne:'Delete notification'},
    bn:{back:'ফিরে যান',title:'নোটিফিকেশন',subtitle:'অর্ডারের আপডেট, অফার আর জরুরি নোটিশ — সব এক জায়গায়।',markAll:'সব পড়া হয়েছে',clearAll:'সব মুছে ফেলুন',fAll:'সব',fOrders:'অর্ডার',fOffers:'অফার',fWishlist:'উইশলিস্ট',fSystem:'সিস্টেম',emptyTitle:'এখনো কোনো নোটিফিকেশন নেই',emptyText:'অর্ডার করলে, অফার এলে বা উইশলিস্টের পণ্যের দাম কমলে এখানে দেখা যাবে।',restore:'নমুনা নোটিফিকেশন আবার দেখুন',setTitle:'নোটিফিকেশন সেটিংস',setSub:'MS Shop কীভাবে আপনার কাছে পৌঁছাবে তা বেছে নিন। যেকোনো সময় বন্ধ করতে পারবেন।',tPush:'পুশ নোটিফিকেশন',tPushD:'এই ফোন / ব্রাউজারে সব নোটিফিকেশন',tOrder:'অর্ডার আপডেট',tOrderD:'অর্ডার হয়েছে, পাঠানো হয়েছে, ডেলিভারির পথে ও ডেলিভারি সম্পন্ন',tOffer:'অফার ও ছাড়',tOfferD:'সেল, কুপন আর বিশেষ ক্যাম্পেইনের খবর',tWish:'উইশলিস্টের দাম কমা',tWishD:'পছন্দের পণ্যের দাম কমলে বা আবার স্টকে এলে জানানো হবে',tSms:'SMS নোটিফিকেশন',tSmsD:'মোবাইল নম্বরে SMS-এ জরুরি অর্ডার আপডেট',tEmail:'ইমেইল নোটিফিকেশন',tEmailD:'ইমেইলে অর্ডারের রসিদ, অফার আর অ্যাকাউন্ট নোটিশ',tSound:'নোটিফিকেশনের শব্দ',tSoundD:'নতুন নোটিফিকেশন এলে শব্দ বাজবে',tQuiet:'নীরব সময়',tQuietD:'রাতে অফারের অ্যালার্ট বন্ধ থাকবে (অর্ডারের খবর আসবে)',foot:'এটি ৩টি পেজের ২ নম্বর — সেটিংস • নোটিফিকেশন • ঠিকানা। পেমেন্ট চেকআউটে আলাদাভাবে পরিচালিত হয়।',unread:'অপঠিত',allRead:'সব পড়া হয়ে গেছে',newChip:'নতুন',toastRead:'সব নোটিফিকেশন পড়া হিসেবে চিহ্নিত হয়েছে',toastClear:'সব নোটিফিকেশন মুছে ফেলা হয়েছে',toastDel:'নোটিফিকেশন মুছে ফেলা হয়েছে',toastOne:'পড়া হিসেবে চিহ্নিত হয়েছে',catOrder:'অর্ডার',catOffer:'অফার',catWishlist:'উইশলিস্ট',catSystem:'সিস্টেম',markOne:'পড়া হিসেবে চিহ্নিত করুন',deleteOne:'নোটিফিকেশন মুছুন'}
  };
  const SAMPLE=[
    {id:1,cat:'order',icon:'receipt',cls:'ic-order',unread:true,timeEn:'10 min ago',timeBn:'১০ মিনিট আগে',tEn:'Order placed successfully',tBn:'অর্ডার সফলভাবে হয়েছে',bEn:'Your order #MS-GK7JQQ — Mamaearth Rice Face Wash (৳585) is confirmed. We are preparing it now.',bBn:'আপনার অর্ডার #MS-GK7JQQ — Mamaearth Rice Face Wash (৳585) নিশ্চিত হয়েছে। আমরা এখন এটি তৈরি করছি।'},
    {id:2,cat:'order',icon:'truck',cls:'ic-ship',unread:true,timeEn:'2 hours ago',timeBn:'২ ঘণ্টা আগে',tEn:'Your order is on the way',tBn:'আপনার অর্ডার ডেলিভারির পথে',bEn:'Order #MS1019 has been shipped and is out for delivery. Please keep your phone nearby.',bBn:'অর্ডার #MS1019 পাঠানো হয়েছে এবং ডেলিভারির জন্য বেরিয়েছে। ফোনটি কাছে রাখুন।'},
    {id:3,cat:'offer',icon:'tag',cls:'ic-offer',unread:true,timeEn:'3 hours ago',timeBn:'৩ ঘণ্টা আগে',tEn:'33% OFF — today only',tBn:'৩৩% ছাড় — শুধু আজকেই',bEn:'Moisturising Cream Foundation is now ৳700 (was ৳1,050). Offer ends tonight.',bBn:'Moisturising Cream Foundation এখন ৳700 (আগে ছিল ৳1,050)। অফার আজ রাতেই শেষ।'},
    {id:4,cat:'wishlist',icon:'heart',cls:'ic-heart',unread:false,timeEn:'5 hours ago',timeBn:'৫ ঘণ্টা আগে',tEn:'Price drop on your wishlist',tBn:'আপনার উইশলিস্টে দাম কমেছে',bEn:'Mamaearth Rice Face Wash dropped from ৳650 to ৳585. Move it to cart before stock runs out.',bBn:'Mamaearth Rice Face Wash-এর দাম ৳650 থেকে কমে ৳585 হয়েছে। স্টক শেষ হওয়ার আগে কার্টে নিন।'},
    {id:5,cat:'order',icon:'check',cls:'ic-done',unread:false,timeEn:'Yesterday',timeBn:'গতকাল',tEn:'Order delivered',tBn:'অর্ডার ডেলিভারি হয়েছে',bEn:'Order #MS1012 was delivered successfully. Enjoyed it? A review helps other shoppers.',bBn:'অর্ডার #MS1012 সফলভাবে ডেলিভারি হয়েছে। ভালো লেগেছে? রিভিউ দিলে অন্য ক্রেতাদের সাহায্য হবে।'},
    {id:6,cat:'offer',icon:'gift',cls:'ic-tag',unread:false,timeEn:'Yesterday',timeBn:'গতকাল',tEn:'Free delivery on 4+ items',tBn:'৪+ পণ্যে ফ্রি ডেলিভারি',bEn:'Add any 4 items to your cart and delivery is free, anywhere in Bangladesh.',bBn:'কার্টে যেকোনো ৪টি পণ্য যোগ করলেই সারা বাংলাদেশে ডেলিভারি ফ্রি।'},
    {id:7,cat:'system',icon:'bell',cls:'ic-sys',unread:false,timeEn:'2 days ago',timeBn:'২ দিন আগে',tEn:'Delivery notice',tBn:'ডেলিভারি সংক্রান্ত নোটিশ',bEn:'Delivery may take 1 extra day in some areas due to heavy rain. Thank you for your patience.',bBn:'ভারী বৃষ্টির কারণে কিছু এলাকায় ডেলিভারিতে ১ দিন বেশি লাগতে পারে। ধৈর্যের জন্য ধন্যবাদ.'}
  ];
  const defaultPrefs={push:true,orderUpdates:true,offers:true,wishlist:true,sms:true,email:false,sound:true,quietEnabled:false,quietHours:'10 PM – 8 AM'};
  const ICONS={
    receipt:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
    truck:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.5"/><circle cx="18" cy="18" r="1.5"/></svg>',
    tag:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.6 13.4 13 21l-10-10V3h8l9.6 9.6a.6.6 0 0 1 0 .8Z"/><circle cx="7.5" cy="7.5" r="1"/></svg>',
    heart:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11s-8.8-5.8-8.8-11a4.8 4.8 0 0 1 8.8-2.3 4.8 4.8 0 0 1 8.8 2.3Z"/></svg>',
    check:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/></svg>',
    gift:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7H7a2 2 0 1 1 2-2c0 2 3 2 3 2Zm0 0h5a2 2 0 1 0-2-2c0 2-3 2-3 2Z"/></svg>',
    bell:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7h.01"/></svg>',
    clock:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    trash:'<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/></svg>'
  };
  const ICON_TYPES={
    receipt:{cat:'order',cls:'ic-order'},truck:{cat:'order',cls:'ic-ship'},check:{cat:'order',cls:'ic-done'},
    tag:{cat:'offer',cls:'ic-offer'},gift:{cat:'offer',cls:'ic-tag'},heart:{cat:'wishlist',cls:'ic-heart'},bell:{cat:'system',cls:'ic-sys'},clock:{cat:'system',cls:'ic-sys'},trash:{cat:'system',cls:'ic-sys'}
  };
  const DEFAULT_ICONS={order:'receipt',offer:'tag',wishlist:'heart',system:'bell'};
  const list=$('#list'),empty=$('#emptyState'),toast=$('#notificationToast'),settingsPanel=$('#settingsPanel');
  const selectionToolbar=$('#selectionToolbar'),selectAllInput=$('#selectAllNotifications'),deleteSelectedBtn=$('#deleteSelectedBtn');
  let lang=readStorage(STORAGE.language)==='bn'?'bn':'en';
  let filter='all',settingsActive=false,selectionMode=false,toastTimer=null,longPressTimer=null,longPressTriggered=false;
  const selectedIds=new Set();
  let items=readStorage(STORAGE.items);
  if(!Array.isArray(items)){items=clone(SAMPLE);saveItems();}
  let prefs={...defaultPrefs,...(readStorage(STORAGE.prefs)||{})};

  function clone(value){return JSON.parse(JSON.stringify(value));}
  function readStorage(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
  function saveItems(){try{localStorage.setItem(STORAGE.items,JSON.stringify(items));}catch{}window.dispatchEvent(new Event('msshop-notifications-change'));}
  function savePrefs(){try{localStorage.setItem(STORAGE.prefs,JSON.stringify(prefs));}catch{}}
  function t(key){return I18N[lang][key]||I18N.en[key]||key;}
  function showToast(message){if(!toast)return;toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2400);}
  function categoryLabel(category){return t(category==='order'?'catOrder':category==='offer'?'catOffer':category==='wishlist'?'catWishlist':'catSystem');}
  function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text!==undefined)el.textContent=text;return el;}
  function render(){
    list?.replaceChildren();
    if(list)list.hidden=settingsActive;
    if(settingsPanel)settingsPanel.hidden=!settingsActive;
    if(selectionToolbar){selectionToolbar.hidden=settingsActive||!selectionMode;}
    const visible=items.filter(item=>filter==='all'||item.cat===filter);
    visible.forEach(item=>{
      const card=node('article','notif'+(item.unread?' unread':'')+(selectionMode?' selecting':''));
      card.dataset.id=String(item.id);
      const requested=ICON_TYPES[item.icon];
      const iconName=requested?.cat===item.cat?item.icon:(DEFAULT_ICONS[item.cat]||'bell');
      const iconMeta=ICON_TYPES[iconName]||ICON_TYPES.bell;
      const icon=node('div','n-icon '+iconMeta.cls);icon.setAttribute('aria-hidden','true');icon.innerHTML=ICONS[iconName];
      const body=node('div','n-body'),top=node('div','n-top');
      top.appendChild(node('div','n-title',lang==='bn'?item.tBn:item.tEn));
      if(item.unread){const dot=node('span','dot');dot.setAttribute('aria-label',t('unread'));top.appendChild(dot);}
      body.appendChild(top);body.appendChild(node('div','n-text',lang==='bn'?item.bBn:item.bEn));
      const meta=node('div','n-meta'),time=node('span','time');time.innerHTML=ICONS.clock;time.append(' '+(lang==='bn'?item.timeBn:item.timeEn));meta.appendChild(time);meta.appendChild(node('span','chip',categoryLabel(item.cat)));
      if(item.unread)meta.appendChild(node('span','chip new',t('newChip')));
      body.appendChild(meta);
      card.append(icon,body);
      if(selectionMode){
        const checkLabel=node('label','selection-check');checkLabel.setAttribute('aria-label','Select notification');
        const checkbox=node('input');checkbox.type='checkbox';checkbox.checked=selectedIds.has(String(item.id));checkbox.setAttribute('aria-label','Select notification');
        checkbox.addEventListener('change',()=>{if(checkbox.checked)selectedIds.add(String(item.id));else selectedIds.delete(String(item.id));render();});
        checkLabel.appendChild(checkbox);card.appendChild(checkLabel);
      }
      card.addEventListener('click',event=>{
        if(longPressTriggered){longPressTriggered=false;event.preventDefault();return;}
        if(event.target.closest('input,label'))return;
        if(selectionMode){toggleSelected(item.id);return;}
        if(item.unread){item.unread=false;saveItems();render();showToast(t('toastOne'));}
      });
      list?.appendChild(card);
    });
    const counts={all:items.length,order:0,offer:0,wishlist:0,system:0};
    items.forEach(item=>{if(Object.hasOwn(counts,item.cat))counts[item.cat]++;});
    $$('[data-count]').forEach(el=>{el.textContent=String(counts[el.dataset.count]||0);});
    if(empty){const showEmpty=!settingsActive&&items.length===0;empty.classList.toggle('show',showEmpty);empty.hidden=!showEmpty;}
    if(list&&items.length>0&&visible.length===0){const noMatch=node('p','no-match',t('emptyTitle')+' — '+categoryLabel(filter));list.appendChild(noMatch);}
    const allVisibleSelected=visible.length>0&&visible.every(item=>selectedIds.has(String(item.id)));
    if(selectAllInput){selectAllInput.checked=allVisibleSelected;selectAllInput.indeterminate=!allVisibleSelected&&visible.some(item=>selectedIds.has(String(item.id)));selectAllInput.disabled=visible.length===0;}
    if(deleteSelectedBtn)deleteSelectedBtn.disabled=selectedIds.size===0;
  }
  function toggleSelected(id){const key=String(id);if(selectedIds.has(key))selectedIds.delete(key);else selectedIds.add(key);render();}
  function enterSelectionMode(id){if(settingsActive)return;selectionMode=true;if(id!==undefined)selectedIds.add(String(id));render();}
  function exitSelectionMode(){selectionMode=false;selectedIds.clear();render();}
  function applyLanguage(){
    $$('[data-i18n]').forEach(el=>{const key=el.dataset.i18n;if(I18N[lang][key])el.textContent=I18N[lang][key];});
    document.documentElement.lang=lang;
    render();
  }
  function applyTheme(){
    const theme=readTheme();
    if(theme==='light'||theme==='dark')document.documentElement.setAttribute('data-theme',theme);
    else document.documentElement.removeAttribute('data-theme');
  }
  function readTheme(){try{const value=localStorage.getItem('theme');return value==='light'||value==='dark'?value:'system';}catch{return'system';}}
  function applyPrefs(){
    $$('[data-pref]').forEach(input=>{input.checked=Boolean(prefs[input.dataset.pref]);});
    const quiet=$('[data-pref-value="quietHours"]');if(quiet)quiet.value=prefs.quietHours||defaultPrefs.quietHours;
    const pushOn=Boolean(prefs.push);
    $$('[data-master="push"]').forEach(input=>{input.disabled=!pushOn;input.closest('.toggle-row').classList.toggle('is-disabled',!pushOn);});
    if(quiet)quiet.disabled=!prefs.quietEnabled;
  }

  $('#tabs')?.addEventListener('click',event=>{const button=event.target.closest('.tab');if(!button)return;settingsActive=button.dataset.filter==='settings';if(settingsActive){selectionMode=false;selectedIds.clear();}else filter=button.dataset.filter;$$('.tab',$('#tabs')).forEach(tab=>{const active=tab===button;tab.classList.toggle('active',active);tab.setAttribute('aria-pressed',String(active));});render();});
  $('#restoreBtn')?.addEventListener('click',()=>{items=clone(SAMPLE);selectedIds.clear();selectionMode=false;saveItems();render();});
  selectAllInput?.addEventListener('change',()=>{const visible=items.filter(item=>filter==='all'||item.cat===filter);visible.forEach(item=>{if(selectAllInput.checked)selectedIds.add(String(item.id));else selectedIds.delete(String(item.id));});render();});
  deleteSelectedBtn?.addEventListener('click',()=>{if(!selectedIds.size)return;items=items.filter(item=>!selectedIds.has(String(item.id)));saveItems();exitSelectionMode();showToast(t('toastClear'));});
  $('#exitSelectionBtn')?.addEventListener('click',exitSelectionMode);
  list?.addEventListener('pointerdown',event=>{const card=event.target.closest('.notif');if(!card||event.target.closest('input,label'))return;clearTimeout(longPressTimer);longPressTriggered=false;longPressTimer=setTimeout(()=>{longPressTriggered=true;enterSelectionMode(card.dataset.id);},550);});
  ['pointerup','pointercancel','pointerleave'].forEach(type=>list?.addEventListener(type,()=>clearTimeout(longPressTimer)));
  list?.addEventListener('contextmenu',event=>{if(event.target.closest('.notif'))event.preventDefault();});
  $$('[data-pref]').forEach(input=>input.addEventListener('change',()=>{prefs[input.dataset.pref]=input.checked;savePrefs();applyPrefs();}));
  $('[data-pref-value="quietHours"]')?.addEventListener('change',event=>{prefs.quietHours=event.target.value;savePrefs();});
    window.addEventListener('storage',event=>{
     if(event.key==='theme')applyTheme();
     if(event.key===STORAGE.language){
       try{lang=JSON.parse(event.newValue)==='bn'?'bn':'en';}catch{lang='en';}
       applyLanguage();
     }
   });

  applyTheme();applyPrefs();applyLanguage();render();
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
