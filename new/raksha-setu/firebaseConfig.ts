import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDqYfs5K6gS5xD5o3DIAKGit_7l0FkFLMg",
  authDomain: "raksha-setu-f7f33.firebaseapp.com",
  databaseURL: "https://raksha-setu-f7f33-default-rtdb.firebaseio.com",
  projectId: "raksha-setu-f7f33",
  storageBucket: "raksha-setu-f7f33.firebasestorage.app",
  messagingSenderId: "432858488620",
  appId: "1:432858488620:web:cb65933a8a19e418b31689",
  measurementId: "G-69XH6ED6JN"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
