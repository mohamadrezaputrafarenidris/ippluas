package com.umkm.kasir.notifikasi;

import com.umkm.kasir.event.PesananDibatalkanEvent;
import com.umkm.kasir.event.PesananDibuatEvent;
import com.umkm.kasir.event.PesananSelesaiEvent;
import com.umkm.kasir.service.NotifikasiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Listener event pesanan: notifikasi dikirim SETELAH transaksi commit dan secara asinkron.
 * Kegagalan pengiriman hanya dicatat di log dan tidak memengaruhi pesanan.
 */
@Component
public class NotifikasiListener {

    private static final Logger log = LoggerFactory.getLogger(NotifikasiListener.class);

    private final NotifikasiService notifikasiService;

    public NotifikasiListener(NotifikasiService notifikasiService) {
        this.notifikasiService = notifikasiService;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void saatPesananDibuat(PesananDibuatEvent event) {
        try {
            notifikasiService.kirimPesananDibuat(event);
        } catch (Exception ex) {
            log.warn("Gagal memproses notifikasi pesanan dibuat {}: {}", event.kodePesanan(), ex.getMessage());
        }
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void saatPesananSelesai(PesananSelesaiEvent event) {
        try {
            notifikasiService.kirimPesananSelesai(event);
        } catch (Exception ex) {
            log.warn("Gagal memproses notifikasi pesanan selesai {}: {}", event.kodePesanan(), ex.getMessage());
        }
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void saatPesananDibatalkan(PesananDibatalkanEvent event) {
        try {
            notifikasiService.kirimPesananDibatalkan(event);
        } catch (Exception ex) {
            log.warn("Gagal memproses notifikasi pesanan dibatalkan {}: {}", event.kodePesanan(), ex.getMessage());
        }
    }
}
