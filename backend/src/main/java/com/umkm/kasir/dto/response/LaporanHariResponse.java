package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(description = "Ringkasan laporan satu tanggal")
public record LaporanHariResponse(
        @Schema(description = "Tanggal (WITA)", example = "2026-12-19") LocalDate tanggal,
        @Schema(description = "Jumlah pesanan SELESAI", example = "1") long jumlahPesananSelesai,
        @Schema(description = "Total pendapatan", example = "86378") long totalPendapatan) {
}
