(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const list=$('list'),tabs=$('tabs'),search=$('q'),sheet=$('sheet'),shade=$('shade'),toastEl=$('toast'),statusNote=$('ordersStatus');
  if(!list)return;
  let skeletonFailsafe=setTimeout(revealPage,1800);
  function revealPage(){
    clearTimeout(skeletonFailsafe);
    document.getElementById('shopSkeleton')?.remove();
    window.ShopUI?.showContent?.();
  }
  const firebaseConfigured=!!(window.MS_FIREBASE_CONFIG?.apiKey&&!window.MS_FIREBASE_CONFIG.apiKey.startsWith('YOUR_'));

  const steps=[['placed','Placed'],['pending','Pending'],['confirmed','Confirmed'],['shipped','Shipped'],['delivered','Delivered']];
  const labels={placed:'Order placed',pending:'Order placed',confirmed:'Confirmed',shipped:'Shipped',delivered:'Delivered',cancelled:'Cancelled'};
  const statusMap={pending:'pending',processing:'confirmed',shipped:'shipped',delivered:'delivered',cancelled:'cancelled',placed:'placed',confirmed:'confirmed'};
  const colors=[['#818cf8','#8b5cf6'],['#8b5cf6','#d946ef'],['#d946ef','#6366f1'],['#818cf8','#818cf8'],['#6366f1','#6366f1']];
  const cancellationWindowMs=30*60*1000;
  let orders=[],filter='all',query='',toastTimer=null,loadToken=0,activeUid=null,sourceUser=null;

  function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined&&text!==null)node.textContent=String(text);return node;}
  function readStore(key,fallback){try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}}
  function writeStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
  function uidOrderKey(uid){return 'msshop-orders-'+String(uid);}
  function money(value){return '৳'+Math.round(Number(value)||0).toLocaleString('en-US');}
  function dateValue(value){if(value&&typeof value.toDate==='function')return value.toDate();if(value&&typeof value.seconds==='number')return new Date(value.seconds*1000);const date=new Date(value||Date.now());return Number.isNaN(date.getTime())?new Date():date;}
  function iso(value){return dateValue(value).toISOString();}
  function when(value,short){const d=dateValue(value),months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],hour=d.getHours();return d.getDate()+' '+months[d.getMonth()]+(short?'':' '+d.getFullYear())+', '+((hour%12)||12)+':'+String(d.getMinutes()).padStart(2,'0')+' '+(hour>=12?'pm':'am');}
  function dayShort(value){const d=dateValue(value);return d.getDate()+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];}
  function addDays(value,days){return new Date(dateValue(value).getTime()+days*864e5);}
  function asNumber(value){const n=Number(value);return Number.isFinite(n)?n:0;}
  function formatOrderId(value){
    const source=String(value||'').trim();
    const matching=source.match(/^MS-([A-Z0-9]{6})$/i);
    if(matching)return'MS-'+matching[1].toUpperCase();
    let hash=2166136261;
    for(const char of source)hash=Math.imul(hash^char.charCodeAt(0),16777619)>>>0;
    return'MS-'+(hash%2176782336).toString(36).toUpperCase().padStart(6,'0');
  }
  function generateOrderId(existingIds=new Set()){
    const used=new Set(Array.from(existingIds||[],id=>String(id).toUpperCase())),chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const randomId=()=>{let suffix='';for(let i=0;i<6;i++)suffix+=chars[Math.floor(Math.random()*chars.length)];return'MS-'+suffix};
    for(let attempt=0;attempt<25;attempt++){const candidate=randomId();if(!used.has(candidate))return candidate;}
    for(let attempt=0;attempt<25;attempt++){
      const value=(Date.now()+Math.floor(Math.random()*2176782336)+attempt)%2176782336;
      const fallback='MS-'+value.toString(36).toUpperCase().padStart(6,'0');
      if(!used.has(fallback))return fallback;
    }
    throw new Error('ORDER_ID_UNAVAILABLE');
  }
  function mapOrder(raw,remote){
    const sourceId=String(raw.orderId||raw.publicId||raw.id||raw.orderID||'');
    const documentId=String(raw.documentId||raw.firestoreId||raw.id||sourceId);
    const customer=raw.customer&&typeof raw.customer==='object'?raw.customer:{};
    const items=(Array.isArray(raw.items)?raw.items:[]).map(item=>({id:String(item.id||item.productId||''),name:String(item.name||item.title||'Product'),qty:Math.max(1,asNumber(item.qty)||1),price:asNumber(item.price),img:String(item.img||item.image||(Array.isArray(item.images)?item.images[0]:'')||'')}));
    const rawStatus=String(raw.status||'Pending').toLowerCase();
    const orderStatus=statusMap[rawStatus]||'placed';
    const placedAt=iso(raw.placedAt||raw.createdAt||raw.date);
    const createdAt=raw.createdAt;
    const normalized={...raw,id:formatOrderId(sourceId),originalId:sourceId,documentId,status:orderStatus,placedAt,createdAt,
      name:String(raw.name||customer.name||''),phone:String(raw.phone||customer.phone||''),address:String(raw.address||customer.address||''),
      items,discount:asNumber(raw.discount),delivery:asNumber(raw.delivery??raw.deliveryCharge??raw.shipping),
      cod:asNumber(raw.cod??raw.codFee),platform:asNumber(raw.platform??raw.platformFee),
      times:raw.times&&typeof raw.times==='object'?{...raw.times}:{},remote:!!remote,
      savedTotal:Number.isFinite(Number(raw.total))?Number(raw.total):null};
    if(raw.cancelledAt&&!normalized.times.cancelled)normalized.times.cancelled=iso(raw.cancelledAt);
    if(raw.confirmedAt&&!normalized.times.confirmed)normalized.times.confirmed=iso(raw.confirmedAt);
    if(raw.shippedAt&&!normalized.times.shipped)normalized.times.shipped=iso(raw.shippedAt);
    if(raw.deliveredAt&&!normalized.times.delivered)normalized.times.delivered=iso(raw.deliveredAt);
    return normalized;
  }
  function subtotal(order){return order.items.reduce((sum,item)=>sum+item.qty*item.price,0);}
  function total(order){return order.savedTotal===null?subtotal(order)-order.discount+order.delivery+order.cod+order.platform:order.savedTotal;}
  function dedupeOrders(rows){
    const result=[],groups=[];
    const keysFor=order=>[order?.id,order?.originalId,order?.documentId,order?.orderId,order?.publicId].filter(value=>value!=null&&String(value).trim()).map(value=>String(value).trim().toUpperCase());
    for(const order of Array.isArray(rows)?rows:[]){
      const keys=keysFor(order),group=groups.find(item=>item.keys.some(key=>keys.includes(key)));
      if(!group){groups.push({keys,order});result.push(order);continue;}
      keys.forEach(key=>{if(!group.keys.includes(key))group.keys.push(key)});
      if(order.remote||!group.order.remote)Object.assign(group.order,order);
    }
    return result;
  }
  function quantity(order){return order.items.reduce((sum,item)=>sum+item.qty,0);}
  function group(order){return order.status==='delivered'?'delivered':order.status==='cancelled'?'cancelled':'active';}
  function stepIndex(value){const index=steps.findIndex(step=>step[0]===value);return index<0?0:index;}
  function notify(message){if(!toastEl)return;toastEl.textContent=message;toastEl.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('on'),2200);}
  function itemThumb(item){const node=element('div','th');if(item.img){node.style.backgroundImage='url("'+item.img.replace(/["\\]/g,'')+'")';return node;}let hash=0;for(const char of item.name)hash=(hash*31+char.charCodeAt(0))>>>0;const color=colors[hash%colors.length];node.style.background='linear-gradient(135deg,'+color[0]+','+color[1]+')';node.textContent=item.name.trim().charAt(0).toUpperCase()||'•';return node;}

  async function currentUser(){
    try{if(typeof window.ShopData?.currentUser==='function')return await Promise.race([window.ShopData.currentUser(),new Promise(resolve=>setTimeout(()=>resolve(null),3500))])}catch{}
    try{return window.firebase?.auth?.().currentUser||null}catch{return null}
  }
  function firebaseReady(){
    try{return Boolean(window.firebase?.apps?.length&&(firebaseConfigured||window.ShopData?.firebaseEnabled?.()))}catch{return false}
  }
  async function waitForShopData(timeout=4000){
    const until=Date.now()+timeout;
    while(!window.ShopData&&Date.now()<until)await new Promise(resolve=>setTimeout(resolve,50));
    return window.ShopData||null;
  }
  async function loadOrders(user){const token=++loadToken;sourceUser=user&&!user.isAnonymous?user:null;activeUid=sourceUser?.uid||null;orders=[];if(statusNote){statusNote.hidden=true;statusNote.textContent='';}
    const cloudReady=firebaseReady();
    if(cloudReady&&!sourceUser){render();return;}
    const cached=sourceUser?readStore(uidOrderKey(sourceUser.uid),[]):(!cloudReady?readStore('msshop-orders',[]):[]);
    const cachedRows=Array.isArray(cached)?cached.map(row=>mapOrder(row,false)):[];
    if(cloudReady&&sourceUser){
      try{
        const snapshot=await firebase.firestore().collection('orders').where('userId','==',sourceUser.uid).get();
        if(token!==loadToken)return;
        const combined=dedupeOrders([...cachedRows,...snapshot.docs.map(doc=>mapOrder({...doc.data(),id:doc.data().orderId||doc.id,documentId:doc.id},true))]);
        orders=combined.sort((a,b)=>dateValue(b.placedAt)-dateValue(a.placedAt));
        writeStore(uidOrderKey(sourceUser.uid),orders.map(({remote,...row})=>row));
      }catch(error){
        if(token!==loadToken)return;
        orders=cachedRows.sort((a,b)=>dateValue(b.placedAt)-dateValue(a.placedAt));
        if(statusNote){statusNote.textContent=orders.length?'Showing saved orders while the order service is unavailable.':'Orders could not be loaded. Please try again later.';statusNote.hidden=false;}
        console.error('Could not load the signed-in user’s orders:',error);
      }
    }else{
      orders=cachedRows.sort((a,b)=>dateValue(b.placedAt)-dateValue(a.placedAt));
    }
    if(token===loadToken)render();
  }

  function render(){
    orders=dedupeOrders(orders);
    const counts={all:orders.length,active:0,delivered:0,cancelled:0};orders.forEach(order=>counts[group(order)]++);
    tabs.replaceChildren();
    [['all','All'],['active','Active'],['delivered','Delivered'],['cancelled','Cancelled']].forEach(([key,title])=>{const button=element('button','tab'+(filter===key?' on':''));button.type='button';button.setAttribute('aria-pressed',String(filter===key));button.append(document.createTextNode(title));button.appendChild(element('b','',counts[key]));button.addEventListener('click',()=>{filter=key;render();});tabs.appendChild(button);});
    const needle=query.trim().toLowerCase();const visible=orders.filter(order=>{if(filter!=='all'&&group(order)!==filter)return false;if(!needle)return true;return [order.id,order.originalId,order.documentId].some(value=>String(value||'').toLowerCase().includes(needle))||order.items.some(item=>item.name.toLowerCase().includes(needle));});
    list.replaceChildren();
    if(!visible.length){const empty=element('div','empty');empty.appendChild(element('strong','',orders.length?'No orders found':'No orders yet'));empty.appendChild(element('span','',orders.length?'Try a different filter or search.':'When you place an order, it will show up here.'));const link=element('a','b p','Start shopping');link.href='index.html#products';empty.appendChild(document.createElement('br'));empty.appendChild(link);list.appendChild(empty);return;}
    visible.forEach((order,index)=>list.appendChild(createCard(order,index)));
  }

  function createCard(order,index){
    const card=element('article','order');card.style.animationDelay=(index*.06)+'s';card.dataset.status=order.status;
    const idx=stepIndex(order.status),progress=order.status==='cancelled'?100:Math.round((idx+1)/steps.length*100);card.style.setProperty('--p',progress);
    const top=element('div','o-top'),identity=element('div','idb');identity.appendChild(element('div','o-id','#'+order.id));identity.appendChild(element('div','o-date',when(order.placedAt)));top.append(identity,element('span','pill '+order.status,labels[order.status]));card.appendChild(top);
    const itemRow=element('div','o-items'),ring=element('div','ring'),ringText=element('span','',order.status==='cancelled'?'×':(idx+1)+'/'+steps.length);ring.appendChild(ringText);itemRow.appendChild(ring);
    const stack=element('div','stack');order.items.slice(0,3).forEach(item=>stack.appendChild(itemThumb(item)));if(order.items.length>3)stack.appendChild(element('div','th more','+'+(order.items.length-3)));itemRow.appendChild(stack);
    const first=order.items[0]?.name||'Order items';const names=element('div','o-names',first+(order.items.length>1?' + '+(order.items.length-1)+' more':''));names.appendChild(element('small','',quantity(order)+(quantity(order)===1?' item':' items')+' · '+String(order.payment||'Cash on delivery')));itemRow.appendChild(names);card.appendChild(itemRow);
    if(order.status==='cancelled'){card.appendChild(element('div','cancelbar','This order was cancelled'+(order.times.cancelled?' on '+dayShort(order.times.cancelled):'')+'.'));}
    else{
      const track=element('div','track'),fill=element('div','fill');track.appendChild(fill);
      steps.forEach((step,k)=>{const stop=element('div','st'+(k<=idx?' done':'')+(k===idx?' now':''));stop.appendChild(document.createElement('i'));stop.appendChild(document.createTextNode(step[1]));track.appendChild(stop);});card.appendChild(track);
      setTimeout(()=>{if(fill.isConnected)fill.style.width=(idx/(steps.length-1)*80)+'%';},60+index*60);
      if(order.status==='delivered'&&order.times.delivered)card.appendChild(element('div','eta','Delivered on '+dayShort(order.times.delivered)));
      else if(order.status!=='delivered'){const eta=element('div','eta');eta.append('Expected delivery ');eta.appendChild(element('b','',dayShort(addDays(order.placedAt,3))+' – '+dayShort(addDays(order.placedAt,5))));card.appendChild(eta);}
    }
    const footer=element('div','o-foot'),amount=element('div','tot');amount.appendChild(element('small','','Total (COD)'));amount.appendChild(element('b','',money(total(order))));footer.appendChild(amount);
    const actions=element('div','btns');
    if(isCancellableStatus(order)){
      const cancelActions=element('div','cancel-actions'),countdown=element('span','cancel-countdown');countdown._order=order;
      const cancel=element('button','b danger cancel-order','Cancel order');cancel.type='button';cancel.addEventListener('click',event=>{event.stopPropagation();if(!mayCancel(order)){notify('The cancellation window has expired.');updateCancellationTimers();return;}if(window.confirm('Cancel order #'+order.id+'?'))cancelOrder(order);});
      cancelActions.append(countdown,cancel);actions.appendChild(cancelActions);updateCancellationTimer(countdown);
    }
    const details=element('button','b p','View details');details.type='button';details.addEventListener('click',event=>{event.stopPropagation();openDetails(order);});actions.appendChild(details);footer.appendChild(actions);card.appendChild(footer);card.addEventListener('click',()=>openDetails(order));return card;
  }

  search?.addEventListener('input',()=>{query=search.value;render();});
  function section(title){const sec=element('section','sec');if(title)sec.appendChild(element('h4','',title));return sec;}
  function detailLine(label,value,cls){const row=element('div','line'+(cls?' '+cls:''));row.append(element('span','',label),element('span','',value||'—'));return row;}
  function timelineItem(title,description,done){const item=element('li',done?'done':'');item.appendChild(document.createElement('i'));item.appendChild(element('b','',title));if(description)item.appendChild(element('small','',description));return item;}
  function waLink(order){const phone=String(window.MS_SHOP_WHATSAPP||'8801811844523').replace(/\D/g,'');return 'https://wa.me/'+phone+'?text='+encodeURIComponent('Hi! I need help with my order #'+order.id+' ('+money(total(order))+').');}
  function isCancellableStatus(order){return order.status==='placed'||order.status==='pending'||order.status==='confirmed';}
  function remainingCancellationMs(order){return dateValue(order.placedAt).getTime()+cancellationWindowMs-Date.now();}
  function mayCancel(order){return isCancellableStatus(order)&&remainingCancellationMs(order)>0;}
  function updateCancellationTimer(timer){
    const order=timer._order,remaining=Math.max(0,remainingCancellationMs(order)),wrapper=timer.parentElement,button=wrapper?.querySelector('.cancel-order');
    if(remaining<=0){timer.textContent='Cancel window expired';wrapper?.classList.add('expired');if(button)button.hidden=true;return;}
    const seconds=Math.ceil(remaining/1000),minutes=Math.floor(seconds/60),remainder=seconds%60;
    timer.textContent=String(minutes).padStart(2,'0')+':'+String(remainder).padStart(2,'0');
  }
  function updateCancellationTimers(){list.querySelectorAll('.cancel-countdown').forEach(updateCancellationTimer);}
  setInterval(updateCancellationTimers,1000);

  function openDetails(order){
    sheet.replaceChildren();sheet.setAttribute('aria-hidden','false');sheet.appendChild(element('div','grab'));
    const header=element('div','sh-head'),heading=element('div');heading.appendChild(element('h2','','Order #'+order.id));heading.appendChild(element('span','pill '+order.status,labels[order.status]));header.appendChild(heading);const close=element('button','x','×');close.type='button';close.setAttribute('aria-label','Close order details');close.addEventListener('click',closeSheet);header.appendChild(close);sheet.appendChild(header);
    const status=section('Order status'),timeline=element('ul','tl');
    if(order.status==='cancelled'){timeline.append(timelineItem('Order placed',when(order.placedAt,true),true),timelineItem('Cancelled',order.times.cancelled?when(order.times.cancelled,true):'',true));}
    else{const index=stepIndex(order.status),times=order.times||{},events=[['Order placed','We have your order.',order.placedAt],['Pending','Your order is waiting for confirmation.'],['Confirmation call','We call '+(order.phone||'your phone number')+' to confirm.',times.confirmed],['Packed and shipped','Sent to '+(order.address||'your delivery address')+'.',times.shipped],['Delivered','You pay cash on delivery.',times.delivered]];events.forEach((event,k)=>{let description=event[1];if(event[2])description+=' · '+when(event[2],true);else if(k>index)description+=' · Expected '+(k===4?dayShort(addDays(order.placedAt,3))+' – '+dayShort(addDays(order.placedAt,5)):k===3?dayShort(addDays(order.placedAt,1)):'soon');timeline.appendChild(timelineItem(event[0],description,k<=index));});}
    status.appendChild(timeline);sheet.appendChild(status);
    const items=section('Items');order.items.forEach(item=>items.appendChild(detailLine(item.qty+' × '+item.name,money(item.qty*item.price),'item')));sheet.appendChild(items);
    const payment=section('Payment summary');payment.appendChild(detailLine('Products total',money(subtotal(order))));if(order.discount)payment.appendChild(detailLine('Discount','−'+money(order.discount)));payment.appendChild(detailLine('Delivery',order.delivery?money(order.delivery):'FREE'));if(order.cod)payment.appendChild(detailLine('COD charge',money(order.cod)));if(order.platform)payment.appendChild(detailLine('Platform charge',money(order.platform)));payment.appendChild(detailLine('Total to pay',money(total(order)),'grand'));payment.appendChild(element('p','o-date','Cash on delivery. You pay when the order reaches you.'));sheet.appendChild(payment);
    const delivery=section('Delivery details');delivery.append(detailLine('Name',order.name),detailLine('Phone',order.phone),detailLine('Address',order.address),detailLine('Placed',when(order.placedAt)));sheet.appendChild(delivery);
    const actions=element('div','sh-acts'),help=element('a','b wa');help.href=waLink(order);help.target='_blank';help.rel='noopener';
    const waIcon=document.createElementNS('http://www.w3.org/2000/svg','svg');waIcon.setAttribute('viewBox','0 0 24 24');waIcon.setAttribute('aria-hidden','true');
    const waPath=document.createElementNS('http://www.w3.org/2000/svg','path');waPath.setAttribute('d','M20.5 3.5a11.8 11.8 0 0 0-18.6 14.2L.5 23.5l6-1.6a11.8 11.8 0 0 0 14-18.4ZM12 21a9 9 0 0 1-4.6-1.3l-.4-.2-3.5.9.9-3.4-.2-.4A9 9 0 1 1 12 21Zm5-6.7c-.3-.2-1.7-.9-2-.9s-.5-.2-.7.2-.8.9-1 1.1-.4.2-.7.1a7.5 7.5 0 0 1-2.2-1.4 8.2 8.2 0 0 1-1.5-1.9c-.2-.3 0-.5.1-.7l.5-.5.3-.5c.1-.2 0-.4 0-.5l-.9-2c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.3 1 2.6 1.2 2.8a11 11 0 0 0 4.2 3.7c.6.3 1.1.5 1.5.6.6.2 1.2.2 1.6.1.5-.1 1.7-.7 1.9-1.4s.2-1.2.2-1.4-.2-.3-.5-.5Z');waIcon.appendChild(waPath);help.appendChild(waIcon);help.appendChild(element('span','','Need help on WhatsApp'));actions.appendChild(help);
    sheet.appendChild(actions);shade.classList.add('on');shade.setAttribute('aria-hidden','false');sheet.classList.add('on');sheet.scrollTop=0;
  }
  function closeSheet(){shade.classList.remove('on');shade.setAttribute('aria-hidden','true');sheet.classList.remove('on');sheet.setAttribute('aria-hidden','true');}
  shade.addEventListener('click',closeSheet);document.addEventListener('keydown',event=>{if(event.key==='Escape')closeSheet();});

  async function cancelOrder(order){
    if(!mayCancel(order)){notify('The cancellation window has expired.');updateCancellationTimers();return;}
    const cancelledAt=new Date().toISOString(),times={...(order.times||{}),cancelled:cancelledAt};
    try{
      if(order.remote){
        const user=await currentUser();
        if(!user||user.isAnonymous||user.uid!==activeUid)throw new Error('AUTH_REQUIRED');
        if(!mayCancel(order)){notify('The cancellation window has expired.');updateCancellationTimers();return;}
        await firebase.firestore().collection('orders').doc(order.documentId||order.id).update({status:'Cancelled',cancelledAt:Date.now()});
      }else{
        const key=activeUid?uidOrderKey(activeUid):'msshop-orders',current=readStore(key,[]);
        const updated=Array.isArray(current)?current.map(row=>String(row.documentId||row.id)===String(order.documentId||order.id)||String(row.id)===order.originalId?{...row,status:'cancelled',cancelledAt:Date.now(),times}:row):[];
        if(!writeStore(key,updated))throw new Error('LOCAL_STORAGE_UNAVAILABLE');
      }
      order.status='cancelled';order.times=times;
      orders=orders.map(item=>item.id===order.id?order:item);if(activeUid)writeStore(uidOrderKey(activeUid),orders.map(({remote,...row})=>row));render();openDetails(order);notify('Order #'+order.id+' cancelled');
    }catch(error){console.error('Could not cancel order:',error);notify(error.code==='permission-denied'?'Cancellation is not permitted for this order.':'Could not cancel the order. Please try again.');}
  }

  async function reorder(order){
    const items=order.items.filter(item=>item.id);if(!items.length){notify('These order items cannot be reordered.');return;}
    try{
      const current=readStore('cart',[]),cart=Array.isArray(current)?current:[];
      items.forEach(item=>{const existing=cart.find(row=>String(row.id)===item.id);if(existing)existing.qty=(Number(existing.qty)||1)+item.qty;else cart.push({id:item.id,name:item.name,price:item.price,qty:item.qty,img:item.img,category:'',sel:true});});
      localStorage.setItem('cart',JSON.stringify(cart));
      const shared=items.reduce((rows,item)=>{const row=rows.find(entry=>entry.id===item.id);if(row)row.qty+=item.qty;else rows.push({id:item.id,qty:item.qty});return rows;},[]);
      try{await window.ShopData?.CartService?.set?.(shared)}catch{}
      window.refreshShopBadges?.();writeStore('reorderItems',items);
      notify('Items added. Opening your cart…');setTimeout(()=>{window.location.href='cart.html';},700);
    }catch(error){console.error('Could not prepare reorder:',error);notify('Could not add these items to your cart.');}
  }

  const initialQuery=new URLSearchParams(window.location.search).get('order');
  async function start(){
    // Render a safe cache/empty state immediately; never leave the full-screen skeleton waiting on Firebase.
    const knownUser=(()=>{try{return window.firebase?.auth?.().currentUser||null}catch{return null}})();
    const cloudConfigured=firebaseConfigured||firebaseReady();
    const initialRows=knownUser&&!knownUser.isAnonymous?readStore(uidOrderKey(knownUser.uid),[]):(!cloudConfigured?readStore('msshop-orders',[]):[]);
    orders=dedupeOrders(Array.isArray(initialRows)?initialRows.map(row=>mapOrder(row,false)):[]);
    render();
    revealPage();

    await waitForShopData();
    const cloudReady=firebaseReady();
    if(cloudReady&&window.firebase?.auth){
      try{firebase.auth().onAuthStateChanged(user=>{const uid=user&&!user.isAnonymous?user.uid:null;if(uid===activeUid&&orders.length)return;loadOrders(user).catch(error=>console.error('Could not refresh orders:',error));});}catch(error){console.warn('Order auth listener unavailable:',error);}
      const user=await currentUser();
      if((user&&!user.isAnonymous?user.uid:null)!==activeUid)await loadOrders(user);
    }else{
      await loadOrders(await currentUser());
    }
    if(initialQuery){const found=orders.find(order=>order.id===initialQuery);if(found)openDetails(found);}
    revealPage();
  }
  start().catch(error=>{
    console.error('Could not initialize My Orders:',error);
    if(statusNote){statusNote.textContent='Orders could not be loaded. Please try again later.';statusNote.hidden=false;}
    try{render()}catch(renderError){console.error('Could not render My Orders:',renderError);}
    revealPage();
  });
})();
