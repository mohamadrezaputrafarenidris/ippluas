package com.umkm.kasir.event;

/**
 * Peristiwa pesanan selesai dibayar. Dikirim setelah commit transaksi.
 */
public record PesananSelesaiEvent(Long pesananId, String kodePesanan, Long pelangganId, long poinDidapat) {
}
