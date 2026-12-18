package com.umkm.kasir.event;

import java.time.LocalDateTime;

/**
 * Peristiwa pesanan dibuat. Dikirim setelah commit transaksi.
 */
public record PesananDibuatEvent(Long pesananId, String kodePesanan, Long pelangganId, LocalDateTime batasBayar) {
}
