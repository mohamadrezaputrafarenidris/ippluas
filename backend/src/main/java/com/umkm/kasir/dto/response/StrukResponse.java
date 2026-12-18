package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.MetodePembayaran;
import com.umkm.kasir.model.StatusPesanan;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;
import java.util.List;

@Schema(description = "Struk pesanan")
public record StrukResponse(
        @Schema(description = "ID pesanan", example = "1") Long id,
        @Schema(description = "Kode pesanan", example = "ORD-20261219-A1B2C3") String kodePesanan,
        @Schema(description = "Status pesanan", example = "SELESAI") StatusPesanan status,
        @Schema(description = "Daftar item") List<DetailPesananResponse> items,
        @Schema(description = "Subtotal setelah diskon grosir", example = "87250") long subtotal,
        @Schema(description = "Diskon promo", example = "8725") long diskon,
        @Schema(description = "Pajak", example = "7853") long pajak,
        @Schema(description = "Total bayar", example = "86378") long total,
        @Schema(description = "Kode promo", example = "HEMAT10") String kodePromo,
        @Schema(description = "Waktu pesanan dibuat (WITA)", example = "2026-12-19T08:00:00") LocalDateTime waktuDibuat,
        @Schema(description = "Batas waktu bayar (WITA)", example = "2026-12-19T08:30:00") LocalDateTime waktuBatasBayar,
        @Schema(description = "Waktu server saat respons dibuat (WITA)", example = "2026-12-19T08:15:00")
        LocalDateTime waktuServer,
        @Schema(description = "Metode bayar (null bila belum dibayar)", example = "TUNAI") MetodePembayaran metodeBayar,
        @Schema(description = "Nominal diterima", example = "100000") Long nominalDiterima,
        @Schema(description = "Kembalian", example = "13622") Long kembalian,
        @Schema(description = "Waktu bayar (WITA)", example = "2026-12-19T08:15:00") LocalDateTime waktuBayar,
        @Schema(description = "Nama kasir yang melayani", example = "Siti Kasir") String namaKasir) {
}
