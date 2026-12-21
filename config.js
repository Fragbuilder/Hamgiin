// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB3TVXAR_rK5OCMQFD0_nuxAkBCeOtHtyE",
  authDomain: "hamgiin-b84c2.firebaseapp.com",
  projectId: "hamgiin-b84c2",
  storageBucket: "hamgiin-b84c2.firebasestorage.app",
  messagingSenderId: "544667179966",
  appId: "1:544667179966:web:af341c9c5bb8f30fbfb7ef",
  measurementId: "G-13YLTWCG8L"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);