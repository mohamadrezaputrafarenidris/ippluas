package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.User;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Data pengguna (tanpa password)")
public record UserResponse(
        @Schema(description = "ID pengguna", example = "1") Long id,
        @Schema(description = "Username", example = "kasir") String username,
        @Schema(description = "Nama", example = "Siti Kasir") String nama,
        @Schema(description = "Peran", example = "KASIR") Peran peran,
        @Schema(description = "Status aktif", example = "true") boolean aktif,
        @Schema(description = "Token FCM", example = "fcm-token-perangkat") String fcmToken) {

    public static UserResponse dari(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getNama(),
                user.getPeran(), user.isAktif(), user.getFcmToken());
    }
}
