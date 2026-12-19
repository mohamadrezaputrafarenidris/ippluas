import { initializeApp, getApps } from "firebase/app"
import { getMessaging, getToken, onMessage } from "firebase/messaging"
import { toast } from "sonner"
import { perbaruiFcmToken } from "@/api/auth"

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const vapidKey = import.meta.env.VITE_FIREBASE_VAPID_KEY

function envLengkap(): boolean {
  return Boolean(
    config.apiKey &&
      config.authDomain &&
      config.projectId &&
      config.messagingSenderId &&
      config.appId &&
      vapidKey,
  )
}

export function fcmAktif(): boolean {
  return envLengkap() && "Notification" in window && "serviceWorker" in navigator
}

export async function daftarFcmToken(): Promise<string | null> {
  if (!fcmAktif()) return null

  try {
    const app = getApps().length ? getApps()[0] : initializeApp(config)
    const messaging = getMessaging(app)

    const izin = await Notification.requestPermission()
    if (izin !== "granted") return null

    // Daftarkan service worker bila belum ada
    await navigator.serviceWorker.register("/firebase-messaging-sw.js")

    // Tunggu sampai service worker benar-benar aktif/ready
    const registration = await navigator.serviceWorker.ready

    const token = await getToken(messaging, {
      vapidKey,
      serviceWorkerRegistration: registration,
    })

    if (!token) return null

    await perbaruiFcmToken(token)
    return token
  } catch (error) {
    console.warn("Gagal mendaftarkan token FCM:", error)
    return null
  }
}

export function pasangListenerPesan(): () => void {
  if (!fcmAktif()) return () => {}

  try {
    const app = getApps().length ? getApps()[0] : initializeApp(config)
    const messaging = getMessaging(app)

    return onMessage(messaging, (payload) => {
      const judul =
        payload.notification?.title ||
        payload.data?.judul ||
        "RM SIDU"
      const isi =
        payload.notification?.body ||
        payload.data?.pesan ||
        ""

      toast(judul, { description: isi })
    })
  } catch (error) {
    console.warn("Gagal memasang listener FCM:", error)
    return () => {}
  }}