import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // 1. Added Auth import

const firebaseConfig = {
  apiKey: "AIzaSyC-Q1BWFm9MEeU25yDQ6VHMQucyBVk9J1g",
  authDomain: "inventory-manager-e6d64.firebaseapp.com",
  projectId: "inventory-manager-e6d64",
  storageBucket: "inventory-manager-e6d64.firebasestorage.app",
  messagingSenderId: "1044135844459",
  appId: "1:1044135844459:web:b2ac97d48b6c8c882b6f2e",
  measurementId: "G-6CZP3DGF4B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// 2. Initialize and EXPORT the database connection
export const db = getFirestore(app);

// 3. Initialize and EXPORT the Auth connection
export const auth = getAuth(app);