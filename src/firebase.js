import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const app = initializeApp({
  apiKey: "AIzaSyDHvYbvn4hMtuunx5z6LDBZKYHRWxOAuZ4",
  authDomain: "tp6-vuejs-9968a.firebaseapp.com",
  projectId: "tp6-vuejs-9968a",
  storageBucket: "tp6-vuejs-9968a.firebasestorage.app",
  messagingSenderId: "79444709163",
  appId: "1:79444709163:web:57c0752bf1916cbd5fff6e"
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const DOMAIN = "uca.ac.ma";
