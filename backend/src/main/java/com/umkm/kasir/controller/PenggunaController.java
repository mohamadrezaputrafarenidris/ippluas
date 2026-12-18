package com.umkm.kasir.controller;

import com.umkm.kasir.config.UserPrincipal;
import com.umkm.kasir.dto.request.FcmTokenRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.ProfilResponse;
import com.umkm.kasir.dto.response.UserResponse;
import com.umkm.kasir.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pengguna")
@Tag(name = "Pengguna", description = "Profil dan pengaturan token FCM pengguna")
@SecurityRequirement(name = "bearerAuth")
public class PenggunaController {

    private final AuthService authService;

    public PenggunaController(AuthService authService) {
        this.authService = authService;
    }

    @GetMapping("/saya")
    @Operation(summary = "Profil pengguna yang login",
            description = "Semua peran. Untuk pelanggan juga memuat totalPoin, tier, pengali, tier berikutnya, "
                    + "poin menuju tier berikutnya, dan waktuServer (WITA).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Profil pengguna"),
            @ApiResponse(responseCode = "401", description = "Tanpa token atau token tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProfilResponse profil(@AuthenticationPrincipal UserPrincipal principal) {
        return authService.profil(principal.getId());
    }

    @PutMapping("/fcm-token")
    @Operation(summary = "Simpan token FCM", description = "Semua peran. Token kosong ditolak dengan kode TOKEN_FCM_KOSONG.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Token tersimpan"),
            @ApiResponse(responseCode = "400", description = "Token FCM kosong",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Tanpa token atau token tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public UserResponse perbaruiFcmToken(@AuthenticationPrincipal UserPrincipal principal,
                                         @RequestBody FcmTokenRequest request) {
        return authService.updateFcmToken(principal.getId(), request.token());
    }
}
