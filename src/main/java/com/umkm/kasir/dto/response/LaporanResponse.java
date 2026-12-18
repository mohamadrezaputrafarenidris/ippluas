package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(description = "Laporan harian penjualan")
public record LaporanResponse(
        @Schema(description = "Tanggal laporan (WITA)", example = "2026-12-19") LocalDate tanggal,
        @Schema(description = "Jumlah pesanan SELESAI yang dibayar pada tanggal tersebut", example = "1")
        long jumlahPesananSelesai,
        @Schema(description = "Total pendapatan (jumlah total pesanan SELESAI)", example = "86378")
        long totalPendapatan,
        @Schema(description = "Rincian per produk") List<RincianProdukResponse> rincian) {
}
