package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.request.BuatKasirRequest;
import com.umkm.kasir.dto.response.UserResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AkunKasirService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AkunKasirService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public UserResponse buatKasir(BuatKasirRequest request) {
        if (request.password().length() < AturanBisnis.MIN_PANJANG_PASSWORD) {
            throw BusinessException.badRequest(AturanBisnis.KODE_PASSWORD_TERLALU_PENDEK);
        }
        String username = request.username().trim();
        if (userRepository.existsByUsername(username)) {
            throw BusinessException.conflict(AturanBisnis.KODE_USERNAME_SUDAH_DIPAKAI);
        }
        User kasir = new User();
        kasir.setUsername(username);
        kasir.setPasswordHash(passwordEncoder.encode(request.password()));
        kasir.setNama(request.nama().trim());
        kasir.setPeran(Peran.KASIR);
        kasir.setAktif(true);
        return UserResponse.dari(userRepository.save(kasir));
    }

    @Transactional
    public UserResponse ubahAktif(Long id, boolean aktif) {
        User kasir = userRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PENGGUNA_TIDAK_DITEMUKAN));
        if (kasir.getPeran() != Peran.KASIR) {
            throw BusinessException.badRequest(AturanBisnis.KODE_BUKAN_AKUN_KASIR);
        }
        kasir.setAktif(aktif);
        return UserResponse.dari(userRepository.save(kasir));
    }

    @Transactional(readOnly = true)
    public List<UserResponse> daftarKasir() {
        return userRepository.findByPeranOrderByIdAsc(Peran.KASIR).stream().map(UserResponse::dari).toList();
    }
}
