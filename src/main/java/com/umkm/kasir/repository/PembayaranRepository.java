package com.umkm.kasir.repository;

import com.umkm.kasir.model.Pembayaran;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PembayaranRepository extends JpaRepository<Pembayaran, Long> {

    Optional<Pembayaran> findByPesananId(Long pesananId);

    boolean existsByPesananId(Long pesananId);

    List<Pembayaran> findByWaktuBayarGreaterThanEqualAndWaktuBayarLessThanOrderByIdAsc(
            LocalDateTime mulai, LocalDateTime selesai);
}
