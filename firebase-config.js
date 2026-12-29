/**
 * Configuración de Firebase Realtime Database (SDK v10 modular).
 * Sustituye los placeholders con los valores reales de tu proyecto en:
 * Firebase Console → Configuración del proyecto → Tus apps → App web.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyBjjByfkRS1VV5XDWtJJ2ZCryPAuiJ5UM0",
  authDomain: "quien-sabe-mas-6c3b1.firebaseapp.com",
  databaseURL: "https://quien-sabe-mas-6c3b1-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "quien-sabe-mas-6c3b1",
  storageBucket: "quien-sabe-mas-6c3b1.firebasestorage.app",
  messagingSenderId: "1022466116529",
  appId: "1:1022466116529:web:318124a023dd8542534b90"
};

/**
 * Verifica si las credenciales ya fueron reemplazadas para mostrar
 * una guía clara en pantalla en lugar de fallar en silencio.
 */
export function isFirebaseConfigured() {
  const required = ["apiKey", "databaseURL", "projectId", "appId"];
  return required.every((key) => {
    const val = firebaseConfig[key];
    return (
      typeof val === "string" &&
      val.trim().length > 0 &&
      !val.includes("PEGA_AQUI") &&
      !val.includes("tu-proyecto")
    );
  });
}
