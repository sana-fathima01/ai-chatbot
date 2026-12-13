import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDUVAY22Jmi22E6p83efCxd1JoX2jRJU48",
  authDomain: "ai-chatbot-edfa1.firebaseapp.com",
  projectId: "ai-chatbot-edfa1",
  storageBucket: "ai-chatbot-edfa1.firebasestorage.app",
  messagingSenderId: "386526237583",
  appId: "1:386526237583:web:423e650a3398f4e88871fa",
  measurementId: "G-LRR1KY6S5L",
};

export const auth = getAuth(initializeApp(firebaseConfig));
