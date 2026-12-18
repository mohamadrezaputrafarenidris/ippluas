package com.umkm.kasir.event;

/**
 * Peristiwa pesanan dibatalkan (oleh pelanggan, kasir, atau kedaluwarsa). Dikirim setelah commit transaksi.
 */
public record PesananDibatalkanEvent(Long pesananId, String kodePesanan, Long pelangganId) {
}
