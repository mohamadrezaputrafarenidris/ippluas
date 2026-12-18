package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Data akun kasir baru")
public record BuatKasirRequest(
        @Schema(description = "Username unik", example = "kasir2")
        @NotBlank(message = "USERNAME WAJIB DIISI")
        @Size(max = 50, message = "USERNAME TERLALU PANJANG")
        String username,

        @Schema(description = "Password minimal 8 karakter", example = "kasir12345")
        @NotBlank(message = "PASSWORD WAJIB DIISI")
        String password,

        @Schema(description = "Nama kasir", example = "Rudi Kasir")
        @NotBlank(message = "NAMA WAJIB DIISI")
        @Size(max = 100, message = "NAMA TERLALU PANJANG")
        String nama) {
}
