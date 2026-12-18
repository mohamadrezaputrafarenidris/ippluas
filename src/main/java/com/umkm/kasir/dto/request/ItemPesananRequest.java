package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Satu baris item pesanan")
public record ItemPesananRequest(
        @Schema(description = "ID produk", example = "1") Long produkId,
        @Schema(description = "Jumlah 1-10", example = "5") Integer jumlah) {
}
