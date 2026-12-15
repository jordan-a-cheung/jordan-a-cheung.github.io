import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO 1a: import getFirestore from "firebase/firestore"
import { firebaseConfig } from "./firebaseConfig";
import { getFirestore } from "firebase/firestore";

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Get and export a reference to the Firebase Authentication service
export const auth = getAuth(app);

// TODO 1b: get and export a reference to the Cloud Firestore database, named db
export const db = getFirestore(app);