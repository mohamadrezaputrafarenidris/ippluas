package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Schema(description = "Data pendaftaran pelanggan baru")
public record RegisterRequest(
        @Schema(description = "Username unik", example = "andi")
        @NotBlank(message = "USERNAME WAJIB DIISI")
        @Size(max = 50, message = "USERNAME TERLALU PANJANG")
        String username,

        @Schema(description = "Password minimal 8 karakter", example = "rahasia123")
        @NotBlank(message = "PASSWORD WAJIB DIISI")
        String password,

        @Schema(description = "Nama lengkap", example = "Andi")
        @NotBlank(message = "NAMA WAJIB DIISI")
        @Size(max = 100, message = "NAMA TERLALU PANJANG")
        String nama) {
}
