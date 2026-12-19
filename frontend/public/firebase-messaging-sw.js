// importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js")
// importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js")

// // Isi nilai ini sama dengan konfigurasi Firebase Web App Anda.
// // Biarkan kosong bila FCM belum dipakai; service worker tidak akan aktif.
// const firebaseConfig = {
//   apiKey: "AIzaSyDB5CZph0a1sY7kYP3_2UXFbiPlC-pwSaU",
//   authDomain: "rm-sidu.firebaseapp.com",
//   projectId: "rm-sidu",
//   storageBucket: "rm-sidu.firebasestorage.app",
//   messagingSenderId: "273748837495",
//   appId: "1:273748837495:web:0fcff47f30f0266b06b272",
// }

// if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "ISI_API_KEY") {
//   firebase.initializeApp(firebaseConfig)
//   const messaging = firebase.messaging()
//   messaging.onBackgroundMessage((payload) => {
//     const judul = payload?.notification?.title || "RM SIDU"
//     const opsi = {
//       body: payload?.notification?.body || "",
//       icon: "/vite.svg",
//     }
//     self.registration.showNotification(judul, opsi)
//   })

//   messaging.onBackgroundMessage((payload) => {
//   console.log("[SW] background payload:", payload)
//   const judul = payload?.notification?.title || payload?.data?.judul || "RM SIDU"
//   const opsi = {
//     body: payload?.notification?.body || payload?.data?.pesan || "",
//     icon: "/vite.svg",
//   }
//   self.registration.showNotification(judul, opsi)
// })
// }

importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js")
importScripts("https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js")

const firebaseConfig = {
  apiKey: "AIzaSyDB5CZph0a1sY7kYP3_2UXFbiPlC-pwSaU",
  authDomain: "rm-sidu.firebaseapp.com",
  projectId: "rm-sidu",
  storageBucket: "rm-sidu.firebasestorage.app",
  messagingSenderId: "273748837495",
  appId: "1:273748837495:web:0fcff47f30f0266b06b272",
}

if (firebaseConfig.apiKey && firebaseConfig.apiKey !== "ISI_API_KEY") {
  firebase.initializeApp(firebaseConfig)
  console.log("[SW] Firebase initialized")

  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    console.log("[SW] background payload:", payload)
    const judul =
      payload?.notification?.title ||
      payload?.data?.judul ||
      "RM SIDU"
    const isi =
      payload?.notification?.body ||
      payload?.data?.pesan ||
      ""
    self.registration.showNotification(judul, {
      body: isi,
      icon: "/vite.svg",
    })
  })}