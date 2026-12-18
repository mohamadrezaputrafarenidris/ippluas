package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.response.DetailPesananResponse;
import com.umkm.kasir.dto.response.PembayaranResponse;
import com.umkm.kasir.dto.response.StrukResponse;
import com.umkm.kasir.event.PesananSelesaiEvent;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.DetailPesanan;
import com.umkm.kasir.model.MetodePembayaran;
import com.umkm.kasir.model.Pelanggan;
import com.umkm.kasir.model.Pembayaran;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Pesanan;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.model.StatusPesanan;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.DetailPesananRepository;
import com.umkm.kasir.repository.PelangganRepository;
import com.umkm.kasir.repository.PembayaranRepository;
import com.umkm.kasir.repository.PesananRepository;
import com.umkm.kasir.repository.ProdukRepository;
import com.umkm.kasir.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PembayaranService {

    private static final String METODE_TUNAI = "TUNAI";
    private static final String METODE_QRIS = "QRIS";

    private final PesananRepository pesananRepository;
    private final DetailPesananRepository detailPesananRepository;
    private final ProdukRepository produkRepository;
    private final PembayaranRepository pembayaranRepository;
    private final PelangganRepository pelangganRepository;
    private final UserRepository userRepository;
    private final PoinService poinService;
    private final PesananService pesananService;
    private final ApplicationEventPublisher eventPublisher;
    private final TransactionTemplate transactionTemplate;
    private final Clock clock;

    public PembayaranService(PesananRepository pesananRepository,
                             DetailPesananRepository detailPesananRepository,
                             ProdukRepository produkRepository,
                             PembayaranRepository pembayaranRepository,
                             PelangganRepository pelangganRepository,
                             UserRepository userRepository,
                             PoinService poinService,
                             PesananService pesananService,
                             ApplicationEventPublisher eventPublisher,
                             PlatformTransactionManager transactionManager,
                             Clock clock) {
        this.pesananRepository = pesananRepository;
        this.detailPesananRepository = detailPesananRepository;
        this.produkRepository = produkRepository;
        this.pembayaranRepository = pembayaranRepository;
        this.pelangganRepository = pelangganRepository;
        this.userRepository = userRepository;
        this.poinService = poinService;
        this.pesananService = pesananService;
        this.eventPublisher = eventPublisher;
        this.transactionTemplate = new TransactionTemplate(transactionManager);
        this.clock = clock;
    }

    /**
     * Memproses pembayaran pesanan dalam satu transaksi.
     * Urutan pemeriksaan: a. status harus MENUNGGU_BAYAR, b. metode TUNAI/QRIS,
     * c. TUNAI: nominal > 0 dan nominal >= total, d. QRIS: nominal harus sama persis dengan total.
     * Pengecekan kedaluwarsa (lazy): bila sudah lewat 30 menit, pesanan dibatalkan dan ditolak.
     * Baris pesanan dikunci (pessimistic write) dan pembayaran.pesananId unik untuk mencegah klik ganda.
     */
    public PembayaranResponse prosesPembayaran(Long pesananId, Long kasirId, String metode, Long nominalDiterima) {
        boolean[] kedaluwarsa = {false};

        PembayaranResponse hasil = transactionTemplate.execute(status -> {
            Pesanan pesanan = pesananRepository.findWithLockById(pesananId).orElse(null);
            if (pesanan == null) {
                throw BusinessException.notFound(AturanBisnis.KODE_PESANAN_TIDAK_DITEMUKAN);
            }

            // a. status pesanan harus MENUNGGU_BAYAR
            if (pesanan.getStatus() != StatusPesanan.MENUNGGU_BAYAR) {
                throw BusinessException.conflict(AturanBisnis.KODE_PESANAN_TIDAK_DAPAT_DIBAYAR);
            }

            LocalDateTime sekarang = LocalDateTime.now(clock);
            LocalDateTime batasBayar = pesanan.getWaktuDibuat()
                    .plusMinutes(AturanBisnis.BATAS_WAKTU_BAYAR_MENIT);

            // Pengecekan lazy kedaluwarsa: selisih > 30 menit (tepat 30:00 masih diterima).
            // Pembatalan di-commit, lalu pembayaran ditolak di luar transaksi.
            if (sekarang.isAfter(batasBayar)) {
                pesananService.batalkanPesanan(pesanan);
                kedaluwarsa[0] = true;
                return null;
            }

            // b. metode harus TUNAI atau QRIS
            MetodePembayaran metodeBayar;
            if (metode != null && METODE_TUNAI.equalsIgnoreCase(metode.trim())) {
                metodeBayar = MetodePembayaran.TUNAI;
            } else if (metode != null && METODE_QRIS.equalsIgnoreCase(metode.trim())) {
                metodeBayar = MetodePembayaran.QRIS;
            } else {
                throw BusinessException.badRequest(AturanBisnis.KODE_METODE_TIDAK_VALID);
            }

            long nominal = (nominalDiterima == null) ? 0L : nominalDiterima;
            long kembalian;
            if (metodeBayar == MetodePembayaran.TUNAI) {
                // c. TUNAI
                if (nominal <= 0) {
                    throw BusinessException.badRequest(AturanBisnis.KODE_NOMINAL_TIDAK_VALID);
                }
                if (nominal < pesanan.getTotal()) {
                    throw BusinessException.badRequest(AturanBisnis.KODE_NOMINAL_KURANG);
                }
                kembalian = nominal - pesanan.getTotal();
            } else {
                // d. QRIS simulasi: nominal harus sama persis dengan total
                if (nominal != pesanan.getTotal()) {
                    throw BusinessException.badRequest(AturanBisnis.KODE_NOMINAL_QRIS_HARUS_PAS);
                }
                kembalian = 0L;
            }

            Pembayaran pembayaran = new Pembayaran();
            pembayaran.setPesananId(pesanan.getId());
            pembayaran.setKasirId(kasirId);
            pembayaran.setMetode(metodeBayar);
            pembayaran.setNominalDiterima(nominal);
            pembayaran.setKembalian(kembalian);
            pembayaran.setWaktuBayar(sekarang);
            try {
                pembayaran = pembayaranRepository.saveAndFlush(pembayaran);
            } catch (DataIntegrityViolationException ex) {
                throw BusinessException.conflict(AturanBisnis.KODE_PESANAN_TIDAK_DAPAT_DIBAYAR);
            }

            pesanan.setStatus(StatusPesanan.SELESAI);
            pesananRepository.save(pesanan);

            Pelanggan pelanggan = pelangganRepository.findById(pesanan.getPelangganId()).orElse(null);
            long poinDidapat = 0L;
            if (pelanggan != null) {
                long totalPoinSebelumnya = (pelanggan.getTotalPoin() == null) ? 0L : pelanggan.getTotalPoin();
                poinDidapat = poinService.hitungPoin(pesanan.getTotal(), totalPoinSebelumnya);
                long totalPoinBaru = totalPoinSebelumnya + poinDidapat;
                pelanggan.setTotalPoin(totalPoinBaru);
                pelanggan.setTier(poinService.tentukanTier(totalPoinBaru));
                pelangganRepository.save(pelanggan);
            }

            eventPublisher.publishEvent(new PesananSelesaiEvent(pesanan.getId(), pesanan.getKodePesanan(),
                    pesanan.getPelangganId(), poinDidapat));

            return PembayaranResponse.dari(pembayaran);
        });

        if (kedaluwarsa[0]) {
            throw BusinessException.conflict(AturanBisnis.KODE_PESANAN_TIDAK_DAPAT_DIBAYAR);
        }
        return hasil;
    }

    /**
     * Struk pesanan: boleh diakses pelanggan pemilik pesanan dan kasir.
     */
    @Transactional(readOnly = true)
    public StrukResponse ambilStruk(Long userId, Peran peran, Long pesananId) {
        Pesanan pesanan = pesananRepository.findById(pesananId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PESANAN_TIDAK_DITEMUKAN));

        if (peran == Peran.PELANGGAN) {
            Pelanggan pelanggan = pelangganRepository.findByUserId(userId)
                    .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PELANGGAN_TIDAK_DITEMUKAN));
            if (!pesanan.getPelangganId().equals(pelanggan.getId())) {
                throw BusinessException.forbidden(AturanBisnis.KODE_AKSES_DITOLAK);
            }
        } else if (peran != Peran.KASIR) {
            throw BusinessException.forbidden(AturanBisnis.KODE_AKSES_DITOLAK);
        }

        List<DetailPesanan> details = detailPesananRepository.findByPesananId(pesanan.getId());
        List<Long> idProduk = new ArrayList<>();
        for (DetailPesanan detail : details) {
            if (!idProduk.contains(detail.getProdukId())) {
                idProduk.add(detail.getProdukId());
            }
        }
        Map<Long, Produk> petaProduk = new HashMap<>();
        for (Produk produk : produkRepository.findAllById(idProduk)) {
            petaProduk.put(produk.getId(), produk);
        }
        List<DetailPesananResponse> items = new ArrayList<>();
        for (DetailPesanan detail : details) {
            Produk produk = petaProduk.get(detail.getProdukId());
            items.add(new DetailPesananResponse(
                    detail.getProdukId(),
                    (produk == null) ? null : produk.getKode(),
                    (produk == null) ? null : produk.getNama(),
                    detail.getJumlah(),
                    detail.getHargaSatuan(),
                    detail.getSubtotalBaris()));
        }

        Pembayaran pembayaran = pembayaranRepository.findByPesananId(pesanan.getId()).orElse(null);
        String namaKasir = null;
        if (pembayaran != null) {
            User kasir = userRepository.findById(pembayaran.getKasirId()).orElse(null);
            namaKasir = (kasir == null) ? null : kasir.getNama();
        }

        return new StrukResponse(
                pesanan.getId(),
                pesanan.getKodePesanan(),
                pesanan.getStatus(),
                items,
                pesanan.getSubtotal(),
                pesanan.getDiskon(),
                pesanan.getPajak(),
                pesanan.getTotal(),
                pesanan.getKodePromo(),
                pesanan.getWaktuDibuat(),
                pesanan.getWaktuDibuat().plusMinutes(AturanBisnis.BATAS_WAKTU_BAYAR_MENIT),
                LocalDateTime.now(clock).truncatedTo(java.time.temporal.ChronoUnit.SECONDS),
                (pembayaran == null) ? null : pembayaran.getMetode(),
                (pembayaran == null) ? null : pembayaran.getNominalDiterima(),
                (pembayaran == null) ? null : pembayaran.getKembalian(),
                (pembayaran == null) ? null : pembayaran.getWaktuBayar(),
                namaKasir);
    }
}
