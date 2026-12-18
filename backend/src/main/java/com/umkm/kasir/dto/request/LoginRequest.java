package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(description = "Data login")
public record LoginRequest(
        @Schema(description = "Username", example = "pelanggan")
        @NotBlank(message = "USERNAME WAJIB DIISI")
        String username,

        @Schema(description = "Password", example = "pelanggan123")
        @NotBlank(message = "PASSWORD WAJIB DIISI")
        String password) {
}
