// src/lib/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth, setPersistence, browserSessionPersistence } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage"; // Optional: for file storage

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDeeBbku7W1DVDO7zWzct8MwazGwhsDpu4",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "finance-dashboard-13874.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "finance-dashboard-13874",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "finance-dashboard-13874.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "33744613350",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:33744613350:web:38ac0e4cbf550232dab027",
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Set session persistence (user logs out when browser closes)
setPersistence(auth, browserSessionPersistence)
  .then(() => {
    console.log("Firebase auth set to session persistence");
  })
  .catch((error) => {
    console.error("Error setting auth persistence:", error);
  });

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

// Initialize Firebase Storage (optional)
export const storage = getStorage(app);

export default app;