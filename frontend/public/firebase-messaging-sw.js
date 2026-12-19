importScripts("https://www.gstatic.com/firebasejs/11.0.0/firebase-app-compat.js")
importScripts("https://www.gstatic.com/firebasejs/11.0.0/firebase-messaging-compat.js")

// Isi nilai ini sama dengan konfigurasi Firebase Web App Anda.
// Biarkan kosong bila FCM belum dipakai; service worker tidak akan aktif.
const firebaseConfig = {
  apiKey: "ISI_API_KEY",
  authDomain: "ISI_AUTH_DOMAIN",
  projectId: "ISI_PROJECT_ID",
  storageBucket: "ISI_STORAGE_BUCKET",
  messagingSenderId: "ISI_MESSAGING_SENDER_ID",
  appId: "ISI_APP_ID",
}

if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "ISI_API_KEY") {
  firebase.initializeApp(firebaseConfig)
  const messaging = firebase.messaging()
  messaging.onBackgroundMessage((payload) => {
    const judul = payload?.notification?.title || "RM SIDU"
    const opsi = {
      body: payload?.notification?.body || "",
      icon: "/vite.svg",
    }
    self.registration.showNotification(judul, opsi)
  })
}
