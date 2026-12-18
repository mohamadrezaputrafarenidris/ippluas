package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Format error JSON seragam")
public record ErrorResponse(
        @Schema(description = "Kode HTTP", example = "400") int status,
        @Schema(description = "Kode kesalahan", example = "STOK_TIDAK_CUKUP") String kode,
        @Schema(description = "Pesan kesalahan", example = "STOK TIDAK CUKUP") String pesan,
        @Schema(description = "Waktu kejadian (WITA)", example = "2026-12-19T08:00:00+08:00") String waktu) {
}
