package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;
import java.util.List;

@Schema(description = "Laporan rentang tanggal (maksimal 31 hari)")
public record LaporanRentangResponse(
        @Schema(description = "Tanggal awal (WITA)", example = "2026-12-01") LocalDate dari,
        @Schema(description = "Tanggal akhir (WITA)", example = "2026-12-19") LocalDate sampai,
        @Schema(description = "Total pesanan SELESAI dalam rentang", example = "12") long jumlahPesananSelesai,
        @Schema(description = "Total pendapatan dalam rentang", example = "1036536") long totalPendapatan,
        @Schema(description = "Rincian per tanggal (termasuk tanggal tanpa pesanan)") List<LaporanHariResponse> hari) {
}
