package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.MetodePembayaran;
import com.umkm.kasir.model.StatusPesanan;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Satu baris riwayat pesanan kasir")
public record RiwayatKasirItem(
        @Schema(description = "ID pesanan", example = "1") Long id,
        @Schema(description = "Kode pesanan", example = "ORD-20261219-A1B2C3") String kodePesanan,
        @Schema(description = "Nama pelanggan", example = "Budi") String namaPelanggan,
        @Schema(description = "Status pesanan", example = "SELESAI") StatusPesanan status,
        @Schema(description = "Total bayar", example = "86378") long total,
        @Schema(description = "Metode pembayaran bila sudah dibayar", example = "TUNAI")
        MetodePembayaran metodeBayar,
        @Schema(description = "Waktu pesanan dibuat (WITA)", example = "2026-12-19T08:00:00")
        LocalDateTime waktuDibuat,
        @Schema(description = "Waktu bayar bila sudah dibayar (WITA)", example = "2026-12-19T08:15:00")
        LocalDateTime waktuBayar) {
}
