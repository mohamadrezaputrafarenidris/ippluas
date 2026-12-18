package com.umkm.kasir.controller;

import com.umkm.kasir.dto.request.LoginRequest;
import com.umkm.kasir.dto.request.RegisterRequest;
import com.umkm.kasir.dto.response.AuthResponse;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.UserResponse;
import com.umkm.kasir.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autentikasi", description = "Register dan login (publik)")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Daftar pelanggan baru",
            description = "Membuat akun dengan peran PELANGGAN. Password minimal 8 karakter dan disimpan sebagai hash BCrypt.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Akun dibuat"),
            @ApiResponse(responseCode = "400", description = "Password terlalu pendek atau validasi gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Username sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public UserResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    @Operation(summary = "Login", description = "Mengembalikan JWT yang memuat peran pengguna.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Login berhasil"),
            @ApiResponse(responseCode = "401", description = "Username atau password salah",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Akun tidak aktif",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
}
