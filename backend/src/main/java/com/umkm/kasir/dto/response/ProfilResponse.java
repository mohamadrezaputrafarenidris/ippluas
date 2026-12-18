package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Tier;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

@Schema(description = "Profil pengguna yang sedang login")
public record ProfilResponse(
        @Schema(description = "ID pengguna", example = "3") Long id,
        @Schema(description = "Username", example = "pelanggan") String username,
        @Schema(description = "Nama", example = "Andi Pelanggan") String nama,
        @Schema(description = "Peran", example = "PELANGGAN") Peran peran,
        @Schema(description = "Status aktif", example = "true") boolean aktif,
        @Schema(description = "Token FCM", example = "fcm-token-perangkat") String fcmToken,
        @Schema(description = "Total poin (hanya pelanggan)", example = "8") Long totalPoin,
        @Schema(description = "Tier poin (hanya pelanggan)", example = "BASIC") Tier tier,
        @Schema(description = "Pengali poin tier (hanya pelanggan)", example = "1") Integer pengali,
        @Schema(description = "Tier berikutnya, null bila sudah GOLD", example = "SILVER") Tier tierBerikutnya,
        @Schema(description = "Poin yang masih dibutuhkan untuk tier berikutnya (0 bila sudah GOLD)",
                example = "92") Long poinMenujuTierBerikutnya,
        @Schema(description = "Waktu server saat respons dibuat (WITA)", example = "2026-12-19T08:00:00")
        LocalDateTime waktuServer) {
}
