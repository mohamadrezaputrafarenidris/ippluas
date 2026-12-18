package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Ubah stok produk (Pemilik)")
public record StokRequest(
        @Schema(description = "Stok baru, minimal 0", example = "25")
        @NotNull(message = "STOK WAJIB DIISI")
        @Min(value = 0, message = "STOK TIDAK BOLEH NEGATIF")
        Integer stok) {
}
