package com.umkm.kasir.repository;

import com.umkm.kasir.model.Pesanan;
import com.umkm.kasir.model.StatusPesanan;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PesananRepository extends JpaRepository<Pesanan, Long> {

    Optional<Pesanan> findByKodePesanan(String kodePesanan);

    boolean existsByKodePesanan(String kodePesanan);

    List<Pesanan> findByPelangganIdOrderByWaktuDibuatDesc(Long pelangganId);

    List<Pesanan> findByStatusOrderByWaktuDibuatDesc(StatusPesanan status);

    List<Pesanan> findByStatusInOrderByWaktuDibuatDesc(Collection<StatusPesanan> statuses);

    List<Pesanan> findAllByOrderByWaktuDibuatDesc();

    List<Pesanan> findByStatusAndWaktuDibuatBefore(StatusPesanan status, LocalDateTime batas);

    /**
     * Ambil pesanan dengan pessimistic write lock untuk mencegah pembayaran ganda.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Pesanan p WHERE p.id = :id")
    Optional<Pesanan> findWithLockById(@Param("id") Long id);
}
