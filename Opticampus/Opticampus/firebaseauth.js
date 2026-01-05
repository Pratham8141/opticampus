// firebase-config.js 
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js"; 
import { getAuth } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-auth.js"; 
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// TODO: Replace this with your Firebase config 
const firebaseConfig = {
    apiKey: "AIzaSyDBZ83dGcHp8yStfw6SfWMtuXIGYiJNUIc",
    authDomain: "opticampus-bee91.firebaseapp.com",
    projectId: "opticampus-bee91",
    storageBucket: "opticampus-bee91.firebasestorage.app",
    messagingSenderId: "427085791276",
    appId: "1:427085791276:web:4ff5636180afc520941189",
    measurementId: "G-3R38ECXEK1"
  };

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app); export const db = getFirestore(app);