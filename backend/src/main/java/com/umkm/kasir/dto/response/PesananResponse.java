package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.StatusPesanan;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Data pesanan")
public record PesananResponse(
        @Schema(description = "ID pesanan", example = "1") Long id,
        @Schema(description = "Kode pesanan", example = "ORD-20261219-A1B2C3") String kodePesanan,
        @Schema(description = "ID pelanggan", example = "1") Long pelangganId,
        @Schema(description = "Status pesanan", example = "MENUNGGU_BAYAR") StatusPesanan status,
        @Schema(description = "Subtotal setelah diskon grosir", example = "87250") long subtotal,
        @Schema(description = "Diskon promo", example = "8725") long diskon,
        @Schema(description = "Pajak", example = "7853") long pajak,
        @Schema(description = "Total bayar", example = "86378") long total,
        @Schema(description = "Kode promo yang dipakai", example = "HEMAT10") String kodePromo,
        @Schema(description = "Waktu pesanan dibuat (WITA)", example = "2026-12-19T08:00:00") LocalDateTime waktuDibuat,
        @Schema(description = "Batas waktu bayar (WITA)", example = "2026-12-19T08:30:00") LocalDateTime waktuBatasBayar,
        @Schema(description = "Waktu server saat respons dibuat (WITA)", example = "2026-12-19T08:01:00")
        LocalDateTime waktuServer,
        @Schema(description = "Daftar item pesanan") List<DetailPesananResponse> items,
        @Schema(description = "Data pembayaran bila sudah dibayar") PembayaranResponse pembayaran) {
}
