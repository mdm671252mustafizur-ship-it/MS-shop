// Firebase web app configuration (public client settings).
window.MS_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCqVEtWFQ2cAgM89b8QRW1S1gXzosm1GFA",
  authDomain: "my-shop-a5466.firebaseapp.com",
  projectId: "my-shop-a5466",
  storageBucket: "my-shop-a5466.firebasestorage.app",
  messagingSenderId: "439477324807",
  appId: "1:439477324807:web:ba1c17cc72b1dc55c66ea2",
    measurementId: "G-Y0GXESYBXM"
};

try {
  if (window.firebase && window.MS_FIREBASE_CONFIG.apiKey && !window.MS_FIREBASE_CONFIG.apiKey.startsWith("YOUR_")) {
    if (!firebase.apps.length) firebase.initializeApp(window.MS_FIREBASE_CONFIG);
    try {
      if (typeof firebase.appCheck === "function" && firebase.appCheck.ReCaptchaEnterpriseProvider) {
        const appCheck = firebase.appCheck();
        const activation = appCheck.activate(
          new firebase.appCheck.ReCaptchaEnterpriseProvider("6Lfvxz8uAAAAAKpPO0h1disbtt4xF8LqbLu6l5HE"),
          true
        );
        activation?.catch?.(error => console.warn("Firebase App Check activation failed.", error));
      }
    } catch (error) {
      console.warn("Firebase App Check is unavailable.", error);
    }
  }
} catch (error) {
  console.warn("Firebase initialization failed.", error);
}

