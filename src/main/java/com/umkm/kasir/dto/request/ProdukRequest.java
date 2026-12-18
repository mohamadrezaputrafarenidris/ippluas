package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Schema(description = "Data produk (buat atau ubah)")
public record ProdukRequest(
        @Schema(description = "Kode produk unik", example = "KOPI-001")
        @NotBlank(message = "KODE WAJIB DIISI")
        @Size(max = 50, message = "KODE TERLALU PANJANG")
        String kode,

        @Schema(description = "Nama produk", example = "Kopi")
        @NotBlank(message = "NAMA WAJIB DIISI")
        @Size(max = 150, message = "NAMA TERLALU PANJANG")
        String nama,

        @Schema(description = "Harga dalam rupiah, harus lebih dari 0", example = "15000")
        @NotNull(message = "HARGA WAJIB DIISI")
        @Min(value = 1, message = "HARGA HARUS LEBIH DARI 0")
        Long harga,

        @Schema(description = "Stok, minimal 0", example = "100")
        @NotNull(message = "STOK WAJIB DIISI")
        @Min(value = 0, message = "STOK TIDAK BOLEH NEGATIF")
        Integer stok,

        @Schema(description = "Status aktif (opsional; default true saat buat, tetap saat ubah)", example = "true")
        Boolean aktif) {
}
