package com.umkm.kasir.controller;

import com.umkm.kasir.dto.request.BuatKasirRequest;
import com.umkm.kasir.dto.request.UbahAktifRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.UserResponse;
import com.umkm.kasir.service.AkunKasirService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pemilik/kasir")
@Tag(name = "Akun Kasir", description = "Kelola akun kasir (Pemilik)")
@SecurityRequirement(name = "bearerAuth")
public class PemilikKasirController {

    private final AkunKasirService akunKasirService;

    public PemilikKasirController(AkunKasirService akunKasirService) {
        this.akunKasirService = akunKasirService;
    }

    @GetMapping
    @Operation(summary = "Daftar akun kasir (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daftar akun kasir"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<UserResponse> daftar() {
        return akunKasirService.daftarKasir();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Buat akun kasir (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Akun kasir dibuat"),
            @ApiResponse(responseCode = "400", description = "Password terlalu pendek atau validasi gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Username sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public UserResponse buat(@Valid @RequestBody BuatKasirRequest request) {
        return akunKasirService.buatKasir(request);
    }

    @PutMapping("/{id}/aktif")
    @Operation(summary = "Aktifkan atau nonaktifkan akun kasir (Pemilik)",
            description = "Kasir yang dinonaktifkan tidak dapat login dan token lamanya tidak berlaku lagi.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Status aktif diubah"),
            @ApiResponse(responseCode = "400", description = "Bukan akun kasir atau validasi gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pengguna tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public UserResponse ubahAktif(@PathVariable Long id, @Valid @RequestBody UbahAktifRequest request) {
        return akunKasirService.ubahAktif(id, request.aktif());
    }
}
