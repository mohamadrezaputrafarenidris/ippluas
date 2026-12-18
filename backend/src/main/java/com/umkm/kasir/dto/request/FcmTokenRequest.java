package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Token FCM perangkat pengguna")
public record FcmTokenRequest(
        @Schema(description = "Token FCM, tidak boleh kosong", example = "fcm-token-perangkat-anda")
        String token) {
}
