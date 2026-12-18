package com.umkm.kasir.notifikasi;

/**
 * Abstraksi pengiriman notifikasi push (FCM) agar mudah diganti saat pengujian.
 */
public interface FirebaseClient {

    /**
     * Kirim notifikasi ke satu token FCM. Melempar exception bila pengiriman gagal.
     */
    void kirimNotifikasi(String fcmToken, String judul, String pesan);
}
