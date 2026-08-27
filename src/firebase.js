import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC6NkgI7oW6HoukYOMcJ6SQJdinSV7_e9E",
  authDomain: "matchmaking-app-a18b4.firebaseapp.com",
  projectId: "matchmaking-app-a18b4",
  storageBucket: "matchmaking-app-a18b4.firebasestorage.app",
  messagingSenderId: "113280989907",
  appId: "1:113280989907:web:6cc58d91b9ed0abd50b226",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);