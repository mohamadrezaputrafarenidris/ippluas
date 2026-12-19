package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Riwayat pesanan kasir dengan paginasi")
public record RiwayatKasirResponse(
        @Schema(description = "Daftar pesanan pada halaman ini") List<RiwayatKasirItem> content,
        @Schema(description = "Nomor halaman (mulai 0)", example = "0") int page,
        @Schema(description = "Ukuran halaman", example = "20") int size,
        @Schema(description = "Jumlah seluruh data yang cocok", example = "42") long totalElements,
        @Schema(description = "Jumlah halaman", example = "3") int totalPages) {
}
