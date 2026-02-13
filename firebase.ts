
import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBDglCGFP7PiG7QyiZQe5vd7orF_CDJn0g",
  authDomain: "capex-eng.firebaseapp.com",
  projectId: "capex-eng",
  storageBucket: "capex-eng.firebasestorage.app",
  messagingSenderId: "934209247400",
  appId: "1:934209247400:web:3737e8336be898b806ca9d",
  measurementId: "G-DMRBN3Y39C"
};

// 1. Inicializa o App do Firebase primeiro
const app = initializeApp(firebaseConfig);

// 2. Inicializa o Firestore vinculado ao app criado
// A configuração de Long Polling é essencial para redes que bloqueiam gRPC/WebSockets
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  }),
  experimentalForceLongPolling: true
});
