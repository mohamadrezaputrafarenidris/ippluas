package com.umkm.kasir.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Tiap 1 menit (dapat diatur lewat app.scheduler.kedaluwarsa-ms) membatalkan pesanan
 * MENUNGGU_BAYAR yang sudah lewat 30 menit.
 */
@Component
public class PesananKedaluwarsaScheduler {

    private static final Logger log = LoggerFactory.getLogger(PesananKedaluwarsaScheduler.class);

    private final PesananService pesananService;

    public PesananKedaluwarsaScheduler(PesananService pesananService) {
        this.pesananService = pesananService;
    }

    @Scheduled(fixedDelayString = "${app.scheduler.kedaluwarsa-ms:60000}",
            initialDelayString = "${app.scheduler.kedaluwarsa-ms:60000}")
    public void jalankan() {
        try {
            int jumlah = pesananService.kedaluwarsakan();
            if (jumlah > 0) {
                log.info("{} pesanan kedaluwarsa otomatis dibatalkan.", jumlah);
            }
        } catch (Exception ex) {
            log.error("Gagal memproses pesanan kedaluwarsa: {}", ex.getMessage(), ex);
        }
    }
}
