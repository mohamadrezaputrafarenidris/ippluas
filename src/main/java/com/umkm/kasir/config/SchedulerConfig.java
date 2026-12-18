package com.umkm.kasir.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * Mengaktifkan scheduler (pembatalan otomatis pesanan kedaluwarsa) dan eksekusi asinkron
 * (pengiriman notifikasi FCM setelah commit).
 */
@Configuration
@EnableScheduling
@EnableAsync
public class SchedulerConfig {
}
