package com.umkm.kasir.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import com.umkm.kasir.notifikasi.FirebaseClient;
import com.umkm.kasir.notifikasi.FirebaseClientImpl;
import com.umkm.kasir.notifikasi.NoOpFirebaseClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.io.File;
import java.io.FileInputStream;
import java.io.InputStream;

/**
 * Memilih implementasi FirebaseClient:
 * - FirebaseClientImpl bila file kredensial service account ada (path dari FIREBASE_CREDENTIALS_PATH),
 * - NoOpFirebaseClient bila kredensial kosong, tidak ditemukan, atau gagal dimuat.
 */
@Configuration
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    @Bean
    public FirebaseClient firebaseClient(
            @Value("${app.firebase.credentials-path:}") String credentialsPath) {
        if (credentialsPath == null || credentialsPath.isBlank()) {
            log.info("FIREBASE_CREDENTIALS_PATH kosong. Memakai NoOpFirebaseClient (hanya log).");
            return new NoOpFirebaseClient();
        }
        File fileKredensial = new File(credentialsPath);
        if (!fileKredensial.isFile()) {
            log.warn("File kredensial Firebase tidak ditemukan di '{}'. Memakai NoOpFirebaseClient (hanya log).",
                    credentialsPath);
            return new NoOpFirebaseClient();
        }
        try {
            if (FirebaseApp.getApps().isEmpty()) {
                try (InputStream input = new FileInputStream(fileKredensial)) {
                    FirebaseOptions options = FirebaseOptions.builder()
                            .setCredentials(GoogleCredentials.fromStream(input))
                            .build();
                    FirebaseApp.initializeApp(options);
                }
            }
            log.info("Firebase Admin SDK aktif. Notifikasi dikirim lewat FCM.");
            return new FirebaseClientImpl(FirebaseMessaging.getInstance());
        } catch (Exception ex) {
            log.error("Gagal memuat kredensial Firebase ({}). Memakai NoOpFirebaseClient (hanya log).",
                    ex.getMessage());
            return new NoOpFirebaseClient();
        }
    }
}
