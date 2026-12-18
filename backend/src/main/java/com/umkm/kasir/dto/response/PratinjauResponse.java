package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Pratinjau perhitungan pesanan (tanpa menyimpan pesanan)")
public record PratinjauResponse(
        @Schema(description = "Subtotal setelah diskon grosir", example = "87250") long subtotal,
        @Schema(description = "Total diskon grosir", example = "3750") long diskonGrosir,
        @Schema(description = "Diskon promo", example = "8725") long diskonPromo,
        @Schema(description = "Pajak", example = "7853") long pajak,
        @Schema(description = "Total bayar", example = "86378") long total) {
}
