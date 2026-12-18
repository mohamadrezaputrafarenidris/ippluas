package com.umkm.kasir.notifikasi;

import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.Notification;

/**
 * Pengiriman notifikasi FCM lewat Firebase Admin SDK.
 */
public class FirebaseClientImpl implements FirebaseClient {

    private final FirebaseMessaging messaging;

    public FirebaseClientImpl(FirebaseMessaging messaging) {
        this.messaging = messaging;
    }

    @Override
    public void kirimNotifikasi(String fcmToken, String judul, String pesan) {
        Message message = Message.builder()
                .setToken(fcmToken)
                .setNotification(Notification.builder().setTitle(judul).setBody(pesan).build())
                .putData("judul", judul)
                .putData("pesan", pesan)
                .build();
        try {
            messaging.send(message);
        } catch (FirebaseMessagingException ex) {
            throw new IllegalStateException("Gagal mengirim FCM: " + ex.getMessage(), ex);
        }
    }
}
