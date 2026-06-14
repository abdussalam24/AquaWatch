import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

// ─── Firebase Web SDK config ─────────────────────────────────────────────────
// Get these values from:
//   Firebase Console → Project Settings → General → Your Apps → (Web App)
// The projectId and databaseURL below are already correct for this project.
// Fill in the remaining fields (apiKey, authDomain, storageBucket,
// messagingSenderId, appId) from the Firebase Console.
// ─────────────────────────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyCVn9dWIRXC-PgzN31xESAFYu4dsYaRT0c",
  authDomain: "fyp-water-monitoring-system.firebaseapp.com",
  databaseURL: "https://fyp-water-monitoring-system-default-rtdb.firebaseio.com",
  projectId: "fyp-water-monitoring-system",
  storageBucket: "fyp-water-monitoring-system.firebasestorage.app",
  messagingSenderId: "1063084350710",
  appId: "1:1063084350710:web:c2b90bcd3d11c6bb5820d7"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
