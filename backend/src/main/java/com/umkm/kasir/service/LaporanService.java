package com.umkm.kasir.service;

import com.umkm.kasir.dto.response.LaporanResponse;
import com.umkm.kasir.dto.response.RincianProdukResponse;
import com.umkm.kasir.model.DetailPesanan;
import com.umkm.kasir.model.Pembayaran;
import com.umkm.kasir.model.Pesanan;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.model.StatusPesanan;
import com.umkm.kasir.repository.DetailPesananRepository;
import com.umkm.kasir.repository.PembayaranRepository;
import com.umkm.kasir.repository.PesananRepository;
import com.umkm.kasir.repository.ProdukRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class LaporanService {

    private final PembayaranRepository pembayaranRepository;
    private final PesananRepository pesananRepository;
    private final DetailPesananRepository detailPesananRepository;
    private final ProdukRepository produkRepository;

    public LaporanService(PembayaranRepository pembayaranRepository, PesananRepository pesananRepository,
                          DetailPesananRepository detailPesananRepository, ProdukRepository produkRepository) {
        this.pembayaranRepository = pembayaranRepository;
        this.pesananRepository = pesananRepository;
        this.detailPesananRepository = detailPesananRepository;
        this.produkRepository = produkRepository;
    }

    /**
     * Laporan harian untuk tanggal tertentu (zona WITA).
     * Hanya pesanan SELESAI (yang punya pembayaran pada tanggal tersebut) yang dihitung.
     * Pesanan DIBATALKAN dan MENUNGGU_BAYAR tidak dihitung.
     */
    @Transactional(readOnly = true)
    public LaporanResponse harian(LocalDate tanggal) {
        LocalDateTime mulai = tanggal.atStartOfDay();
        LocalDateTime selesai = tanggal.plusDays(1).atStartOfDay();
        List<Pembayaran> daftarPembayaran = pembayaranRepository
                .findByWaktuBayarGreaterThanEqualAndWaktuBayarLessThanOrderByIdAsc(mulai, selesai);

        long jumlahPesananSelesai = 0L;
        long totalPendapatan = 0L;
        Map<Long, long[]> agregatPerProduk = new LinkedHashMap<>();

        for (Pembayaran pembayaran : daftarPembayaran) {
            Pesanan pesanan = pesananRepository.findById(pembayaran.getPesananId()).orElse(null);
            if (pesanan == null || pesanan.getStatus() != StatusPesanan.SELESAI) {
                continue;
            }
            jumlahPesananSelesai++;
            totalPendapatan += pesanan.getTotal();
            for (DetailPesanan detail : detailPesananRepository.findByPesananId(pesanan.getId())) {
                long[] nilai = agregatPerProduk.computeIfAbsent(detail.getProdukId(), kunci -> new long[2]);
                nilai[0] += detail.getJumlah();
                nilai[1] += detail.getSubtotalBaris();
            }
        }

        Map<Long, Produk> petaProduk = new HashMap<>();
        if (!agregatPerProduk.isEmpty()) {
            for (Produk produk : produkRepository.findAllById(agregatPerProduk.keySet())) {
                petaProduk.put(produk.getId(), produk);
            }
        }

        List<RincianProdukResponse> rincian = new ArrayList<>();
        for (Map.Entry<Long, long[]> entri : agregatPerProduk.entrySet()) {
            Produk produk = petaProduk.get(entri.getKey());
            rincian.add(new RincianProdukResponse(
                    entri.getKey(),
                    (produk == null) ? null : produk.getKode(),
                    (produk == null) ? null : produk.getNama(),
                    entri.getValue()[0],
                    entri.getValue()[1]));
        }

        return new LaporanResponse(tanggal, jumlahPesananSelesai, totalPendapatan, rincian);
    }
}
