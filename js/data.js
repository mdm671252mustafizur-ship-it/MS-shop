/* Central data adapter. TODO: Replace these Firestore-backed methods with a server-side API if needed. */
(function(){
const PRODUCTS=[
{id:'linen-throw',name:'Cloud-soft Linen Throw',category:'Home',price:68,originalPrice:84,rating:4.9,reviews:128,tag:'Best Seller',newest:10,color:'Natural',stock:24,image:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=800&q=82',description:'A beautifully lived-in layer for slow mornings and cozy evenings. Woven from breathable, softened linen with a relaxed drape.'},
{id:'wireless-speaker',name:'Pebble Bluetooth Speaker',category:'Tech',price:54,originalPrice:null,rating:4.8,reviews:86,tag:'New',newest:12,color:'Stone',stock:18,image:'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=82',description:'Rich, room-filling sound in a compact, considered design. Enjoy up to 12 hours of listening wherever the day takes you.'},
{id:'ceramic-vase',name:'Sculpted Ceramic Vase',category:'Home',price:42,originalPrice:52,rating:4.7,reviews:64,tag:'Sale',newest:5,color:'Cream',stock:16,image:'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=82',description:'An artful silhouette that looks lovely with a few stems or on its own. Hand-finished stoneware.'},
{id:'weekender-bag',name:'The Everyday Weekender',category:'Style',price:89,originalPrice:null,rating:4.9,reviews:203,tag:'Best Seller',newest:8,color:'Olive',stock:12,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=82',description:'A roomy recycled-canvas carryall for quick overnights and long-awaited getaways.'},
{id:'face-oil',name:'Nourish Botanical Face Oil',category:'Wellness',price:36,originalPrice:null,rating:4.8,reviews:97,tag:'New',newest:11,color:'Amber',stock:20,image:'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=800&q=82',description:'A lightweight daily ritual with nourishing plant oils that leave skin feeling soft and balanced.'},
{id:'table-lamp',name:'Sunday Glow Table Lamp',category:'Home',price:76,originalPrice:92,rating:4.6,reviews:51,tag:'Sale',newest:3,color:'Warm white',stock:9,image:'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=82',description:'Set a softer scene with a warm ambient glow and timeless sculptural profile.'},
{id:'headphones',name:'Studio Wireless Headphones',category:'Tech',price:119,originalPrice:null,rating:4.9,reviews:174,tag:'Best Seller',newest:7,color:'Charcoal',stock:11,image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=82',description:'Thoughtful comfort, clear detailed audio, and effortless wireless listening all day.'},
{id:'tote',name:'Market Day Cotton Tote',category:'Style',price:28,originalPrice:35,rating:4.7,reviews:112,tag:'Sale',newest:4,color:'Natural',stock:30,image:'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=82',description:'A sturdy, easygoing heavyweight cotton tote for market mornings and everyday errands.'},
{id:'water-bottle',name:'Flow Insulated Bottle',category:'Wellness',price:32,originalPrice:null,rating:4.6,reviews:73,tag:'New',newest:9,color:'Sage',stock:25,image:'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=82',description:'Double-wall insulation keeps your favorite drink just right from first sip to last.'},
{id:'desk-organizer',name:'Calm Space Desk Set',category:'Tech',price:48,originalPrice:null,rating:4.5,reviews:44,tag:'New',newest:6,color:'Natural oak',stock:15,image:'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=82',description:'A clean, considered organizer to give everyday desk essentials a proper home.'},
{id:'hand-cream',name:'Soft Hands Mini Set',category:'Wellness',price:24,originalPrice:null,rating:4.8,reviews:91,tag:'Best Seller',newest:2,color:'Botanical',stock:22,image:'https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?auto=format&fit=crop&w=800&q=82',description:'Three pocket-sized moments of care with plant-powered hand creams.'},
{id:'sunglasses',name:'Sunday Classic Sunglasses',category:'Style',price:62,originalPrice:74,rating:4.6,reviews:58,tag:'Sale',newest:1,color:'Tortoise',stock:13,image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=82',description:'A forever shape with lightweight frames, comfortable fit, and everyday UV protection.'}
];
const ADMIN_EMAIL='mdm671252mustafizur@gmail.com';
const firebaseConfig=window.MS_FIREBASE_CONFIG;
let auth=null,db=null,authReady=Promise.resolve(null),observedUid=null,authObserved=false;
function clearUserDataCache(){for(const key of ['msshop-profile','msshop-addresses','addrBook','addrSel','ck','msshop-settings','msshop-wishlist','msshop-orders'])try{localStorage.removeItem(key)}catch{}}
if(window.firebase&&firebaseConfig?.apiKey&&!firebaseConfig.apiKey.startsWith('YOUR_')){
   try{
     if(!firebase.apps.length)firebase.initializeApp(firebaseConfig);
     auth=firebase.auth();
     db=firebase.firestore();
     const syncFirestoreNetwork=()=>{
       const networkChange=navigator.onLine?db.enableNetwork():db.disableNetwork();
       networkChange.catch(()=>{});
     };
     syncFirestoreNetwork();
     window.addEventListener('online',syncFirestoreNetwork);
     window.addEventListener('offline',syncFirestoreNetwork);
     authReady=new Promise(resolve=>auth.onAuthStateChanged(user=>{const uid=user&&!user.isAnonymous?user.uid:null;if(!authObserved||uid!==observedUid)clearUserDataCache();authObserved=true;observedUid=uid;resolve(user)}));
   }catch(error){console.error('Firebase initialization failed:',error)}
 }
const firebaseEnabled=()=>Boolean(auth&&db);
const currentUser=async()=>{if(!firebaseEnabled())return null;await authReady;return auth.currentUser};
const isAdmin=async()=>{const user=await currentUser();return firebaseEnabled()?Boolean(user&&user.email===ADMIN_EMAIL):true};
const read=(key,fallback)=>{try{const value=JSON.parse(localStorage.getItem(key));return value==null?fallback:value}catch{return fallback}};
const write=(key,value)=>{localStorage.setItem(key,JSON.stringify(value));return value};
if(!localStorage.getItem('msshop-products'))write('msshop-products',PRODUCTS);
if(!localStorage.getItem('msshop-coupons'))write('msshop-coupons',[{code:'FRESH10',discountPercent:10,minSpend:0,expiry:'2099-12-31'}]);
if(!localStorage.getItem('msshop-profile'))write('msshop-profile',{name:'',email:'',phone:''});
const requireAdmin=async()=>{if(!(await isAdmin()))throw new Error('ADMIN_REQUIRED')};
const ProductService={
 async getAll(){if(firebaseEnabled()){const snapshot=await db.collection('products').get();return snapshot.docs.map(doc=>({...doc.data(),id:doc.id}))}return read('msshop-products',PRODUCTS)},
 async getById(id){return(await this.getAll()).find(product=>product.id===id)||null},
 async save(product){await requireAdmin();const previousPrice=Number(product.previousPrice??product.compareAtPrice??product.oldPrice??product.originalPrice)||0;const item={...product,id:product.id||`product-${Date.now()}`,price:Number(product.price),previousPrice,originalPrice:previousPrice||null,stock:Number(product.stock)||0};if(firebaseEnabled())await db.collection('products').doc(String(item.id)).set(item);const rows=await this.getAll();write('msshop-products',[item,...rows.filter(row=>row.id!==item.id)]);return item},
 async remove(id){await requireAdmin();if(firebaseEnabled())await db.collection('products').doc(String(id)).delete();write('msshop-products',(await this.getAll()).filter(product=>product.id!==id))}
};
const CartService={async get(){return read('msshop-cart',[])},async set(items){return write('msshop-cart',items)},async add(id,qty=1){const cart=await this.get(),row=cart.find(item=>item.id===id);if(row)row.qty+=qty;else cart.push({id,qty});return this.set(cart)},async update(id,qty){return this.set((await this.get()).map(item=>item.id===id?{...item,qty}:item).filter(item=>item.qty>0))}};
const WishlistService={
 async get(){const user=await currentUser();if(firebaseEnabled()&&user){const snapshot=await db.collection('users').doc(user.uid).collection('wishlist').get();return snapshot.docs.map(doc=>doc.id)}return read('msshop-wishlist',[])},
 async toggle(id){const user=await currentUser();if(firebaseEnabled()&&user){const ref=db.collection('users').doc(user.uid).collection('wishlist').doc(String(id));if((await ref.get()).exists)await ref.delete();else await ref.set({productId:String(id),createdAt:Date.now()})}else{const rows=read('msshop-wishlist',[]),next=rows.includes(id)?rows.filter(item=>item!==id):[...rows,id];write('msshop-wishlist',next)}return this.get()},
 async remove(id){const user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).collection('wishlist').doc(String(id)).delete();else write('msshop-wishlist',read('msshop-wishlist',[]).filter(item=>item!==id));return this.get()}
};
function generateOrderId(existingIds=new Set()){
  const used=new Set(Array.from(existingIds||[],id=>String(id).toUpperCase())),chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const randomId=()=>{let suffix='';for(let i=0;i<6;i++)suffix+=chars[Math.floor(Math.random()*chars.length)];return'MS-'+suffix};
  for(let attempt=0;attempt<25;attempt++){const candidate=randomId();if(!used.has(candidate))return candidate;}
  const seed=Math.floor(Date.now()%2176782336).toString(36).toUpperCase().padStart(6,'0').slice(-6);
  let fallback='MS-'+seed;
  if(!used.has(fallback))return fallback;
  for(let attempt=1;attempt<=25;attempt++){
    const value=(parseInt(seed,36)+attempt+Math.floor(Math.random()*36))%2176782336;
    fallback='MS-'+value.toString(36).toUpperCase().padStart(6,'0');
    if(!used.has(fallback))return fallback;
  }
  throw new Error('ORDER_ID_UNAVAILABLE');
 }
 function dedupeOrders(rows){
  const result=[],groups=[];
  const keysFor=row=>[row?.orderId,row?.publicId,row?.id,row?.documentId,row?.firestoreId].filter(value=>value!=null&&String(value).trim()).map(value=>String(value).trim().toUpperCase());
  for(const row of Array.isArray(rows)?rows:[]){
   const keys=keysFor(row),group=groups.find(item=>item.keys.some(key=>keys.includes(key)));
   if(!group){groups.push({keys,order:row});result.push(row);continue;}
   keys.forEach(key=>{if(!group.keys.includes(key))group.keys.push(key)});
   if(row.remote||!group.order.remote){Object.assign(group.order,row);}
  }
  return result;
 }
 const OrderService={
  async getAll(){if(firebaseEnabled()){const user=await currentUser();if(!user)return[];const query=await(user.email===ADMIN_EMAIL?db.collection('orders').get():db.collection('orders').where('userId','==',user.uid).get());return dedupeOrders(query.docs.map(doc=>({...doc.data(),id:doc.data().orderId||doc.id,documentId:doc.id})))}return dedupeOrders(read('msshop-orders',[]))},
  async create(order){const user=await currentUser();if(firebaseEnabled()&&!user)throw new Error('AUTH_REQUIRED');const userId=user?.uid||'local-user',now=Date.now(),customer=order.customer&&typeof order.customer==='object'?order.customer:{},subtotal=Number(order.subtotal)||0,deliveryCharge=Number(order.deliveryCharge??order.shipping)||0,district=String(order.district??customer.district??'');const existing=new Set();if(firebaseEnabled()){const snapshot=await db.collection('orders').get();snapshot.docs.forEach(doc=>{existing.add(doc.id);const data=doc.data();if(data.orderId)existing.add(data.orderId);});}else read('msshop-orders',[]).forEach(row=>{if(row.id)existing.add(row.id);if(row.orderId)existing.add(row.orderId);});const orderId=generateOrderId(existing),item={...order,id:orderId,orderId,userId,customer,items:Array.isArray(order.items)?order.items:[],subtotal,deliveryCharge,district,total:Number(order.total)||0,status:order.status||'Pending',createdAt:order.createdAt||now,...(order.discount?{discount:Number(order.discount)}:{}),...(order.coupon?{coupon:String(order.coupon)}:{}),...(order.payment?{payment:String(order.payment)}:{})};if(firebaseEnabled()){const ref=db.collection('orders').doc(orderId);await ref.set(item);return{...item,id:orderId,documentId:ref.id}}const local={...item,date:new Date(now).toISOString(),shipping:deliveryCharge},rows=read('msshop-orders',[]);rows.unshift(local);write('msshop-orders',rows);return local},
  async updateStatus(id,status){await requireAdmin();if(!['Pending','Processing','Shipped','Delivered','Cancelled'].includes(status))throw new Error('INVALID_ORDER_STATUS');if(firebaseEnabled())await db.collection('orders').doc(String(id)).update({status});else write('msshop-orders',read('msshop-orders',[]).map(order=>order.id===id?{...order,status}:order))}
 };
  const giftMatchesUser=(coupon,user)=>{
   if(!coupon?.isGift&&!coupon?.targetCustomerId)return true;
   if(!user)return false;
   const target=String(coupon.targetCustomerId||'').trim().toLocaleLowerCase();
   return Boolean(target&&(target===String(user.uid||'').trim().toLocaleLowerCase()||target===String(user.email||'').trim().toLocaleLowerCase()));
 };
 const CouponService={
   async getAll(){
     const fallback=read('msshop-coupons',[]);
     let rows=Array.isArray(fallback)?fallback:[];
     if(firebaseEnabled())try{const snapshot=await db.collection('coupons').get();const remote=snapshot.docs.map(doc=>({...doc.data(),code:doc.data().code||doc.id,id:doc.id}));if(remote.length)rows=remote}catch(error){}
     const user=await currentUser(),admin=Boolean(firebaseEnabled()&&user&&(user.email||'').toLowerCase()===ADMIN_EMAIL.toLowerCase());
     return rows.filter(coupon=>admin||giftMatchesUser(coupon,user));
   },
  async getValid(code,subtotal){
    const normalized=String(code||'').trim().toUpperCase(),amount=Math.max(0,Number(subtotal)||0),coupon=(await this.getAll()).find(item=>String(item.code||'').trim().toUpperCase()===normalized);
    if(!coupon||coupon.active===false||coupon.enabled===false)return null;
    const expiry=coupon.expiry??coupon.validUntil??coupon.expiresAt;
    if(expiry){const date=expiry&&typeof expiry.toDate==='function'?expiry.toDate():new Date(String(expiry).length<=10?String(expiry)+'T23:59:59':expiry);if(Number.isNaN(date.getTime())||date<new Date())return null}
    if(!(await this.getCollected()).some(item=>String(item).toUpperCase()===normalized))return null;
    if((await this.getUsed()).some(item=>String(item).toUpperCase()===normalized))return null;
    const minSpend=Math.max(0,Number(coupon.minSpend??coupon.minOrder??coupon.minimumOrder??coupon.minimumOrderAmount??coupon.minimumPurchase)||0);if(amount<minSpend)return null;
    const rawType=String(coupon.type||coupon.discountType||'').trim().toLowerCase(),fixed=['fixed','amount','flat','taka'].includes(rawType),percent=['percent','percentage','%'].includes(rawType)||(!rawType&&coupon.discountPercent!=null);
    if(!fixed&&!percent)return null;
    const value=Number(fixed?(coupon.value??coupon.discountAmount??coupon.amount):(coupon.value??coupon.discountPercent??coupon.percent));
    if(!Number.isFinite(value)||value<=0)return null;
    const discountAmount=fixed?Math.min(amount,value):Math.floor(amount*Math.max(0,Math.min(100,value))/100),discountPercent=amount?discountAmount/amount*100:0;
    return{...coupon,code:normalized,type:fixed?'fixed':'percent',value:fixed?value:Math.min(100,value),discountAmount,discountPercent,minSpend};
  },
     async getCollected(){
     const user=await currentUser();
     let collected=read('msshop-collected-coupons',[]);
     if(firebaseEnabled()&&user)try{const snapshot=await db.collection('users').doc(user.uid).collection('collectedCoupons').get();collected=snapshot.docs.map(doc=>doc.id)}catch(error){}
     if(!Array.isArray(collected))collected=[];
     const gifts=(await this.getAll()).filter(coupon=>(coupon.isGift||coupon.targetCustomerId)&&giftMatchesUser(coupon,user)).map(coupon=>String(coupon.code||'').trim().toUpperCase());
     return [...new Set([...collected.map(code=>String(code).trim().toUpperCase()),...gifts])];
   },
  async collect(code){
    const normalized=String(code||'').trim().toUpperCase();
    const coupon=(await this.getAll()).find(item=>String(item.code||'').trim().toUpperCase()===normalized);
    if(!coupon||coupon.active===false||coupon.enabled===false)throw new Error('COUPON_UNAVAILABLE');
    const expiry=coupon.expiry??coupon.validUntil??coupon.expiresAt;
    if(expiry){const date=expiry&&typeof expiry.toDate==='function'?expiry.toDate():new Date(String(expiry).length<=10?String(expiry)+'T23:59:59':expiry);if(Number.isNaN(date.getTime())||date<new Date())throw new Error('COUPON_UNAVAILABLE')}
    if((await this.getUsed()).some(item=>String(item).toUpperCase()===normalized))throw new Error('COUPON_USED');
    const user=await currentUser();
    if(firebaseEnabled()&&user){try{await db.collection('users').doc(user.uid).collection('collectedCoupons').doc(normalized).set({code:normalized,collectedAt:Date.now()});return normalized}catch(error){}}
    const rows=read('msshop-collected-coupons',[]);if(!rows.includes(normalized))rows.push(normalized);write('msshop-collected-coupons',rows);return normalized;
  },
  async getUsed(){
    const user=await currentUser();
    if(firebaseEnabled()&&user){try{const snapshot=await db.collection('users').doc(user.uid).collection('usedCoupons').get();return [...new Set([...snapshot.docs.map(doc=>doc.id),...read('msshop-used-coupons',[])])]}catch(error){return read('msshop-used-coupons',[])}}
    return read('msshop-used-coupons',[]);
  },
  async markUsed(code){
    const normalized=String(code||'').trim().toUpperCase();if(!normalized)return false;
    const user=await currentUser();
    if(firebaseEnabled()&&user){try{await db.collection('users').doc(user.uid).collection('usedCoupons').doc(normalized).set({code:normalized,usedAt:Date.now()});return true}catch(error){}}
    const rows=read('msshop-used-coupons',[]);if(!rows.includes(normalized))rows.push(normalized);write('msshop-used-coupons',rows);return true;
  },
     async save(coupon,options={}){
    await requireAdmin();
    const code=String(coupon.code||'').trim().toUpperCase(),existingId=String(options.existingId||''),existingCode=String(options.existingCode||'').trim().toUpperCase();
    if(!code)throw new Error('COUPON_CODE_REQUIRED');
    if(code.includes('/'))throw new Error('COUPON_CODE_INVALID');
         const type=String(coupon.type||'percent').toLowerCase(),value=Number(coupon.value)||0,targetCustomerId=String(coupon.targetCustomerId||'').trim();
     const item={...coupon,id:code,code,type,value,discountPercent:type==='percent'?value:0,minSpend:Math.max(0,Number(coupon.minSpend??coupon.minOrder??coupon.minimumOrder??coupon.minimumOrderAmount)||0),isGift:Boolean(targetCustomerId),targetCustomerId:targetCustomerId||null,active:coupon.active!==false,enabled:coupon.active!==false};
    const localRows=read('msshop-coupons',[]),matchesCode=row=>String(row?.code||row?.id||'').trim().toUpperCase()===code;
    let firestoreDocs=[];
    if(firebaseEnabled()){
      const snapshot=await db.collection('coupons').get();
      firestoreDocs=snapshot.docs.map(doc=>({id:doc.id,...doc.data(),code:doc.data().code||doc.id}));
    }
         const hasDuplicate=rows=>{
       const matches=rows.filter(matchesCode);
       if(!matches.length)return false;
       const editingMatch=Boolean(existingId&&existingCode===code&&matches.some(row=>String(row.id||'')===existingId));
       return matches.some(row=>String(row.id||'')!==existingId)||!editingMatch;
     };
    if(hasDuplicate(firestoreDocs)||hasDuplicate(Array.isArray(localRows)?localRows:[])){
      const error=new Error('COUPON_CODE_EXISTS:'+code);error.code='COUPON_CODE_EXISTS';throw error;
    }
    if(firebaseEnabled()){
      const collection=db.collection('coupons'),reference=collection.doc(code),oldReference=existingId&&existingId!==code?collection.doc(existingId):null;
      await db.runTransaction(async transaction=>{
        const target=await transaction.get(reference);
        if(target.exists&&!(existingId===code&&existingCode===code)){
          const error=new Error('COUPON_CODE_EXISTS:'+code);error.code='COUPON_CODE_EXISTS';throw error;
        }
        transaction.set(reference,item);
        if(oldReference)transaction.delete(oldReference);
      });
    }
    const previous=Array.isArray(localRows)?localRows:[];
    const savedRows=previous.filter(row=>{
      if(existingId&&String(row.id||'')===existingId)return false;
      return !(existingCode===code&&String(row.code||row.id||'').trim().toUpperCase()===code&&previous.filter(matchesCode).length===1);
    });
         write('msshop-coupons',[item,...savedRows]);
     if(item.isGift&&firebaseEnabled()){
       const target=item.targetCustomerId.toLowerCase();
       try{
         let recipients=[];
         if(target.includes('@')){const snapshot=await db.collection('users').where('email','==',item.targetCustomerId).get();recipients=snapshot.docs.map(doc=>doc.id)}
         else recipients=[item.targetCustomerId];
         await Promise.all(recipients.map(uid=>db.collection('users').doc(uid).collection('collectedCoupons').doc(code).set({code,couponId:code,isGift:true,collectedAt:Date.now()})));
       }catch(error){console.warn('Gift coupon saved, but customer assignment could not be confirmed.',error)}
     }
     return item;
   },
  async remove(code){await requireAdmin();const normalized=String(code).trim().toUpperCase();if(firebaseEnabled())await db.collection('coupons').doc(normalized).delete();write('msshop-coupons',(await this.getAll()).filter(coupon=>String(coupon.code).toUpperCase()!==normalized))}
 };
const DIVISIONS={
 Dhaka:['Dhaka','Faridpur','Gazipur','Gopalganj','Kishoreganj','Madaripur','Manikganj','Munshiganj','Narayanganj','Narsingdi','Rajbari','Shariatpur','Tangail'],
 Chattogram:['Bandarban','Brahmanbaria','Chandpur','Chattogram','Cumilla','Cox’s Bazar','Feni','Khagrachhari','Lakshmipur','Noakhali','Rangamati'],
 Rajshahi:['Bogura','Joypurhat','Naogaon','Natore','Chapainawabganj','Pabna','Rajshahi','Sirajganj'],
 Khulna:['Bagerhat','Chuadanga','Jashore','Jhenaidah','Khulna','Kushtia','Magura','Meherpur','Narail','Satkhira'],
 Barishal:['Barguna','Barishal','Bhola','Jhalokati','Patuakhali','Pirojpur'],
 Rangpur:['Dinajpur','Gaibandha','Kurigram','Lalmonirhat','Nilphamari','Panchagarh','Rangpur','Thakurgaon'],
 Mymensingh:['Jamalpur','Mymensingh','Netrokona','Sherpur'],
 Sylhet:['Habiganj','Moulvibazar','Sunamganj','Sylhet']
};
const UPAZILAS={
 'Moulvibazar':['Barlekha','Juri','Kamalganj','Kulaura','Moulvibazar Sadar','Rajnagar','Sreemangal'],
 'Sylhet':['Balaganj','Beanibazar','Bishwanath','Companiganj','Fenchuganj','Golapganj','Gowainghat','Jaintiapur','Kanaighat','Osmani Nagar','South Surma','Sylhet Sadar','Zakiganj'],
 'Habiganj':['Ajmiriganj','Bahubal','Baniachang','Chunarughat','Habiganj Sadar','Lakhai','Madhabpur','Nabiganj','Shayestaganj'],
 'Sunamganj':['Bishwambharpur','Chhatak','Derai','Dharampasha','Dowarabazar','Jagannathpur','Jamalganj','Sullah','Sunamganj Sadar','Tahirpur'],
 'Dhaka':['Adabor','Badda','Banani','Bangshal','Cantonment','Dhanmondi','Gulshan','Jatrabari','Kafrul','Kalabagan','Keraniganj','Khilgaon','Lalbagh','Mirpur','Mohammadpur','Motijheel','Pallabi','Ramna','Savar','Tejgaon','Uttara'],
 'Chattogram':['Anwara','Boalkhali','Chandanaish','Fatikchhari','Hathazari','Lohagara','Mirsharai','Patiya','Rangunia','Raozan','Sandwip','Sitakunda'],
 'Cumilla':['Barura','Brahmanpara','Burichang','Chandina','Chauddagram','Cumilla Adarsha Sadar','Cumilla Sadar Dakshin','Daudkandi','Debidwar','Homna','Laksam','Meghna','Muradnagar','Nangalkot','Titas'],
 'Rajshahi':['Bagha','Bagmara','Charghat','Durgapur','Godagari','Mohanpur','Paba','Puthia','Tanore'],
 'Khulna':['Batiaghata','Dacope','Dumuria','Dighalia','Koyra','Paikgachha','Phultala','Rupsa','Terokhada'],
 'Barishal':['Agailjhara','Babuganj','Bakerganj','Banaripara','Gouranadi','Hizla','Mehendiganj','Muladi','Wazirpur'],
 'Rangpur':['Badarganj','Gangachara','Kaunia','Mithapukur','Pirgachha','Pirganj','Rangpur Sadar','Taraganj'],
 'Mymensingh':['Bhaluka','Dhobaura','Fulbaria','Gaffargaon','Gauripur','Haluaghat','Ishwarganj','Muktagachha','Nandail','Phulpur','Trishal']
};
const normalized=value=>String(value||'').trim().toLocaleLowerCase();
function selectorOptions(select,values,placeholder){const current=select.value;select.innerHTML=`<option value="">${placeholder}</option>`+values.map(value=>`<option value="${value.replace(/&/g,'&amp;').replace(/"/g,'&quot;')}">${value}</option>`).join('');if(values.includes(current))select.value=current}
const LocationService={
 divisions:Object.keys(DIVISIONS),
 getDistricts(division){return DIVISIONS[division]||[]},
 getUpazilas(district){return UPAZILAS[district]||[`${district} Sadar`]},
 bind(root,initial={}){
   if(!root)return null;
   const division=root.querySelector('[name="division"]'),district=root.querySelector('[name="district"]'),upazila=root.querySelector('[name="upazila"]');
   if(!division||!district||!upazila)return null;
   const refreshDistricts=()=>{selectorOptions(district,this.getDistricts(division.value),'Select district');refreshUpazilas()};
   const refreshUpazilas=()=>selectorOptions(upazila,district.value?this.getUpazilas(district.value):[],'Select thana / upazila');
   selectorOptions(division,this.divisions,'Select division');
   division.addEventListener('change',refreshDistricts);
   district.addEventListener('change',refreshUpazilas);
   if(initial.division&&this.divisions.includes(initial.division)){division.value=initial.division;refreshDistricts();if(initial.district&&this.getDistricts(initial.division).includes(initial.district)){district.value=initial.district;refreshUpazilas();if(initial.upazila)upazila.value=initial.upazila}}
   return{getValue:()=>({division:division.value,district:district.value,upazila:upazila.value}),onChange:handler=>{division.addEventListener('change',handler);district.addEventListener('change',handler);upazila.addEventListener('change',handler)}};
 },
   resolveDeliveryCharge(location={},settings={}){
    const division=String(location.division||''),district=String(location.district||''),upazila=String(location.upazila||location.thana||'');
    let rates=settings.deliveryRates||{};
    if(typeof rates==='string'){try{rates=JSON.parse(rates)}catch{rates={}}}
    const lookups=[`${division}|${district}|${upazila}`,`${division}|${district}`,district,division,'default'];
    for(const key of lookups){const value=Object.entries(rates).find(([name])=>normalized(name)===normalized(key))?.[1];if(value!==undefined&&Number.isFinite(Number(typeof value==='object'?value.charge:value)))return Number(typeof value==='object'?value.charge:value)}
    const areas=Array.isArray(settings.areas)?settings.areas:[];
    const area=areas.find(item=>normalized(item.division)===normalized(division)&&normalized(item.district)===normalized(district)&&normalized(item.upazila||item.thana)===normalized(upazila));
    if(area&&Number.isFinite(Number(area.charge)))return Number(area.charge);
    const delivery=settings.delivery&&typeof settings.delivery==='object'?settings.delivery:null;
    if(delivery){
      if(district&&normalized(district)===normalized(delivery.hz)&&Number.isFinite(Number(delivery.a)))return Number(delivery.a);
      if(division&&normalized(division)===normalized(delivery.hd)&&Number.isFinite(Number(delivery.b)))return Number(delivery.b);
      if(Number.isFinite(Number(delivery.c)))return Number(delivery.c);
    }
    if(division&&normalized(division)==='dhaka'&&settings.deliveryDhaka!==undefined)return Number(settings.deliveryDhaka)||0;
    if(division&&settings.deliveryOutside!==undefined)return Number(settings.deliveryOutside)||0;
    if(settings.defaultDelivery!==undefined)return Number(settings.defaultDelivery)||0;
    return 6.95;
  }
};
const profileFields=profile=>({name:String(profile.name||''),email:String(profile.email||''),phone:String(profile.phone||''),district:String(profile.district||''),address:String(profile.address||'')});
const UserService={
   async getProfile(){const user=await currentUser();if(firebaseEnabled()){if(!user)return{name:'',email:'',phone:''};const doc=await db.collection('users').doc(user.uid).get();return doc.exists?doc.data():{name:user.displayName||'',email:user.email||'',phone:''}}return read('msshop-profile',{name:'',email:'',phone:''})},
  async saveProfile(profile){const location={division:String(profile.division||''),district:String(profile.district||''),upazila:String(profile.upazila||'')},clean={...profileFields(profile),district:location.district,address:JSON.stringify(location),updatedAt:Date.now()};const user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set(clean,{merge:true});if(!firebaseEnabled()||user)write('msshop-profile',clean);return clean},
  async saveProfileDetails(profile){const user=await currentUser(),clean={...profileFields(profile),division:String(profile.division||''),district:String(profile.district||''),thana:String(profile.thana||''),address:String(profile.address||''),photo:String(profile.photo||''),cover:String(profile.cover||''),updatedAt:Date.now()};if(firebaseEnabled()&&user){clean.email=user.email||clean.email;await db.collection('users').doc(user.uid).set(clean,{merge:true})}if(!firebaseEnabled()||user)write('msshop-profile',{...(read('msshop-profile',{})),...clean});return clean},
     async getAddresses(){const user=await currentUser();if(firebaseEnabled()){if(!user)return[];const doc=await db.collection('users').doc(user.uid).get();return doc.exists&&Array.isArray(doc.data().addresses)?doc.data().addresses:[]}return read('msshop-addresses',[])},
   async replaceAddresses(addresses){const rows=Array.isArray(addresses)?addresses:[],user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set({addresses:rows,updatedAt:Date.now()},{merge:true});if(!firebaseEnabled()||user)write('msshop-addresses',rows);return rows},
   async upsertProfileAddress(profile={}){
     const user=await currentUser();let legacy={};
     if(typeof profile.address==='string'&&profile.address.trim().startsWith('{'))try{legacy=JSON.parse(profile.address)}catch{}
     const name=String(profile.name||'').trim(),division=String(profile.division||legacy.division||'').trim(),district=String(profile.district||legacy.district||'').trim(),sector=String(profile.sector||profile.thana||profile.upazila||legacy.sector||legacy.thana||legacy.upazila||'').trim(),detail=String(profile.detail||profile.address||profile.street||legacy.street||legacy.detail||'').trim();
     let phone=String(profile.phone||'').trim().replace(/[\s-]/g,'');phone=phone.replace(/^\+?88(?=01)/,'');
     if(!name||!/^01[3-9]\d{8}$/.test(phone)||!division||!district||!sector||!detail)return{saved:false,reason:'INCOMPLETE'};
     const savedProfile=await this.getProfile(),owner=user?.uid||'local',rows=await this.getAddresses();
           const profileAddressId=String(savedProfile.profileAddressId||'');
      let linkedIndex=profileAddressId?rows.findIndex(row=>String(row.id)===profileAddressId):-1;
      if(linkedIndex<0&&!profileAddressId)linkedIndex=rows.findIndex(row=>row.isProfileAddress===true||row.source==='profile');

     const linked=linkedIndex>=0?rows[linkedIndex]:null;
     let id=linked?.id||savedProfile.profileAddressId||`profile-${owner}`;
     if(!linked&&rows.some(row=>String(row.id)===String(id)))id=`profile-${owner}-${Date.now()}`;
     const isDefault=linked?Boolean(linked.default??linked.isDefault):!rows.some(row=>Boolean(row.default??row.isDefault));
     const item={...(linked||{}),id:String(id),source:'profile',isProfileAddress:true,label:'Home',type:'home',name,phone,division,district,area:sector,upazila:sector,city:sector,detail,street:detail,default:isDefault,isDefault};
     if(linkedIndex>=0)rows[linkedIndex]=item;else rows.push(item);
     await this.replaceAddresses(rows);
     await this.saveProfileAddressFields({profileAddressId:String(id)});
     return{saved:true,address:item};
   },
   async saveProfileAddressFields(fields={}){
     const user=await currentUser(),patch={...fields,updatedAt:Date.now()};
     if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set(patch,{merge:true});
     if(!firebaseEnabled()||user)write('msshop-profile',{...(await this.getProfile()),...patch});
     return true;
   },
   async syncProfileAddressFromBook(address={}){
           const profile=await this.getProfile(),id=String(address.id||''),linkedId=String(profile.profileAddressId||'');
      const isLinked=linkedId?linkedId===id:address.isProfileAddress===true||address.source==='profile';
      if(!id||!isLinked)return false;

     const sector=String(address.area||address.upazila||address.city||'').trim();
     return this.saveProfileAddressFields({profileAddressId:id,name:String(address.name||''),phone:String(address.phone||''),division:String(address.division||''),district:String(address.district||''),thana:sector,address:String(address.detail||address.street||'')});
   },
   async clearProfileAddressLink(address={}){
           const profile=await this.getProfile(),id=String(address.id||''),linkedId=String(profile.profileAddressId||'');
      const isLinked=linkedId?linkedId===id:address.isProfileAddress===true||address.source==='profile';
      if(!id||!isLinked)return false;

     return this.saveProfileAddressFields({profileAddressId:'',address:'',division:'',district:'',thana:''});
   },
   async saveAddress(address){let rows=await this.getAddresses();const item={...address,id:address.id||`address-${Date.now()}`};if(item.default)rows=rows.map(row=>({...row,default:false}));rows.push(item);const user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set({addresses:rows,updatedAt:Date.now()},{merge:true});if(!firebaseEnabled()||user)write('msshop-addresses',rows);return rows},
  async updateAddress(id,updates){let rows=(await this.getAddresses()).map(address=>address.id===id?{...address,...updates}:address);if(updates.default)rows=rows.map(address=>({...address,default:address.id===id}));const user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set({addresses:rows,updatedAt:Date.now()},{merge:true});if(!firebaseEnabled()||user)write('msshop-addresses',rows);return rows},
  async removeAddress(id){const rows=(await this.getAddresses()).filter(address=>address.id!==id),user=await currentUser();if(firebaseEnabled()&&user)await db.collection('users').doc(user.uid).set({addresses:rows,updatedAt:Date.now()},{merge:true});if(!firebaseEnabled()||user)write('msshop-addresses',rows);return rows},
   async getSecurityInfo(){const user=await currentUser();if(!user)throw new Error('AUTH_REQUIRED');return{email:user.email||'',emailVerified:Boolean(user.emailVerified),hasPasswordProvider:(user.providerData||[]).some(provider=>provider.providerId==='password')}},
  async changePassword(currentPassword,newPassword){const user=await currentUser();if(!user)throw new Error('AUTH_REQUIRED');if(!(user.providerData||[]).some(provider=>provider.providerId==='password'))throw new Error('PASSWORD_PROVIDER_REQUIRED');const credential=firebase.auth.EmailAuthProvider.credential(user.email,currentPassword);await user.reauthenticateWithCredential(credential);await user.updatePassword(newPassword);return true},
  async sendPasswordReset(){const user=await currentUser();if(!user||!user.email)throw new Error('AUTH_REQUIRED');await auth.sendPasswordResetEmail(user.email);return true},
  async sendVerificationEmail(){const user=await currentUser();if(!user)throw new Error('AUTH_REQUIRED');if(user.emailVerified)return true;await user.sendEmailVerification();return true},
  async getSettings(){return read('msshop-settings',{productUpdates:true,orderUpdates:true,offers:false})},
  async saveSettings(settings){return write('msshop-settings',settings)},
 async getStoreSettings(){if(firebaseEnabled()){const doc=await db.collection('settings').doc('site').get();return doc.exists?doc.data():{}}return read('msshop-store-settings',{})},
   async signOut(){if(firebaseEnabled()&&await currentUser())await auth.signOut();clearUserDataCache();return true}
 };
 window.ShopData={ProductService,CartService,WishlistService,OrderService,CouponService,UserService,LocationService,generateOrderId,read,write,money:value=>`$${Number(value).toFixed(2)}`,firebaseEnabled,isAdmin,currentUser,clearUserDataCache};
})();
