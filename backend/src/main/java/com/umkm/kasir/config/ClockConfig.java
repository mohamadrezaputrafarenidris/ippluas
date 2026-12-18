package com.umkm.kasir.config;

import com.umkm.kasir.AturanBisnis;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/**
 * Semua nilai waktu di aplikasi diambil dari bean Clock ini (zona Asia/Makassar).
 * Dilarang memakai LocalDateTime.now() atau Instant.now() langsung.
 */
@Configuration
public class ClockConfig {

    @Bean
    public Clock clock() {
        return Clock.system(ZoneId.of(AturanBisnis.ZONA_WAKTU));
    }
}
