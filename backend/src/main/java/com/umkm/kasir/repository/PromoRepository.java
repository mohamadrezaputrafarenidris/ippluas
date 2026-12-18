package com.umkm.kasir.repository;

import com.umkm.kasir.model.Promo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PromoRepository extends JpaRepository<Promo, Long> {

    Optional<Promo> findByKode(String kode);

    boolean existsByKode(String kode);

    List<Promo> findAllByOrderByIdAsc();

    /**
     * Tambah kuota terpakai secara atomik hanya jika kuota masih tersedia.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Promo p SET p.kuotaTerpakai = p.kuotaTerpakai + 1 "
            + "WHERE p.id = :id AND p.kuotaTerpakai < p.kuota")
    int pakaiKuota(@Param("id") Long id);

    /**
     * Kurangi kuota terpakai secara atomik, tidak pernah negatif.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Promo p SET p.kuotaTerpakai = p.kuotaTerpakai - 1 "
            + "WHERE p.id = :id AND p.kuotaTerpakai > 0")
    int kembalikanKuota(@Param("id") Long id);
}
