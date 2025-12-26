import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";


const firebaseConfig = {
  apiKey: "AIzaSyBoocDMfPtlu8BiRh46ezKy-zFfAO1tHCk",
  authDomain: "todo-firebase-36b33.firebaseapp.com",
  projectId: "todo-firebase-36b33",
  storageBucket: "todo-firebase-36b33.firebasestorage.app",
  messagingSenderId: "736528345954",
  appId: "1:736528345954:web:db96026cd4691a35f05a3b"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);