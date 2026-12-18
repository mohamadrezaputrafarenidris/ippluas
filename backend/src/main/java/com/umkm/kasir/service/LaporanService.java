package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.response.LaporanHariResponse;
import com.umkm.kasir.dto.response.LaporanRentangResponse;
import com.umkm.kasir.dto.response.LaporanResponse;
import com.umkm.kasir.dto.response.ProdukResponse;
import com.umkm.kasir.dto.response.RincianProdukResponse;
import com.umkm.kasir.dto.response.RingkasanResponse;
import com.umkm.kasir.exception.BusinessException;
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

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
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
    private final Clock clock;

    public LaporanService(PembayaranRepository pembayaranRepository, PesananRepository pesananRepository,
                          DetailPesananRepository detailPesananRepository, ProdukRepository produkRepository,
                          Clock clock) {
        this.pembayaranRepository = pembayaranRepository;
        this.pesananRepository = pesananRepository;
        this.detailPesananRepository = detailPesananRepository;
        this.produkRepository = produkRepository;
        this.clock = clock;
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

    /**
     * Laporan per tanggal dalam rentang inklusif, maksimal 31 hari.
     * Hanya pesanan SELESAI yang dihitung; DIBATALKAN dan MENUNGGU_BAYAR tidak dihitung.
     */
    @Transactional(readOnly = true)
    public LaporanRentangResponse rentang(LocalDate dari, LocalDate sampai) {
        if (dari == null || sampai == null || sampai.isBefore(dari)) {
            throw BusinessException.badRequest(AturanBisnis.KODE_RENTANG_TANGGAL_TIDAK_VALID);
        }
        long jumlahHari = ChronoUnit.DAYS.between(dari, sampai) + 1L;
        if (jumlahHari > AturanBisnis.MAKS_HARI_LAPORAN_RENTANG) {
            throw BusinessException.badRequest(AturanBisnis.KODE_RENTANG_TANGGAL_TIDAK_VALID);
        }

        List<LaporanHariResponse> hari = new ArrayList<>();
        long jumlahPesananSelesai = 0L;
        long totalPendapatan = 0L;
        for (LocalDate tanggal = dari; !tanggal.isAfter(sampai); tanggal = tanggal.plusDays(1)) {
            LaporanResponse laporan = harian(tanggal);
            hari.add(new LaporanHariResponse(tanggal, laporan.jumlahPesananSelesai(), laporan.totalPendapatan()));
            jumlahPesananSelesai += laporan.jumlahPesananSelesai();
            totalPendapatan += laporan.totalPendapatan();
        }
        return new LaporanRentangResponse(dari, sampai, jumlahPesananSelesai, totalPendapatan, hari);
    }

    /**
     * Ringkasan dashboard pemilik untuk hari ini (WITA): pendapatan dan jumlah pesanan SELESAI hari ini,
     * 5 produk terlaris hari ini, dan produk aktif dengan stok di bawah ambang.
     */
    @Transactional(readOnly = true)
    public RingkasanResponse ringkasan() {
        LocalDate hariIni = LocalDate.now(clock);
        LaporanResponse laporanHariIni = harian(hariIni);

        List<RincianProdukResponse> produkTerlaris = laporanHariIni.rincian().stream()
                .sorted(Comparator.comparingLong(RincianProdukResponse::jumlahTerjual).reversed()
                        .thenComparing(Comparator.comparingLong(RincianProdukResponse::totalPenjualan).reversed())
                        .thenComparing(RincianProdukResponse::namaProduk,
                                Comparator.nullsLast(String::compareToIgnoreCase)))
                .limit(AturanBisnis.JUMLAH_PRODUK_TERLARIS)
                .toList();

        List<ProdukResponse> stokMenipis = produkRepository.findByAktifTrueOrderByIdAsc().stream()
                .filter(produk -> produk.getStok() < AturanBisnis.STOK_MENIPIS_AMBANG)
                .map(ProdukResponse::dari)
                .toList();

        return new RingkasanResponse(hariIni, laporanHariIni.jumlahPesananSelesai(),
                laporanHariIni.totalPendapatan(), produkTerlaris, stokMenipis);
    }
}
