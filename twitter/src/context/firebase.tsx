
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// keep your credentials 
const firebaseConfig = {

  apiKey: "AIzaSyAOW01eZzeg91mJNCKsZIBC1VGEjDsSOeY",

  authDomain: "twitter2-dac89.firebaseapp.com",

  projectId: "twitter2-dac89",

  storageBucket: "twitter2-dac89.firebasestorage.app",

  messagingSenderId: "240168217874",

  appId: "1:240168217874:web:3fe432c8bdba9b6152d7cb",

  measurementId: "G-FSTHRFDEQN"

};


const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;