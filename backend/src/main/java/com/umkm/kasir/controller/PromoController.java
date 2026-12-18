package com.umkm.kasir.controller;

import com.umkm.kasir.dto.request.PromoRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.PromoResponse;
import com.umkm.kasir.service.PromoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/promo")
@Tag(name = "Promo", description = "Kelola promo (Pemilik)")
@SecurityRequirement(name = "bearerAuth")
public class PromoController {

    private final PromoService promoService;

    public PromoController(PromoService promoService) {
        this.promoService = promoService;
    }

    @GetMapping
    @Operation(summary = "Daftar promo (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daftar promo"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<PromoResponse> daftar() {
        return promoService.daftar();
    }

    @PostMapping
    @Operation(summary = "Tambah promo (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Promo dibuat"),
            @ApiResponse(responseCode = "400", description = "Validasi gagal atau tanggal tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Kode promo sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PromoResponse buat(@Valid @RequestBody PromoRequest request) {
        return promoService.buat(request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Ubah promo (Pemilik)", description = "Kuota terpakai tidak diubah oleh endpoint ini.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Promo diubah"),
            @ApiResponse(responseCode = "400", description = "Validasi gagal atau tanggal tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Promo tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Kode promo sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PromoResponse ubah(@PathVariable Long id, @Valid @RequestBody PromoRequest request) {
        return promoService.ubah(id, request);
    }
}
