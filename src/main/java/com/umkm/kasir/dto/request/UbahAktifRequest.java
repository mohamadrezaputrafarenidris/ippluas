package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(description = "Ubah status aktif akun kasir")
public record UbahAktifRequest(
        @Schema(description = "true untuk mengaktifkan, false untuk menonaktifkan", example = "false")
        @NotNull(message = "STATUS AKTIF WAJIB DIISI")
        Boolean aktif) {
}
