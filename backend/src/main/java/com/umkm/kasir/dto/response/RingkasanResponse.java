package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(description = "Ringkasan dashboard pemilik")
public record RingkasanResponse(
        @Schema(description = "Tanggal hari ini (WITA)", example = "2026-12-19") LocalDate tanggal,
        @Schema(description = "Jumlah pesanan SELESAI hari ini", example = "3") long jumlahPesananSelesai,
        @Schema(description = "Total pendapatan hari ini", example = "259134") long totalPendapatan,
        @Schema(description = "Lima produk terlaris hari ini") List<RincianProdukResponse> produkTerlaris,
        @Schema(description = "Produk aktif dengan stok di bawah ambang") List<ProdukResponse> stokMenipis) {
}
