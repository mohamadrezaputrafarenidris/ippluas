package com.umkm.kasir.repository;

import com.umkm.kasir.model.DetailPesanan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DetailPesananRepository extends JpaRepository<DetailPesanan, Long> {

    List<DetailPesanan> findByPesananId(Long pesananId);

    List<DetailPesanan> findByPesananIdIn(List<Long> pesananIds);
}
