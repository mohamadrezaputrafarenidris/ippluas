package com.umkm.kasir.notifikasi;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/**
 * Dipakai bila kredensial Firebase tidak tersedia: tidak mengirim apa pun, hanya mencatat log.
 */
public class NoOpFirebaseClient implements FirebaseClient {

    private static final Logger log = LoggerFactory.getLogger(NoOpFirebaseClient.class);

    @Override
    public void kirimNotifikasi(String fcmToken, String judul, String pesan) {
        log.info("[NoOp FCM] Notifikasi ke token {}: {} - {}", samarkanToken(fcmToken), judul, pesan);
    }

    private static String samarkanToken(String token) {
        if (token == null || token.length() <= 8) {
            return "***";
        }
        return token.substring(0, 4) + "..." + token.substring(token.length() - 4);
    }
}
