const ADMIN_EMAIL="mdm671252mustafizur@gmail.com";
const STATUSES=["Pending","Processing","Shipped","Delivered","Cancelled"];
const COLORS={Pending:"#ffd166",Processing:"#7c6cf2",Shipped:"#14b8a6",Delivered:"#15a34a",Cancelled:"#e5484d"};
const $=id=>document.getElementById(id);
const esc=value=>String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
const money=value=>"৳"+Number(value||0).toLocaleString("en-US");
const firebaseConfig=window.MS_FIREBASE_CONFIG||{};
let live=false,auth=null,db=null,storage=null;
if(window.firebase&&firebaseConfig.apiKey&&!firebaseConfig.apiKey.startsWith("YOUR_")){
  try{
    if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
    auth=firebase.auth();db=firebase.firestore();
    try{storage=firebase.storage()}catch(error){console.warn("Firebase Storage is unavailable.")}
    live=true;
  }catch(error){console.error("Firebase initialization failed.",error)}
}
let view="dash",D={products:[],orders:[],coupons:[],users:[],settings:{},adminAttempts:[]},edit=null,couponEdit=null,q="",productImages=[],searchTimer,securityPane="",securityAttemptsLoading=false;
const now=Date.now(),day=864e5;
const DEMO={
  products:[
    {id:"p1",name:"Classic Panjabi",price:1850,stock:14,category:"Men",image:"",images:[],sku:"",sizes:["S","M","L","XL"],freeDelivery:false,freeAbove:0},
    {id:"p2",name:"Cotton Saree",price:2400,stock:3,category:"Women",image:"",images:[],sku:"",sizes:[],freeDelivery:false,freeAbove:0},
    {id:"p3",name:"Leather Wallet",price:650,stock:2,category:"Accessories",image:"",images:[],sku:"",sizes:[],freeDelivery:false,freeAbove:0}
  ],
  orders:[
    {id:"o1",customer:{name:"Rahim Uddin",phone:"01711000001"},items:[{name:"Classic Panjabi",qty:1}],total:1950,status:"Pending",createdAt:now-3e6},
    {id:"o2",customer:{name:"Nusrat Jahan",phone:"01811000002"},items:[{name:"Cotton Saree",qty:2}],total:4900,status:"Shipped",createdAt:now-day},
    {id:"o3",customer:{name:"Karim Mia",phone:"01911000003"},items:[{name:"Leather Wallet",qty:1}],total:750,status:"Delivered",createdAt:now-2*day},
    {id:"o4",customer:{name:"Sadia Akter",phone:"01611000004"},items:[{name:"Classic Panjabi",qty:2}],total:3800,status:"Delivered",createdAt:now-4*day},
    {id:"o5",customer:{name:"Hasan Ali",phone:"01511000005"},items:[{name:"Leather Wallet",qty:3}],total:2000,status:"Cancelled",createdAt:now-5*day}
  ],
  coupons:[{id:"c1",code:"WELCOME10",kind:"permanent",type:"percent",value:10,expiry:"2026-12-31",limit:100}],
  users:[{id:"u1",name:"Rahim Uddin",phone:"01711000001",email:"rahim@example.com"},{id:"u2",name:"Nusrat Jahan",phone:"01811000002",email:"nusrat@example.com"}],
  settings:{phone:"01XXXXXXXXX",email:"shop@example.com",address:"Dhaka",deliveryDhaka:60,deliveryOutside:120,defaultDelivery:120,deliveryRates:{default:120}}
};
const localRead=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}};
function toast(message){const element=$("toast");element.textContent=message;element.classList.add("on");clearTimeout(toast.timer);toast.timer=setTimeout(()=>element.classList.remove("on"),2400)}
function asRows(snapshot){return snapshot.docs.map(doc=>({id:doc.id,...doc.data()}))}
async function load(){
  const collections=["products","orders","coupons","users"];
  const storageKeys={products:"msshop-products",orders:"msshop-orders",coupons:"msshop-coupons",users:"msshop-users"};
  const readLocalRows=name=>localRead(storageKeys[name],[]);
  const applyLocalFallback=()=>{
    D.products=readLocalRows("products");
    D.orders=readLocalRows("orders");
    D.coupons=readLocalRows("coupons");
    D.users=readLocalRows("users");
    const settings=localRead("msshop-store-settings",{});
    D.settings=settings&&typeof settings==="object"&&!Array.isArray(settings)?{...DEMO.settings,...settings}:{...DEMO.settings};
    D.adminAttempts=localRead("msshop-admin-attempts",[]);
    D.reviews=localRead("msshop-reviews",[]);
    D.comments=localRead("msshop-comments",[]);
  };

  if(!live){
    D=JSON.parse(JSON.stringify(DEMO));
    D.products=localRead("msshop-products",D.products);
    D.coupons=localRead("msshop-coupons",D.coupons);
    D.orders=localRead("msshop-orders",D.orders);
    D.settings={...D.settings,...localRead("msshop-store-settings",{})};
    D.users=localRead("msshop-users",D.users);
    D.reviews=localRead("msshop-reviews",[]);
    D.comments=localRead("msshop-comments",[]);
    D.adminAttempts=localRead("msshop-admin-attempts",[]);
    return;
  }

  try{
    const results=await Promise.allSettled(collections.map(name=>db.collection(name).get()));
    results.forEach((result,index)=>{
      const name=collections[index];
      try{D[name]=result.status==="fulfilled"?asRows(result.value):readLocalRows(name)}
      catch{D[name]=readLocalRows(name)}
    });

    try{
      const snapshot=await db.collection("settings").doc("site").get();
      const settings=snapshot.exists?snapshot.data():null;
      const localSettings=localRead("msshop-store-settings",{});
      D.settings=settings&&typeof settings==="object"&&!Array.isArray(settings)?settings:
        localSettings&&typeof localSettings==="object"&&!Array.isArray(localSettings)?{...DEMO.settings,...localSettings}:{...DEMO.settings};
    }catch{
      const localSettings=localRead("msshop-store-settings",{});
      D.settings=localSettings&&typeof localSettings==="object"&&!Array.isArray(localSettings)?{...DEMO.settings,...localSettings}:{...DEMO.settings};
    }

    await loadCommentsAndReviews();
    try{
      const snapshot=await db.collection("admin_attempts").get();
      const localAttempts=localRead("msshop-admin-attempts",[]);
      D.adminAttempts=[...asRows(snapshot),...(Array.isArray(localAttempts)?localAttempts:[])].sort((a,b)=>timestamp(b.time??b.timestamp)-timestamp(a.time??a.timestamp));
    }catch{const localAttempts=localRead("msshop-admin-attempts",[]);D.adminAttempts=Array.isArray(localAttempts)?localAttempts:[]}
  }catch{
    applyLocalFallback();
  }
}
async function save(collection,id,data){
  window.ShopUI?.showDotsLoader("Saving changes…");
  try{
  if(collection==="settings"){
    if(live)await db.collection("settings").doc("site").set(data,{merge:true});
    D.settings={...(D.settings||{}),...data};
    try{localStorage.setItem("msshop-store-settings",JSON.stringify(D.settings))}catch{}
    return D.settings;
  }
  if(!Array.isArray(D[collection]))throw new Error("Invalid data collection");
  if(live){
    if(id){await db.collection(collection).doc(String(id)).set(data,{merge:true});const index=D[collection].findIndex(row=>row.id===id);if(index>=0)D[collection][index]={...D[collection][index],...data};return D[collection][index]}
    const reference=await db.collection(collection).add(data),item={id:reference.id,...data};D[collection].push(item);return item;
  }
  const rows=D[collection],index=rows.findIndex(row=>row.id===id),item={id:id||"d"+Date.now(),...data};
  if(index>=0)rows[index]={...rows[index],...data};else rows.push(item);
  const keys={products:"msshop-products",orders:"msshop-orders",coupons:"msshop-coupons",users:null};
  if(keys[collection])try{localStorage.setItem(keys[collection],JSON.stringify(rows))}catch{}
    return item;
  }finally{window.ShopUI?.hideDotsLoader()}
 }
 async function remove(collection,id){
  if(live)await db.collection(collection).doc(String(id)).delete();
  D[collection]=D[collection].filter(item=>item.id!==id);
  const keys={products:"msshop-products",orders:"msshop-orders",coupons:"msshop-coupons"};
  if(!live&&keys[collection])try{localStorage.setItem(keys[collection],JSON.stringify(D[collection]))}catch{}
}
function field(key,label,value="",type="text",extra=""){
  return `<div><label for="f-${key}">${label}</label><input id="f-${key}" type="${type}" value="${esc(value)}" ${extra}></div>`;
}
function selectField(key,label,options,value){
  return `<div><label for="f-${key}">${label}</label><select id="f-${key}">${options.map(option=>`<option value="${esc(option.value)}"${option.value===value?" selected":""}>${esc(option.label)}</option>`).join("")}</select></div>`;
}
function timestamp(value){if(value&&typeof value.toMillis==="function")return value.toMillis();const numeric=Number(value);return Number.isFinite(numeric)?numeric:0}
function ordTable(rows,canEdit){
  if(!rows.length)return `<p class="who">No orders yet.</p>`;
  return `<div class="tw"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Date</th><th>Status</th>${canEdit?"<th></th>":""}</tr></thead><tbody>${rows.map(order=>{
    const color=COLORS[order.status]||"var(--v)",date=timestamp(order.createdAt)?new Date(timestamp(order.createdAt)).toLocaleDateString("en-GB"):"-";
    const customer=order.customer||{};
    return `<tr class="row"><td>#${esc(String(order.id).slice(-5))}</td><td>${esc(customer.name)}<br><span class="who">${esc(customer.phone)}</span></td><td>${(order.items||[]).map(item=>`${esc(item.name)} ×${esc(item.qty)}`).join(", ")}</td><td>${money(order.total)}</td><td>${date}</td><td>${canEdit?`<select data-o="${esc(order.id)}" aria-label="Order status">${STATUSES.map(status=>`<option value="${status}"${order.status===status?" selected":""}>${status}</option>`).join("")}</select>`:`<span class="tag" style="--c:${color}">${esc(order.status)}</span>`}</td>${canEdit?`<td><button class="btn s d" data-x="${esc(order.id)}" data-col="orders">Delete</button></td>`:""}</tr>`;
  }).join("")}</tbody></table></div>`;
}
const V={
  dash(){
    const valid=D.orders.filter(order=>order.status!=="Cancelled"),revenue=valid.reduce((sum,order)=>sum+(Number(order.total)||0),0),sales=new Map();
    for(const order of valid){const time=timestamp(order.createdAt);if(!time)continue;const key=new Date(time).toDateString();sales.set(key,(sales.get(key)||0)+(Number(order.total)||0))}
    const days=Array.from({length:7},(_,index)=>{const date=new Date(Date.now()-(6-index)*day),key=date.toDateString();return{label:date.toLocaleDateString("en-US",{weekday:"short"}),value:sales.get(key)||0}}),maximum=Math.max(...days.map(item=>item.value),1),low=D.products.filter(product=>Number(product.stock)<=5);
    const stats=[["Revenue",money(revenue)],["Orders",D.orders.length],["Pending",D.orders.filter(order=>order.status==="Pending").length],["Customers",D.users.length]];
    return `<div class="stats">${stats.map((item,index)=>`<div class="glass stat stat-${index+1}"><small>${item[0]}</small><strong>${esc(item[1])}</strong></div>`).join("")}</div>
      <div class="two"><div class="glass pn"><h2>Sales, last 7 days</h2><div class="chart">${days.map(item=>`<div><span>${item.value?money(item.value):""}</span><i data-height="${Math.max(item.value/maximum*100,3)}"></i><span>${item.label}</span></div>`).join("")}</div></div>
      <div class="glass pn"><h2>Low stock</h2>${low.length?low.map(product=>`<p>${esc(product.name)} <span class="tag low-tag">${esc(product.stock)} left</span></p>`).join(""):`<p class="who">All products have enough stock.</p>`}</div></div>
      <div class="glass pn"><h2>Recent orders</h2>${ordTable(D.orders.slice().sort((a,b)=>timestamp(b.createdAt)-timestamp(a.createdAt)).slice(0,5),false)}</div>
      <div class="glass pn"><h2>Attempt Record</h2>${D.adminAttempts?.length?`<div class="tw"><table><thead><tr><th>Time</th><th>Result</th></tr></thead><tbody>${D.adminAttempts.slice().sort((a,b)=>timestamp(b.time)-timestamp(a.time)).map(item=>`<tr class="row"><td>${timestamp(item.time)?new Date(timestamp(item.time)).toLocaleString("en-GB"):"Pending"}</td><td>${esc(item.result||"DENIED")}</td></tr>`).join("")}</tbody></table></div>`:`<p class="who">No attempts recorded.</p>`}</div>`;
  },
  orders(){
    const needle=q.trim().toLowerCase(),rows=D.orders.filter(order=>`${order.customer?.name||""} ${order.customer?.phone||""} ${order.status||""} ${order.id||""}`.toLowerCase().includes(needle)).sort((a,b)=>timestamp(b.createdAt)-timestamp(a.createdAt));
    return `<div class="glass pn"><input id="q" placeholder="Search by name, phone, status" value="${esc(q)}" aria-label="Search orders">${ordTable(rows,true)}</div>`;
  },
  products(){
    const product=edit&&D.products.find(item=>item.id===edit)||{};
    productImages=(Array.isArray(product.images)&&product.images.length?product.images:(product.image?[product.image]:[])).slice(0,7);
    const sizes=Array.isArray(product.sizes)?product.sizes.join(", "):"";
    const previousPrice=product.previousPrice??product.compareAtPrice??product.oldPrice??product.originalPrice??"";
    return `<div class="glass pn"><h2>${product.id?"Edit product":"Add product"}</h2><div class="fg">
      ${field("name","Name",product.name)}${field("price","Price (BDT ৳)",product.price,"number","min=0 step=0.01")}${field("previousPrice","Old price (BDT ৳)",previousPrice,"number","min=0 step=0.01")}${field("stock","Stock",product.stock,"number","min=0 step=1")}${field("category","Category",product.category)}
      <div class="wide"><label for="urls">Image URLs <span class="who">(up to 7 pictures; the first one is the main picture)</span></label><textarea id="urls" rows="4" placeholder="Paste one image URL per line"></textarea><div class="who field-note">One image URL per line. Every link becomes a picture.</div><div class="acts field-actions"><button type="button" class="btn s" id="addurl">Add these links</button></div>
      <label for="up" class="upload-label">Choose image</label><input id="up" type="file" accept="image/*"><div class="who field-note">Choose one picture at a time. It uploads right away and shows below. Images are resized for storage.</div><div id="gal" class="gal spaced">${renderGallery()}</div><div class="who field-note" id="upst" aria-live="polite"></div></div>
                  ${field("sku","SKU",product.sku)}${field("sizes","Sizes (comma separated: S, M, L, XL or 28, 30, 32)",sizes)}${field("sold","Sold count",product.sold,"number","min=0 step=1")}
      <div class="wide acts"><button class="btn s" type="button" data-size="S, M, L, XL, XXL">Clothes sizes</button><button class="btn s" type="button" data-size="28, 30, 32, 34, 36, 38, 40">Pant sizes</button><button class="btn s" type="button" data-size="">Clear sizes</button></div>
      ${selectField("fd","Free delivery for this product",[{value:"No",label:"No"},{value:"Yes",label:"Yes"}],product.freeDelivery?"Yes":"No")}
      ${field("fab","Free delivery if this product total is (৳) or more. 0 = off",product.freeAbove,"number","min=0 step=0.01")}${field("freeQty","Free delivery from this many items (0 = off)",product.freeQty,"number","min=0 step=1")}
      ${field("offerText","Delivery offer text ({n} = item quantity)",product.offerText||"Buy {n} items, get free delivery")}
      ${selectField("scroll","Scroll offer text",[{value:"Yes",label:"Yes"},{value:"No",label:"No"}],product.scroll===false?"No":"Yes")}${selectField("speed","Offer scroll speed",[{value:"Slow",label:"Slow"},{value:"Normal",label:"Normal"},{value:"Fast",label:"Fast"}],product.speed||"Normal")}</div>
      <div class="spaced"><label for="f-description">Description</label><textarea id="f-description" rows="3">${esc(product.description)}</textarea></div>
      <div class="acts field-actions-top"><button class="btn" id="save">${product.id?"Update":"Add product"}</button>${product.id?`<button class="btn s" id="cancel">Cancel</button>`:""}</div></div>
      <div class="glass pn tw"><table><thead><tr><th></th><th>Name</th><th>Price</th><th>Stock</th><th>Category</th><th></th></tr></thead><tbody>${D.products.map(item=>`<tr class="row"><td>${item.image?`<img class="thumb" src="${esc(item.image)}" alt="">`:`<i class="thumb"></i>`}</td><td>${esc(item.name)}${item.freeDelivery?` <span class="tag">Free delivery</span>`:""}${item.freeAbove?` <span class="tag">Free above ${money(item.freeAbove)}</span>`:""}${(item.sizes||[]).length?`<br><span class="who">Sizes: ${esc(item.sizes.join(", "))}</span>`:""}</td><td>${money(item.price)}${Number(item.previousPrice??item.compareAtPrice??item.oldPrice??item.originalPrice)>Number(item.price)?`<br><span class="who">Was ${money(item.previousPrice??item.compareAtPrice??item.oldPrice??item.originalPrice)}</span>`:""}</td><td>${esc(item.stock)}</td><td>${esc(item.category)}</td><td class="acts"><button class="btn s" data-e="${esc(item.id)}">Edit</button><button class="btn s d" data-x="${esc(item.id)}" data-col="products">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
  },
    coupons(){
          const coupon=couponEdit||{},editing=Boolean(couponEdit);
          return `<div class="glass pn"><h2>${editing?"Edit coupon":"Add coupon"}</h2><div class="fg"><div class="wide coupon-code-field"><label for="f-code">Coupon code</label><div class="coupon-code-control"><input id="f-code" type="text" value="${esc(coupon.code||"")}" autocomplete="off" autocapitalize="characters" spellcheck="false"><select id="f-codeMode" aria-label="Coupon code mode"><option value="custom">Custom</option><option value="serial">Auto Serial</option><option value="random">Random</option></select><button class="btn s" id="generate-code" type="button" aria-label="Generate code" title="Generate or refresh code">↻</button></div><small class="who">Custom codes are uppercased. Leave blank to create the next serial automatically.</small></div><div><label for="f-kind">Coupon kind</label><select id="f-kind"><option value="permanent"${coupon.kind!=="once"?" selected":""}>Permanent (reusable)</option><option value="once"${coupon.kind==="once"?" selected":""}>One-time (single use)</option></select></div><div><label for="f-type">Type</label><select id="f-type"><option value="percent"${coupon.type!=="fixed"?" selected":""}>Percent %</option><option value="fixed"${coupon.type==="fixed"?" selected":""}>Fixed ৳</option></select></div>${field("value","Value",coupon.value??coupon.discountPercent??"","number","min=0 step=0.01")}${field("minSpend","Minimum order amount (৳)",coupon.minSpend??coupon.minOrder??0,"number","min=0 step=0.01")}${field("expiry","Expiry date (optional)",coupon.expiry||"","date")}${field("limit","Total usage limit (0 = unlimited)",coupon.limit??0,"number","min=0 step=1")}<div><label for="f-active">Status</label><select id="f-active"><option value="Yes"${coupon.active===false||coupon.enabled===false?"":" selected"}>Active</option><option value="No"${coupon.active===false||coupon.enabled===false?" selected":""}>Disabled</option></select></div>${field("giftCustomer","Gift to Customer (Optional) — Customer ID / UID / Email",coupon.targetCustomerId||"")}</div><div class="acts field-actions-top"><button class="btn" id="save">${editing?"Update coupon":"Add coupon"}</button>${editing?'<button class="btn s" id="cancel-coupon" type="button">Cancel</button>':""}</div></div>
      <div class="glass pn tw"><table><thead><tr><th>Code</th><th>Kind</th><th>Discount</th><th>Gift / audience</th><th>Minimum</th><th>Expiry</th><th>Status</th><th>Limit</th><th></th></tr></thead><tbody>${D.coupons.map(item=>`<tr class="row"><td><b>${esc(item.code)}</b></td><td><span class="tag">${item.kind==="once"?"One-time":"Permanent"}</span></td><td>${item.type==="percent"?esc(item.value??item.discountPercent)+"%":money(item.value)}</td><td>${item.isGift||item.targetCustomerId?`<span class="tag gift-tag">Gift: ${esc(item.targetCustomerId||"Customer")}</span>`:'<span class="who">Public</span>'}</td><td>${money(item.minSpend??item.minOrder??0)}</td><td>${esc(item.expiry)||"No expiry"}</td><td>${item.active===false||item.enabled===false?"Disabled":"Active"}</td><td>${item.kind==="once"?"1 use per customer":(item.limit?esc(item.limit):"Unlimited")}</td><td><button class="btn s" data-coupon-edit="${esc(item.id)}">Edit</button> <button class="btn s d" data-x="${esc(item.id)}" data-col="coupons">Delete</button></td></tr>`).join("")}</tbody></table></div>`;
  },
  users(){
    return `<div class="glass pn tw"><table><thead><tr><th>Name</th><th>Phone</th><th>Email</th></tr></thead><tbody>${D.users.map(user=>`<tr class="row"><td>${esc(user.name)}</td><td>${esc(user.phone)}</td><td>${esc(user.email)}</td></tr>`).join("")}</tbody></table>${D.users.length?"":"<p class=\"who\">No customer profiles found.</p>"}</div>`;
  },
  delivery(){
    const settings=D.settings||{},delivery=settings.delivery||{},fees=settings.fees||{},cod=fees.cod||{},platform=fees.platform||{},service=window.ShopData?.LocationService;
    const divisions=service?.divisions||[],homeDivision=divisions.includes(delivery.hd)?delivery.hd:(divisions.includes("Dhaka")?"Dhaka":divisions[0]||""),districts=service?.getDistricts(homeDivision)||[],homeDistrict=districts.includes(delivery.hz)?delivery.hz:(districts[0]||"");
    const optionRows=values=>values.map(value=>({value,label:value}));
    return `<div class="glass pn"><h2>Delivery charge</h2><p class="who">Pick where your shop is, then set a charge for each distance.</p><div class="fg">${selectField("hd","Shop division",optionRows(divisions),homeDivision)}${selectField("hz","Shop district",optionRows(districts),homeDistrict)}</div><div class="fg spaced">${field("a",`Inside ${esc(homeDistrict)} (৳)`,delivery.a??settings.deliveryDhaka??60,"number","min=0 step=0.01")}${field("b",`Rest of ${esc(homeDivision)} division (৳)`,delivery.b??settings.deliveryOutside??120,"number","min=0 step=0.01")}${field("c",`Outside ${esc(homeDivision)} division (৳)`,delivery.c??settings.defaultDelivery??120,"number","min=0 step=0.01")}</div><p class="who spaced">Free delivery for a single product is set in the Products page, using “Free delivery for this product”.</p><div class="fg spaced">${selectField("codOn","Cash on delivery charge",[{value:"Yes",label:"On"},{value:"No",label:"Off"}],cod.on===true?"Yes":"No")}${field("codAmount","Cash on delivery amount (৳)",cod.amount??0,"number","min=0 step=0.01")}${selectField("platformOn","Platform charge",[{value:"Yes",label:"On"},{value:"No",label:"Off"}],platform.on===true?"Yes":"No")}${field("platformAmount","Platform amount (৳)",platform.amount??0,"number","min=0 step=0.01")}</div><div class="acts field-actions-top"><button class="btn" id="save">Save delivery charges</button></div></div>`;
  },
  thana(){
    const rates=readRates(D.settings?.deliveryRates),special=Object.entries(rates).filter(([key])=>key.split("|").length===3);
    return `<div class="glass pn"><h2>Thana / Upazila charge</h2><p class="who">Create an exact location-specific rate. It overrides district, division, and default rates for that location.</p><div class="fg" id="rateLocation"><div><label for="rateDivision">Division</label><select name="division" id="rateDivision"><option value="">Select division</option></select></div><div><label for="rateDistrict">District</label><select name="district" id="rateDistrict"><option value="">Select district</option></select></div><div><label for="rateUpazila">Thana / Upazila</label><select name="upazila" id="rateUpazila"><option value="">Select thana / upazila</option></select></div>${field("rateCharge","Delivery charge (৳)","","number","min=0 step=0.01")}</div><div class="acts field-actions-top"><button class="btn" id="saveRate">Save thana charge</button></div></div><div class="glass pn"><h2>Specific thana rates</h2>${special.length?`<div class="rate-list">${special.map(([key,value])=>`<div class="rate-row"><span class="rate-key">${esc(key)} <b>${money(typeof value==="object"?value.charge:value)}</b></span><button class="btn s d" data-rate-remove="${esc(key)}">Remove</button></div>`).join("")}</div>`:`<p class="who">No thana-specific rates configured.</p>`}</div>`;
  },
    contact(){
    const settings=D.settings||{};
    return `<div class="glass pn"><h2>Contact information</h2><div class="fg">${field("phone","Phone number",settings.phone)}${field("whatsapp","WhatsApp number",settings.whatsapp)}${field("email","Email",settings.email,"email")}${field("address","Address",settings.address)}${field("facebook","Facebook link",settings.facebook,"url")}${field("youtube","YouTube link",settings.youtube,"url")}${field("tiktok","TikTok link",settings.tiktok,"url")}${field("instagram","Instagram link",settings.instagram,"url")}${field("telegram","Telegram link",settings.telegram,"url")}</div><div class="acts field-actions-top"><button class="btn" id="save">Save contact information</button></div></div>`;
  },
  security(){return "";}
 };
      V.security=function(){
    const neural=D.settings?.neuralLock||{},attempts=(D.adminAttempts||[]).slice().sort((a,b)=>timestamp(b.time??b.timestamp)-timestamp(a.time??a.timestamp));
    const count=attempts.filter(item=>String(item.status||item.result||"DENIED")!=="UNLOCKED").length;
    const back='<button class="security-back" type="button" data-security-back>‹ <span>Security</span></button>';
    const iconPin='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h.01M15 7h.01M9 11h.01M15 11h.01M12 15h.01"/></svg>';
    let panel="";
    if(securityPane==="pin")panel=`${back}<section class="security-card"><h3>Change Neural Lock PIN</h3><p class="security-help">Only a SHA-256 PIN hash is stored. Choose a new 4-digit PIN.</p><div class="security-form">${field("securityPin","New 4-digit PIN","","password",'inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="new-password"')}${field("securityPinConfirm","Confirm new PIN","","password",'inputmode="numeric" maxlength="4" pattern="[0-9]{4}" autocomplete="new-password"')}</div><div class="security-actions"><button class="btn" id="saveSecurity">Save PIN</button></div></section>`;
    else if(securityPane==="lockout")panel=`${back}<section class="security-card"><h3>Lockout Settings</h3><p class="security-help">The Neural Lock allows 2 incorrect PIN attempts, then locks for 25 seconds.</p></section>`;
    else if(securityPane==="attempts")panel=`${back}<section class="security-card"><div class="security-card-heading"><div><h3>Attempt Record</h3><p class="security-help">${count} failed PIN attempts recorded.</p></div><button class="security-action" type="button" data-security-refresh>Refresh</button></div><div class="security-actions"><button class="btn s d" type="button" data-clear-attempts>Clear attempt logs</button></div>${securityAttemptsLoading?'<p class="who">Loading records…</p>':attempts.length?`<div class="tw security-table"><table><thead><tr><th>Time</th><th>PIN entered</th><th>Result</th></tr></thead><tbody>${attempts.map(item=>{const time=item.time??item.timestamp;return `<tr><td>${timestamp(time)?new Date(timestamp(time)).toLocaleString("en-GB"):"Pending"}</td><td>${item.pin?esc(item.pin):"—"}</td><td><span class="security-result">${esc(item.status||item.result||"DENIED")}</span></td></tr>`}).join("")}</tbody></table></div>`:'<p class="who">No attempts recorded.</p>'}</section>`;
    else if(securityPane==="status")panel=`${back}<section class="security-card"><h3>Security Status</h3><p class="security-help">Admin authentication: signed in.</p><p class="security-help">Neural Lock PIN: ${neural.pinHash||neural.neuralPinHash?"configured":"not configured"}.</p><p class="security-help">Secure browser context: ${window.isSecureContext?"available":"unavailable"}.</p></section>`;
    else if(securityPane==="backup")panel=`${back}<section class="security-card"><h3>Backup</h3><p class="security-help">Export store data and security records. PIN hashes and entered PIN values are excluded.</p><div class="security-actions"><button class="btn" id="exportSecurityBackup">Export data</button></div></section>`;
    else panel=`<section class="security-card security-options"><div class="security-row"><span class="security-icon">${iconPin}</span><span class="security-row-copy"><b>Neural Lock PIN</b><small>Change the admin PIN</small></span><button type="button" class="security-action" data-security-open="pin">Change ›</button></div><div class="security-row"><span class="security-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><span class="security-row-copy"><b>Lockout Settings</b><small>2 wrong PIN attempts · 25 seconds</small></span><button type="button" class="security-action" data-security-open="lockout">Edit ›</button></div><div class="security-row"><span class="security-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3h8l4 4v14H4V3h4Z"/><path d="M8 3v5h8V3M8 13h8M8 17h5"/></svg></span><span class="security-row-copy"><b>Attempt Record</b><small>${count} failed PIN attempts</small></span><button type="button" class="security-action" data-security-open="attempts">View ›</button></div><div class="security-row"><span class="security-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg></span><span class="security-row-copy"><b>Security Status</b><small>Review authentication and browser status</small></span><button type="button" class="security-action" data-security-open="status">View ›</button></div><div class="security-row"><span class="security-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg></span><span class="security-row-copy"><b>Backup</b><small>Export store backup and audit records</small></span><button type="button" class="security-action" data-security-open="backup">Export ›</button></div></section>`;
    return `<div class="security-page"><section class="security-banner"><span class="security-banner-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg></span><div><h2>Security</h2><p>Admin Dashboard · MS Shop</p></div></section>${panel}</div>`;
  };
let commentsTab="reviews",commentsFilter="All",visibleComments=[],visitorPeriod="7 days";
 const visitorWindows={"Today":()=>{const date=new Date();date.setHours(0,0,0,0);return date.getTime()},"7 days":()=>visitorWindows.Today()-6*day,"30 days":()=>visitorWindows.Today()-29*day};
  async function loadCommentsAndReviews(){
   const reviews=[],comments=[];
   if(!live){
     D.reviews=localRead("msshop-reviews",[]);
     D.comments=localRead("msshop-comments",[]);
     return;
   }
   await Promise.all((Array.isArray(D.products)?D.products:[]).map(async product=>{
     for(const [collection,target] of [["reviews",reviews],["comments",comments]]){
       try{
         const snapshot=await db.collection("products").doc(String(product.id)).collection(collection).get();
         snapshot.docs.forEach(doc=>target.push({id:doc.id,pid:String(product.id),pname:product.name,...doc.data()}));
       }catch{}
     }
   }));
   D.reviews=reviews.length?reviews:localRead("msshop-reviews",[]);
   D.comments=comments.length?comments:localRead("msshop-comments",[]);
 }
 function commentTime(value){return timestamp(value)}
 function commentDate(value){const time=commentTime(value);return time?new Date(time).toLocaleString("en-GB"):"Date unavailable"}
 V.comments=function(){
   const isReview=commentsTab==="reviews",rows=isReview?(D.reviews||[]):(D.comments||[]);
   const filtered=rows.filter(item=>commentsFilter==="Not replied"?!item.reply&&!item.hidden:commentsFilter==="Hidden"?Boolean(item.hidden):true).slice().sort((a,b)=>commentTime(b.createdAt)-commentTime(a.createdAt));
   visibleComments=filtered;
   const reviewCount=(D.reviews||[]).length,commentCount=(D.comments||[]).length;
   return `<div class="glass pn"><div class="acts" style="margin-bottom:12px"><button class="btn ${isReview?"":"s"}" data-comment-tab="reviews">Reviews (${reviewCount})</button><button class="btn ${isReview?"s":""}" data-comment-tab="comments">Questions &amp; comments (${commentCount})</button></div><div style="max-width:240px"><label for="commentFilter">Show</label><select id="commentFilter"><option${commentsFilter==="All"?" selected":""}>All</option><option${commentsFilter==="Not replied"?" selected":""}>Not replied</option><option${commentsFilter==="Hidden"?" selected":""}>Hidden</option></select></div></div>
   ${filtered.length?filtered.map((item,index)=>`<article class="glass pn" style="${item.hidden?"opacity:.65":""}"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><b>${esc(item.name||"Customer")}</b> ${isReview?`<span style="color:#f59e0b">${"★".repeat(Math.max(0,Math.min(5,Math.round(Number(item.rating)||0))))}${"☆".repeat(5-Math.max(0,Math.min(5,Math.round(Number(item.rating)||0))))}</span>`:""}<br><span class="who">On ${esc(item.pname||item.pid||"product")}</span></div><span class="who">${commentDate(item.createdAt)}</span></div><p style="margin:10px 0;white-space:pre-line;overflow-wrap:anywhere">${esc(item.text)||'<span class="who">(no written review)</span>'}</p>      <div class="acts" style="margin-bottom:8px">${item.loved?'<span class="tag" style="--c:var(--p)">♥ Loved</span>':''}${item.hidden?'<span class="tag" style="--c:var(--err)">Hidden from website</span>':''}<span class="tag" style="--c:${item.reply?'var(--t)':'var(--y)'}">${item.reply?"Replied":"Not replied"}</span></div>${item.reply?`<p class="who" style="margin:0 0 8px;white-space:pre-line">Saved reply: ${esc(item.reply)}</p>`:""}<textarea data-reply-input="${index}" rows="2" maxlength="1000" placeholder="Write a reply (shown on the product page as Shop reply)"></textarea><div class="acts field-actions-top"><button class="btn s" data-comment-action="reply" data-index="${index}">${item.reply?"Update reply":"Reply"}</button><button class="btn s" data-comment-action="love" data-index="${index}">${item.loved?"Remove love":"Love"}</button><button class="btn s" data-comment-action="hide" data-index="${index}">${item.hidden?"Show":"Hide"}</button><button class="btn s d" data-comment-action="delete" data-index="${index}">Delete</button></div></article>`).join(""):'<div class="glass pn"><p class="who" style="margin:0">Nothing here yet.</p></div>'}`;
 };
 async function updateCommentAction(action,item,isReview){
   const collection=isReview?"reviews":"comments",rows=isReview?D.reviews:D.comments;
   if(action==="delete"){
     if(!confirm("Delete this permanently?"))return;
     if(live)await db.collection("products").doc(item.pid).collection(collection).doc(item.id).delete();
     const index=rows.indexOf(item);if(index>=0)rows.splice(index,1);toast("Deleted");render();return;
   }
       if(action==="reply"){
      const input=document.querySelector(`[data-reply-input="${visibleComments.indexOf(item)}"]`);
      const text=(input?.value||"").trim().slice(0,1000),ref=live?db.collection("products").doc(item.pid).collection(collection).doc(item.id):null;
      if(live){const fields=firebase.firestore.FieldValue;if(text)await ref.update({reply:text,repliedAt:fields.serverTimestamp()});else await ref.update({reply:fields.delete(),repliedAt:fields.delete()})}
      if(text){item.reply=text;item.repliedAt=Date.now()}else{delete item.reply;delete item.repliedAt}
      toast(text?"Reply saved":"Reply removed");render();return;
    }
    if(action==="love"||action==="hide"){
      const field=action==="love"?"loved":"hidden",value=!item[field];
      if(live)await db.collection("products").doc(item.pid).collection(collection).doc(item.id).update({[field]:value});
      item[field]=value;toast(action==="love"?(value?"Marked loved":"Love removed"):(value?"Hidden from website":"Shown on website"));render();return;
    }
 }
 function bindCommentsView(){
   document.querySelectorAll("[data-comment-tab]").forEach(button=>button.onclick=()=>{commentsTab=button.dataset.commentTab;commentsFilter="All";render()});
   const filter=$("commentFilter");if(filter)filter.onchange=()=>{commentsFilter=filter.value;render()};
       document.querySelectorAll("[data-comment-action]").forEach(button=>button.onclick=async()=>{const item=visibleComments[Number(button.dataset.index)];if(!item)return;button.disabled=true;window.ShopUI?.showDotsLoader('Saving changes…');try{await updateCommentAction(button.dataset.commentAction,item,commentsTab==="reviews")}catch(error){toast("Could not update: "+(error.code||error.message||"Permission or connection error"));button.disabled=false}finally{window.ShopUI?.hideDotsLoader()}});
 }
 function demoVis(){const a=[];for(let i=0;i<160;i++){const bot=i%7===0,p=bot?1:1+Math.floor(Math.random()*4);a.push({vid:"v"+(i%90),start:Date.now()-Math.random()*7*864e5,pages:p,engaged:!bot&&(p>1||Math.random()>.45),bot,device:["mobile","mobile","mobile","desktop","tablet"][i%5],ref:["","","facebook.com","google.com","instagram.com"][i%5],landing:["/","/","/product.html","/shop.html"][i%4],newv:i%3!==0});}return a;}
 V.visitors=function(){
   if(!Array.isArray(D.visitorsDemo))D.visitorsDemo=demoVis();
   const start=visitorWindows[visitorPeriod](),all=D.visitorsDemo.filter(item=>item.start>=start),humans=all.filter(item=>!item.bot),bots=all.length-humans.length;
   const unique=new Set(humans.map(item=>item.vid)).size,bounced=humans.filter(item=>(item.pages||1)<2&&!item.engaged).length,bounce=humans.length?Math.round(bounced/humans.length*100):0;
   const avgPages=humans.length?(humans.reduce((sum,item)=>sum+(item.pages||1),0)/humans.length).toFixed(1):"0",newVisitors=humans.filter(item=>item.newv).length;
   const today=visitorPeriod==="Today",count=today?24:visitorPeriod==="7 days"?7:30,unit=today?36e5:day;
   const buckets=Array.from({length:count},(_,index)=>{const date=new Date(start+index*unit);return{label:today?date.getHours()+"h":visitorPeriod==="7 days"?date.toLocaleDateString("en-US",{weekday:"short"}):date.toLocaleDateString("en-US",{day:"numeric",month:"short"}),value:0}});
   humans.forEach(item=>{const index=Math.floor((item.start-start)/unit);if(buckets[index])buckets[index].value++});
   const maximum=Math.max(...buckets.map(item=>item.value),1),step=count>10?Math.ceil(count/6):1;
   const top=(items,key)=>{const counts={};items.forEach(item=>{const value=key(item);counts[value]=(counts[value]||0)+1});return Object.entries(counts).sort((a,b)=>b[1]-a[1]).slice(0,5)};
   const list=items=>items.length?items.map(([label,value])=>`<p style="margin:6px 0;display:flex;justify-content:space-between;gap:10px"><span style="overflow-wrap:anywhere">${esc(label)}</span><b>${value}</b></p>`).join(""):'<p class="who">No data yet.</p>';
   const stats=[["Visitors",unique,"var(--v)"],["Visits",humans.length,"var(--t)"],["Bots",bots,"var(--y)"],["Bounce rate",bounce+"%","var(--p)"]];
   return `<div class="glass pn"><p class="who">Demo analytics only. No live visitor tracking is active.</p><div class="fg" style="align-items:end"><div><label for="visitorPeriod">Period</label><select id="visitorPeriod">${["Today","7 days","30 days"].map(value=>`<option${value===visitorPeriod?" selected":""}>${value}</option>`).join("")}</select></div><div><button class="btn s" id="refreshVisitorDemo">Refresh demo</button></div></div></div><div class="stats">${stats.map(item=>`<div class="glass stat" style="--c:${item[2]}"><small>${item[0]}</small><strong>${esc(item[1])}</strong></div>`).join("")}</div><div class="glass pn"><h2>Visits ${today?"by hour":"by day"} <span class="who">(demo visitors)</span></h2><div class="chart" style="gap:${count>10?3:10}px">${buckets.map((item,index)=>`<div><span>${count>10?"":item.value||""}</span><i style="height:${Math.max(item.value/maximum*100,3)}%"></i><span>${index%step===0?esc(item.label):" "}</span></div>`).join("")}</div></div><div class="two"><div class="glass pn"><h2>Where visitors come from</h2>${list(top(humans,item=>item.ref||"Direct"))}</div><div class="glass pn"><h2>Devices</h2>${list(top(humans,item=>item.device||"desktop"))}</div></div><div class="two"><div class="glass pn"><h2>Top landing pages</h2>${list(top(humans,item=>item.landing||"/"))}</div><div class="glass pn"><h2>Visit quality</h2><p>New visitors: <b>${newVisitors}</b> &nbsp; Returning: <b>${humans.length-newVisitors}</b></p><p>Pages per visit: <b>${avgPages}</b></p><p>Bounced (left quickly): <b>${bounced}</b></p></div></div>`;
 };
 function bindVisitorsView(){
   const period=$("visitorPeriod");if(period)period.onchange=()=>{visitorPeriod=period.value;render()};
   const refresh=$("refreshVisitorDemo");if(refresh)refresh.onclick=()=>{D.visitorsDemo=demoVis();render()};
 }
 function readRates(value){if(typeof value==="string"){try{value=JSON.parse(value)}catch{return{}}}return value&&typeof value==="object"&&!Array.isArray(value)?{...value}:{}}
function renderGallery(){return productImages.map((url,index)=>`<div class="gi${index===0?" main":""}"><img src="${esc(url)}" alt="Product image ${index+1}">${index===0?'<span class="gi-main-label">Main</span>':""}<div class="gx"><button type="button" data-main-image="${index}" aria-label="Set image as main">★</button><button type="button" data-remove-image="${index}" aria-label="Remove image">×</button></div></div>`).join("")}
function setMenu(open){$("menu").classList.toggle("open",open);$("scrim").classList.toggle("on",open);$("burger").setAttribute("aria-expanded",String(open))}
 async function loadSecurityAttempts(){
       securityAttemptsLoading=true;render();
   const localAttempts=localRead("msshop-admin-attempts",[]);
   let rows=Array.isArray(localAttempts)?localAttempts:[];
   if(live){try{const snapshot=await db.collection("admin_attempts").get();rows=[...asRows(snapshot),...rows]}catch{}}
   const seen=new Set();
   D.adminAttempts=rows.filter(item=>{const key=item.id||`${timestamp(item.time??item.timestamp)}|${item.attemptNumber||""}|${item.result||item.status||""}`;if(seen.has(key))return false;seen.add(key);return true}).sort((a,b)=>timestamp(b.time??b.timestamp)-timestamp(a.time??a.timestamp));
   securityAttemptsLoading=false;render();
 }
function render(){
  const titles={dash:"Dashboard",orders:"Orders",products:"Products",coupons:"Coupons",users:"Customers",visitors:"Visitors",comments:"Comments & Reviews",delivery:"Delivery Charge",thana:"Thana Charge",contact:"Contact Info",security:"Security"};
  $("title").textContent=titles[view]||"Dashboard";
  document.querySelectorAll("#menu .nav[data-v]").forEach(button=>button.setAttribute("aria-current",button.dataset.v===view?"true":"false"));
    $("view").innerHTML=(V[view]||V.dash)();
  $("view").querySelectorAll(".chart i[data-height]").forEach(bar=>{bar.style.height=`${bar.dataset.height}%`});
  
  bindView();
}
function appendImage(url){const clean=String(url||"").trim();if(!clean)return false;if(productImages.length>=7){toast("You can add up to 7 images");return false}if(!productImages.includes(clean))productImages.push(clean);return true}
function bindView(){
  if(view==="orders"&&$("q"))$("q").oninput=event=>{q=event.target.value;clearTimeout(searchTimer);searchTimer=setTimeout(render,120)};
    if(view==="comments")bindCommentsView();
  if(view==="visitors")bindVisitorsView();
    if(view==="security"){
    document.querySelectorAll("[data-security-open]").forEach(button=>button.onclick=()=>{
      securityPane=button.dataset.securityOpen;render();if(securityPane==="attempts")loadSecurityAttempts();
    });
    $("view").querySelector("[data-security-back]")?.addEventListener("click",()=>{securityPane="";render()});
    $("view").querySelector("[data-security-refresh]")?.addEventListener("click",loadSecurityAttempts);
    $("view").querySelector("[data-clear-attempts]")?.addEventListener("click",async()=>{
      if(!confirm("Clear saved attempt records?"))return;
      try{localStorage.removeItem("msshop-admin-attempts")}catch{}
      if(live){try{const snapshot=await db.collection("admin_attempts").get();await Promise.allSettled(snapshot.docs.map(doc=>doc.ref.delete()))}catch{}}
      D.adminAttempts=[];toast("Attempt records cleared");render();
    });
    const saveButton=$("saveSecurity");
    if(saveButton)saveButton.onclick=async()=>{
      const pin=$("f-securityPin")?.value.trim()||"",confirmation=$("f-securityPinConfirm")?.value.trim()||"";
      if(!/^\d{4}$/.test(pin)||pin!==confirmation)return toast("Enter and confirm the same 4-digit PIN");
      saveButton.disabled=true;
      try{
        const neuralLock={pinHash:await window.AdminNeuralLock.hashPin(pin),maxFails:2,lockSeconds:25};
        if(live)await db.collection("settings").doc("site").set({neuralLock},{merge:true});
        D.settings={...(D.settings||{}),neuralLock};try{localStorage.setItem("msshop-store-settings",JSON.stringify(D.settings))}catch{}
        toast("New PIN saved securely");securityPane="";render();
      }catch(error){toast("Could not save PIN: "+(error.code?error.code+": ":"")+(error.message||"Unknown error"));saveButton.disabled=false}
    };
    $("exportSecurityBackup")?.addEventListener("click",()=>{
      const settings=JSON.parse(JSON.stringify(D.settings||{}));if(settings.neuralLock){delete settings.neuralLock.pinHash;delete settings.neuralLock.neuralPinHash}
      const audit=(Array.isArray(localRead("msshop-admin-attempts",[]))?localRead("msshop-admin-attempts",[]):[]).map(item=>{const copy={...item};delete copy.pin;return copy});
      const backup={exportedAt:new Date().toISOString(),products:D.products,orders:D.orders,coupons:D.coupons,customers:D.users,settings,securityAttempts:audit};
      const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:"application/json"})),link=document.createElement("a");link.href=url;link.download=`ms-shop-backup-${new Date().toISOString().slice(0,10)}.json`;link.click();URL.revokeObjectURL(url);toast("Backup exported");
    });
  }

  if(view==="products"){
    $("addurl").onclick=()=>{const textarea=$("urls"),urls=textarea.value.split(/\r?\n/).map(value=>value.trim()).filter(Boolean);let changed=false;for(const url of urls){if(productImages.length>=7)break;changed=appendImage(url)||changed}if(changed){textarea.value="";$("gal").innerHTML=renderGallery();$("upst").textContent="Image links added to the gallery.";toast("Image links added")}else if(urls.length)toast("Only up to 7 different images are allowed")};
    $("gal").onclick=event=>{const mainButton=event.target.closest("[data-main-image]"),removeButton=event.target.closest("[data-remove-image]");if(mainButton){const[index]=[Number(mainButton.dataset.mainImage)];productImages.unshift(productImages.splice(index,1)[0]);$("gal").innerHTML=renderGallery()}else if(removeButton){productImages.splice(Number(removeButton.dataset.removeImage),1);$("gal").innerHTML=renderGallery()}};
    $("view").querySelectorAll("[data-size]").forEach(button=>button.onclick=()=>{$("f-sizes").value=button.dataset.size});
    $("up").onchange=uploadProductImage;
    $("save").onclick=async()=>{
      const name=$("f-name").value.trim();if(!name)return toast("Product name required");
      const sizes=$("f-sizes").value.split(",").map(value=>value.trim()).filter(Boolean);
                  const previousPrice=Number($("f-previousPrice").value)||0;
      const data={name,price:Number($("f-price").value||0),oldPrice:previousPrice,previousPrice,originalPrice:previousPrice||null,stock:Number($("f-stock").value||0),category:$("f-category").value.trim(),image:productImages[0]||"",images:productImages.slice(),sku:$("f-sku").value.trim(),sizes,sold:Number($("f-sold").value||0),freeDelivery:$("f-fd").value==="Yes",freeAbove:Number($("f-fab").value||0),freeQty:Number($("f-freeQty").value||0),offerText:$("f-offerText").value.trim(),scroll:$("f-scroll").value==="Yes",speed:$("f-speed").value,description:$("f-description").value.trim()};
      const button=$("save");button.disabled=true;
      try{await save("products",edit,data);edit=null;toast("Product saved");if(live)await load();render()}catch(error){toast("Could not save product: "+(error.code||error.message||"Unknown error"));button.disabled=false}
    };
    $("cancel")?.addEventListener("click",()=>{edit=null;render()});
    $("view").querySelectorAll("[data-e]").forEach(button=>button.onclick=()=>{edit=button.dataset.e;render()});
  }
      if(view==="coupons"){
     async function nextCouponSerial(){
       const rows=[...(Array.isArray(D.coupons)?D.coupons:[]),...localRead("msshop-coupons",[])];
       try{const service=window.ShopData?.CouponService;if(service)rows.push(...await service.getAll())}catch(error){console.warn("Could not refresh coupon codes for serial generation.",error)}
       const codes=new Set(rows.map(item=>String(item?.code||"").trim().toUpperCase()).filter(Boolean));
       let highest=0,width=4;
       codes.forEach(code=>{const match=code.match(/^MS-(\d+)$/);if(match){highest=Math.max(highest,Number(match[1])||0);width=Math.max(width,match[1].length)}});
       let candidate;do{candidate="MS-"+String(++highest).padStart(width,"0")}while(codes.has(candidate));
       return candidate;
     }
           const generateButton=$("generate-code"),codeInput=$("f-code"),modeInput=$("f-codeMode");
      const existingCodes=async()=>{const rows=[...(Array.isArray(D.coupons)?D.coupons:[]),...localRead("msshop-coupons",[])];try{const service=window.ShopData?.CouponService;if(service)rows.push(...await service.getAll())}catch(error){console.warn("Could not refresh coupon codes.",error)}return new Set(rows.map(item=>String(item?.code||item?.id||"").trim().toUpperCase()).filter(Boolean))};
      const randomCouponCode=async()=>{const codes=await existingCodes();let candidate;do{const bytes=new Uint8Array(6);if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);candidate="MS-"+Array.from(bytes,value=>"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"[value%36]).join("")}while(codes.has(candidate));return candidate};
      const generateForMode=async()=>{if(modeInput.value==="serial")return nextCouponSerial();if(modeInput.value==="random")return randomCouponCode();return ""};
      codeInput.oninput=()=>{const start=codeInput.selectionStart;codeInput.value=codeInput.value.toUpperCase();try{codeInput.setSelectionRange(start,start)}catch{}};
      modeInput.onchange=async()=>{if(modeInput.value==="custom"){generateButton.disabled=true;return}generateButton.disabled=true;try{codeInput.value=await generateForMode();codeInput.focus()}catch(error){toast("Could not generate a coupon code")}finally{generateButton.disabled=false}};
      generateButton.onclick=async()=>{if(modeInput.value==="custom"){toast("Choose Auto Serial or Random to generate a code");return}generateButton.disabled=true;try{codeInput.value=await generateForMode();codeInput.focus()}catch(error){toast("Could not generate a coupon code")}finally{generateButton.disabled=false}};
      generateButton.disabled=modeInput.value==="custom";
      if(!couponEdit&&!codeInput.value.trim())nextCouponSerial().then(code=>{if($("f-code")===codeInput&&!codeInput.value.trim())codeInput.value=code}).catch(()=>{});
      $("save").onclick=async()=>{
       const value=Number($("f-value").value||0);
       if(!(value>0))return toast("Enter a coupon value greater than zero");
       const button=$("save");button.disabled=true;
       try{
                   let code=$("f-code").value.trim().toUpperCase();if(!code)code=modeInput.value==="random"?await randomCouponCode():await nextCouponSerial();
          $("f-code").value=code;
          const targetCustomerId=$("f-giftCustomer").value.trim();
          const data={code,kind:$("f-kind").value,type:$("f-type").value,value,expiry:$("f-expiry").value,limit:Number($("f-limit").value||0),discountPercent:$("f-type").value==="percent"?value:0,minSpend:Number($("f-minSpend").value||0),active:$("f-active").value==="Yes",enabled:$("f-active").value==="Yes",isGift:Boolean(targetCustomerId),targetCustomerId:targetCustomerId||null};
         const service=window.ShopData?.CouponService;if(!service)throw new Error("Coupon service is unavailable");
         await service.save(data,{existingId:couponEdit?.id,existingCode:couponEdit?.code});
         couponEdit=null;toast("Coupon saved");await load();render();
       }catch(error){const message=String(error?.message||"");toast(error?.code==="COUPON_CODE_EXISTS"||message.startsWith("COUPON_CODE_EXISTS:")?`Code ${message.split(":").slice(1).join(":")||$("f-code").value} already exists. Please use a unique code or generate a serial code.`:"Could not save coupon: "+(error.code||error.message||"Unknown error"))}
       finally{if($("save"))$("save").disabled=false}
     };
     $("cancel-coupon")?.addEventListener("click",()=>{couponEdit=null;render()});
    $("view").querySelectorAll("[data-coupon-edit]").forEach(button=>button.onclick=()=>{couponEdit=D.coupons.find(item=>String(item.id)===button.dataset.couponEdit)||null;render()});
  }
  if(view==="delivery"){
    const division=$("f-hd"),district=$("f-hz"),service=window.ShopData?.LocationService;
    if(division&&district&&service)division.onchange=()=>{
      const districts=service.getDistricts(division.value),previous=district.value;
      district.innerHTML=districts.map(value=>`<option value="${esc(value)}">${esc(value)}</option>`).join("");
      if(districts.includes(previous))district.value=previous;
      const label=$("view").querySelector('label[for="f-a"]');if(label)label.textContent=`Inside ${district.value} (৳)`;
      const divisionLabel=$("view").querySelector('label[for="f-b"]');if(divisionLabel)divisionLabel.textContent=`Rest of ${division.value} division (৳)`;
      const outsideLabel=$("view").querySelector('label[for="f-c"]');if(outsideLabel)outsideLabel.textContent=`Outside ${division.value} division (৳)`;
    };
    $("save").onclick=async()=>{
      const settings={delivery:{hd:division?.value||"",hz:district?.value||"",a:Number($("f-a").value||0),b:Number($("f-b").value||0),c:Number($("f-c").value||0)},fees:{cod:{on:$("f-codOn").value==="Yes",amount:Number($("f-codAmount").value||0)},platform:{on:$("f-platformOn").value==="Yes",amount:Number($("f-platformAmount").value||0)}}};
      try{await save("settings","site",settings);toast("Delivery charges saved")}catch(error){toast("Could not save delivery settings: "+(error.code||error.message||"Unknown error"))}
    };
  }
  if(view==="thana"){
    const locationForm=$("rateLocation"),locationService=window.ShopData?.LocationService;
    locationService?.bind(locationForm);
    $("saveRate").onclick=async()=>{
      const division=$("rateDivision").value,district=$("rateDistrict").value,upazila=$("rateUpazila").value,charge=Number($("f-rateCharge").value);
      if(!division||!district||!upazila)return toast("Select a division, district, and thana / upazila");if(!Number.isFinite(charge)||charge<0)return toast("Enter a valid delivery charge");
      const rates=readRates(D.settings?.deliveryRates),key=`${division}|${district}|${upazila}`;rates[key]=charge;
      try{await save("settings","site",{deliveryRates:rates});toast("Thana charge saved");render()}catch(error){toast("Could not save thana charge: "+(error.code||error.message||"Unknown error"))}
    };
    $("view").querySelectorAll("[data-rate-remove]").forEach(button=>button.onclick=async()=>{const rates=readRates(D.settings?.deliveryRates);delete rates[button.dataset.rateRemove];try{await save("settings","site",{deliveryRates:rates});toast("Thana charge removed");render()}catch(error){toast("Could not remove rate: "+(error.code||error.message||"Unknown error"))}});
  }
  if(view==="contact")$("save").onclick=async()=>{
    const data={};["phone","whatsapp","email","address","facebook","youtube","tiktok","instagram","telegram"].forEach(key=>data[key]=$("f-"+key).value.trim());
    try{await save("settings","site",data);toast("Contact information saved")}catch(error){toast("Could not save contact information: "+(error.code||error.message||"Unknown error"))}
  };
  $("view").querySelectorAll("select[data-o]").forEach(select=>select.onchange=async()=>{
    const status=select.value,id=select.dataset.o;if(!STATUSES.includes(status)){toast("Invalid order status");return}
    select.disabled=true;
    try{if(live)await db.collection("orders").doc(id).update({status});const order=D.orders.find(item=>item.id===id);if(order)order.status=status;toast("Order status: "+status)}catch(error){toast("Could not update status: "+(error.code||"Permission or connection error"));render()}
    finally{if(select.isConnected)select.disabled=false}
  });
  $("view").querySelectorAll("[data-x]").forEach(button=>button.onclick=async()=>{
    const collection=button.dataset.col,id=button.dataset.x;if(!collection)return;
    if(!window.confirm("Delete this "+(collection==="orders"?"order":collection==="products"?"product":"coupon")+"?"))return;
    button.disabled=true;
    try{await remove(collection,id);toast(collection==="orders"?"Order deleted":collection==="products"?"Product deleted":"Coupon deleted");render()}
    catch(error){button.disabled=false;toast("Could not delete: "+(error.code||"Firestore rules may not allow deletes"))}
  });
}
async function resizeImage(file){
  const bitmap=await createImageBitmap(file),scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement("canvas");
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Image processing failed")),"image/jpeg",.82));
}
async function uploadProductImage(event){
  const file=event.target.files?.[0];if(!file)return;
      if(productImages.length>=7){toast("You can add up to 7 images");event.target.value="";return}
    const status=$("upst");status.textContent="Preparing image…";
  try{
    let blob;try{blob=await resizeImage(file)}catch{blob=file}
    let url;
    if(live){if(!storage)throw new Error("Firebase Storage is not available");const path=`products/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g,"_")}`,reference=storage.ref().child(path);const uploaded=await reference.put(blob,{contentType:blob.type||file.type||"image/jpeg"});url=await uploaded.ref.getDownloadURL()}
    else url=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(new Error("Could not read image"));reader.readAsDataURL(blob)});
    if(appendImage(url)){$("gal").innerHTML=renderGallery();status.textContent="Image uploaded and added to the gallery."}else status.textContent="This image is already in the gallery.";
  }catch(error){status.textContent="Image upload failed.";toast("Image upload failed: "+(error.code||error.message||"Unknown error"))}
  finally{event.target.value=""}
}
$("burger").onclick=()=>setMenu(!$("menu").classList.contains("open"));
$("scrim").onclick=()=>setMenu(false);
document.querySelectorAll("#menu .nav[data-v]").forEach(button=>button.onclick=()=>{view=button.dataset.v;edit=null;couponEdit=null;q="";securityPane="";setMenu(false);render()});
$("g-btn").onclick=async()=>{
  $("g-err").textContent="";const email=$("g-email").value.trim(),password=$("g-pass").value;
  if(!live){try{localStorage.setItem("notrack","1")}catch{}window.AdminNeuralLock.open("Demo mode");return}
  try{await auth.signInWithEmailAndPassword(email,password)}catch(error){$("g-err").textContent=error.message||"Sign in failed"}
};
$("g-pass").addEventListener("keydown",event=>{if(event.key==="Enter")$("g-btn").click()});
$("out").onclick=async()=>{setMenu(false);if(live)try{await auth.signOut()}catch(error){toast("Could not sign out")};$("app").hidden=true;$("gate").hidden=false};
if(live){
  auth.onAuthStateChanged(async user=>{
    const email=(user?.email||"").toLowerCase();
                                      if(user&&email===ADMIN_EMAIL.toLowerCase()&&user.emailVerified){try{localStorage.setItem("notrack","1")}catch{}$("g-err").textContent="";$("app").hidden=true;$("neuralLock").hidden=true;window.AdminNeuralLock.open(user.email);window.ShopUI?.showContent()}

           else{window.ShopUI?.showContent();$("app").hidden=true;$("neuralLock").hidden=true;$("gate").hidden=false;if(user){$("g-err").textContent=email!==ADMIN_EMAIL.toLowerCase()?"Access denied: admin email only.":"Verify the admin email before signing in.";if(email!==ADMIN_EMAIL.toLowerCase())auth.signOut().catch(()=>{})}}
  });
}
