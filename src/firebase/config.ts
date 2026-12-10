// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC4m_SDhPTQFOOKk_Te9NHPI-qWgq7Yyxs",
  authDomain: "cis437cloudproject.firebaseapp.com",
  projectId: "cis437cloudproject",
  storageBucket: "cis437cloudproject.firebasestorage.app",
  messagingSenderId: "49770211649",
  appId: "1:49770211649:web:61819119242921a4e019c0",
  measurementId: "G-EXLBX93XSW"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app)
export const db = getFirestore(app)