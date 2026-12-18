package com.umkm.kasir.repository;

import com.umkm.kasir.model.Pelanggan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PelangganRepository extends JpaRepository<Pelanggan, Long> {

    Optional<Pelanggan> findByUserId(Long userId);
}
