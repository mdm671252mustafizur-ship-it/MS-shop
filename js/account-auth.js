const firebaseConfig = window.MS_FIREBASE_CONFIG;
const REDIRECT_AFTER_LOGIN = "index.html";

const $ = id => document.getElementById(id);
const configured = !firebaseConfig.apiKey.startsWith("YOUR_");
let auth = null, db = null;
if (configured && window.firebase) {
  firebase.initializeApp(firebaseConfig);
  auth = firebase.auth();
  db = firebase.firestore();
  window.ShopFirebase = { auth, db };
}

function show(text, type){ const m=$("msg"); m.className="msg"; void m.offsetWidth; m.textContent=text; m.className="msg "+type; }
function clear(){ $("msg").className="msg"; }
function busy(btn,on){ btn.disabled=on; }

function tab(which){
  const up = which==="up";
  $("v-in").hidden = up; $("v-up").hidden = !up;
  document.querySelector(".tabs").classList.toggle("up", up);
  $("t-in").setAttribute("aria-selected", String(!up));
  $("t-up").setAttribute("aria-selected", String(up));
  clear();
}
$("t-in").onclick=()=>tab("in");
$("t-up").onclick=()=>tab("up");

document.querySelectorAll("[data-eye]").forEach(b=>{
  b.onclick=()=>{ const i=$(b.dataset.eye); const h=i.type==="password"; i.type=h?"text":"password"; b.textContent=h?"Hide":"Show"; };
});

function friendly(e){
  const m = {
    "auth/invalid-credential":"Email or password is wrong. Check both and try again.",
    "auth/wrong-password":"Email or password is wrong. Check both and try again.",
    "auth/user-not-found":"No account uses this email. Create an account first.",
    "auth/email-already-in-use":"This email already has an account. Sign in instead.",
    "auth/weak-password":"Use a password with at least 8 characters.",
    "auth/invalid-email":"Enter a valid email address.",
    "auth/too-many-requests":"Too many attempts. Wait a few minutes and try again.",
    "auth/popup-closed-by-user":"The Google window was closed before finishing."
  };
  return m[e.code] || "Something went wrong. Try again.";
}
function needConfig(){ show("Add your Firebase config in the script to turn on sign in. The form is ready.", "err"); }

$("up-pass").addEventListener("input", () => {
  const v=$("up-pass").value; let s=0;
  if(v.length>=8) s++; if(/[A-Z]/.test(v)&&/[a-z]/.test(v)) s++; if(/\d/.test(v)) s++; if(/[^A-Za-z0-9]/.test(v)) s++;
  const lv=[["","0%","var(--err)"],["Weak","25%","var(--err)"],["Fair","50%","var(--y)"],["Good","75%","var(--t)"],["Strong","100%","var(--ok)"]][v?s||1:0];
  $("m-txt").textContent=lv[0]; $("m-bar").style.width=lv[1]; $("m-bar").style.background=lv[2];
});

$("b-in").onclick = async () => {
  clear();
  const email=$("in-email").value.trim(), pass=$("in-pass").value;
  if(!email||!pass) return show("Enter your email and password.","err");
  if(!auth) return needConfig();
  busy($("b-in"),true);
  try{ await auth.signInWithEmailAndPassword(email,pass); location.href = REDIRECT_AFTER_LOGIN; }
  catch(e){ show(friendly(e),"err"); }
  busy($("b-in"),false);
};

$("g-in").onclick = async () => {
  clear();
  if(!auth) return needConfig();
  try{
    const r = await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
    if(r.additionalUserInfo.isNewUser){
      await db.collection("users").doc(r.user.uid).set({ name: r.user.displayName || "", phone: "", email: r.user.email || "", updatedAt: Date.now() });
    }
    location.href = REDIRECT_AFTER_LOGIN;
  }catch(e){ show(friendly(e),"err"); }
};

$("forgot").onclick = async () => {
  clear();
  const email=$("in-email").value.trim();
  if(!email) return show("Type your email above, then tap Forgot password.","err");
  if(!auth) return needConfig();
  try{ await auth.sendPasswordResetEmail(email); show("Reset link sent. Check your inbox.","ok"); }
  catch(e){ show(friendly(e),"err"); }
};

$("b-up").onclick = async () => {
  clear();
  const name=$("up-name").value.trim(), phone=$("up-phone").value.trim(),
        email=$("up-email").value.trim(), p1=$("up-pass").value, p2=$("up-pass2").value;
  if(name.length<2) return show("Enter your full name.","err");
  if(!/^(\+?88)?01[3-9]\d{8}$/.test(phone)) return show("Enter a valid Bangladeshi phone number, like 01XXXXXXXXX.","err");
  if(!/^\S+@\S+\.\S+$/.test(email)) return show("Enter a valid email address.","err");
  if(p1.length<8) return show("Use a password with at least 8 characters.","err");
  if(p1!==p2) return show("The two passwords do not match.","err");
  if(!$("up-terms").checked) return show("Tick the box to accept the Terms & Conditions.","err");
  if(!auth) return needConfig();
  busy($("b-up"),true);
  try{
    const c = await auth.createUserWithEmailAndPassword(email,p1);
    await db.collection("users").doc(c.user.uid).set({ name, phone, email, updatedAt: Date.now() });
    await c.user.sendEmailVerification();
    show("Account created. We sent a verification link to your email.","ok");
    setTimeout(()=>{ location.href = REDIRECT_AFTER_LOGIN; }, 2500);
  }catch(e){ show(friendly(e),"err"); }
  busy($("b-up"),false);
};