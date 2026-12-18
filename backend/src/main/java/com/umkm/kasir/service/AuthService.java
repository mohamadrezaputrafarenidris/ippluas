package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.config.JwtService;
import com.umkm.kasir.dto.request.LoginRequest;
import com.umkm.kasir.dto.request.RegisterRequest;
import com.umkm.kasir.dto.response.AuthResponse;
import com.umkm.kasir.dto.response.UserResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.Pelanggan;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Tier;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.PelangganRepository;
import com.umkm.kasir.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PelangganRepository pelangganRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PelangganRepository pelangganRepository,
                       PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.pelangganRepository = pelangganRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public UserResponse register(RegisterRequest request) {
        if (request.password().length() < AturanBisnis.MIN_PANJANG_PASSWORD) {
            throw BusinessException.badRequest(AturanBisnis.KODE_PASSWORD_TERLALU_PENDEK);
        }
        String username = request.username().trim();
        if (userRepository.existsByUsername(username)) {
            throw BusinessException.conflict(AturanBisnis.KODE_USERNAME_SUDAH_DIPAKAI);
        }
        User user = new User();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setNama(request.nama().trim());
        user.setPeran(Peran.PELANGGAN);
        user.setAktif(true);
        user = userRepository.save(user);

        Pelanggan pelanggan = new Pelanggan();
        pelanggan.setUserId(user.getId());
        pelanggan.setTotalPoin(0L);
        pelanggan.setTier(Tier.BASIC);
        pelangganRepository.save(pelanggan);

        return UserResponse.dari(user);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByUsername(request.username().trim()).orElse(null);
        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw BusinessException.unauthorized(AturanBisnis.KODE_USERNAME_ATAU_PASSWORD_SALAH);
        }
        if (!user.isAktif()) {
            throw BusinessException.forbidden(AturanBisnis.KODE_AKUN_TIDAK_AKTIF);
        }
        String token = jwtService.buatToken(user);
        return new AuthResponse(token, AturanBisnis.TIPE_TOKEN, user.getId(), user.getUsername(),
                user.getNama(), user.getPeran());
    }

    @Transactional
    public UserResponse updateFcmToken(Long userId, String token) {
        if (token == null || token.isBlank()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_TOKEN_FCM_KOSONG);
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PENGGUNA_TIDAK_DITEMUKAN));
        user.setFcmToken(token.trim());
        return UserResponse.dari(userRepository.save(user));
    }
}
