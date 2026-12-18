package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Permintaan pembayaran pesanan oleh kasir")
public record BayarRequest(
        @Schema(description = "Metode pembayaran: TUNAI atau QRIS", example = "TUNAI") String metode,
        @Schema(description = "Nominal uang diterima. TUNAI: >= total; QRIS: harus sama persis dengan total",
                example = "100000") Long nominalDiterima) {
}
