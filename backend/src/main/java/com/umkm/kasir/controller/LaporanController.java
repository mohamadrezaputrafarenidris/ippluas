package com.umkm.kasir.controller;

import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.LaporanResponse;
import com.umkm.kasir.service.LaporanService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/laporan")
@Tag(name = "Laporan", description = "Laporan penjualan (Pemilik)")
@SecurityRequirement(name = "bearerAuth")
public class LaporanController {

    private final LaporanService laporanService;

    public LaporanController(LaporanService laporanService) {
        this.laporanService = laporanService;
    }

    @GetMapping("/harian")
    @Operation(summary = "Laporan harian (Pemilik)",
            description = "Menghitung pesanan SELESAI yang dibayar pada tanggal tersebut (zona WITA): "
                    + "jumlah pesanan, total pendapatan, dan rincian per produk. "
                    + "Pesanan DIBATALKAN dan MENUNGGU_BAYAR tidak dihitung.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Laporan harian"),
            @ApiResponse(responseCode = "400", description = "Parameter tanggal tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public LaporanResponse harian(
            @Parameter(description = "Tanggal laporan format yyyy-MM-dd", example = "2026-12-19")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tanggal) {
        return laporanService.harian(tanggal);
    }
}
