package com.umkm.kasir.repository;

import com.umkm.kasir.model.Produk;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProdukRepository extends JpaRepository<Produk, Long> {

    Optional<Produk> findByKode(String kode);

    boolean existsByKode(String kode);

    List<Produk> findAllByOrderByIdAsc();

    List<Produk> findByAktifTrueOrderByIdAsc();

    /**
     * Potong stok secara atomik. Mengembalikan jumlah baris terupdate (0 jika stok tidak cukup).
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Produk p SET p.stok = p.stok - :jumlah WHERE p.id = :id AND p.stok >= :jumlah")
    int kurangiStok(@Param("id") Long id, @Param("jumlah") int jumlah);

    /**
     * Kembalikan stok secara atomik.
     */
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Produk p SET p.stok = p.stok + :jumlah WHERE p.id = :id")
    int tambahStok(@Param("id") Long id, @Param("jumlah") int jumlah);
}
