package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.Peran;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Hasil login berisi JWT")
public record AuthResponse(
        @Schema(description = "Token JWT", example = "eyJhbGciOiJIUzI1NiJ9...") String token,
        @Schema(description = "Tipe token", example = "Bearer") String tipeToken,
        @Schema(description = "ID pengguna", example = "3") Long userId,
        @Schema(description = "Username", example = "pelanggan") String username,
        @Schema(description = "Nama", example = "Andi Pelanggan") String nama,
        @Schema(description = "Peran", example = "PELANGGAN") Peran peran) {
}
