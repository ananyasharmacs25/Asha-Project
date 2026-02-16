import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth"; // Ye line add ki hai

const firebaseConfig = {
  apiKey: "AIzaSyAB17p_tH_vvm3iY25_4xluy17cuKoLjk4",
  authDomain: "asha-app-646a4.firebaseapp.com",
  projectId: "asha-app-646a4",
  storageBucket: "asha-app-646a4.firebasestorage.app",
  messagingSenderId: "363114154459",
  appId: "1:363114154459:web:6dc8462c87bee9715afffe",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app); // Ise export karna zaroori hai