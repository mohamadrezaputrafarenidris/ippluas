package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.MetodePembayaran;
import com.umkm.kasir.model.Pembayaran;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Data pembayaran")
public record PembayaranResponse(
        @Schema(description = "ID pembayaran", example = "1") Long id,
        @Schema(description = "ID pesanan", example = "1") Long pesananId,
        @Schema(description = "ID kasir", example = "2") Long kasirId,
        @Schema(description = "Metode pembayaran", example = "TUNAI") MetodePembayaran metode,
        @Schema(description = "Nominal diterima", example = "100000") long nominalDiterima,
        @Schema(description = "Kembalian", example = "13622") long kembalian,
        @Schema(description = "Waktu bayar (WITA)", example = "2026-12-19T08:15:00") LocalDateTime waktuBayar) {

    public static PembayaranResponse dari(Pembayaran pembayaran) {
        return new PembayaranResponse(pembayaran.getId(), pembayaran.getPesananId(), pembayaran.getKasirId(),
                pembayaran.getMetode(), pembayaran.getNominalDiterima(), pembayaran.getKembalian(),
                pembayaran.getWaktuBayar());
    }
}
