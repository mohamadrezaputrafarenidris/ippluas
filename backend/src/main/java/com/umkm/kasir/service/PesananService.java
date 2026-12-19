package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.request.BuatPesananRequest;
import com.umkm.kasir.dto.request.ItemPesananRequest;
import com.umkm.kasir.dto.response.DetailPesananResponse;
import com.umkm.kasir.dto.response.PembayaranResponse;
import com.umkm.kasir.dto.response.PesananResponse;
import com.umkm.kasir.dto.response.PratinjauResponse;
import com.umkm.kasir.dto.response.RiwayatKasirItem;
import com.umkm.kasir.dto.response.RiwayatKasirResponse;
import com.umkm.kasir.event.PesananDibatalkanEvent;
import com.umkm.kasir.event.PesananDibuatEvent;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.DetailPesanan;
import com.umkm.kasir.model.Pelanggan;
import com.umkm.kasir.model.Pembayaran;
import com.umkm.kasir.model.Pesanan;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.model.Promo;
import com.umkm.kasir.model.StatusPesanan;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.DetailPesananRepository;
import com.umkm.kasir.repository.PelangganRepository;
import com.umkm.kasir.repository.PembayaranRepository;
import com.umkm.kasir.repository.PesananRepository;
import com.umkm.kasir.repository.ProdukRepository;
import com.umkm.kasir.repository.UserRepository;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PesananService {

    private static final DateTimeFormatter FORMAT_TANGGAL_KODE =
            DateTimeFormatter.ofPattern(AturanBisnis.FORMAT_TANGGAL_KODE);

    private final PesananRepository pesananRepository;
    private final DetailPesananRepository detailPesananRepository;
    private final PelangganRepository pelangganRepository;
    private final ProdukRepository produkRepository;
    private final PembayaranRepository pembayaranRepository;
    private final UserRepository userRepository;
    private final StokService stokService;
    private final PromoService promoService;
    private final PerhitunganService perhitunganService;
    private final ApplicationEventPublisher eventPublisher;
    private final Clock clock;
    private final SecureRandom secureRandom = new SecureRandom();

    public PesananService(PesananRepository pesananRepository, DetailPesananRepository detailPesananRepository,
                          PelangganRepository pelangganRepository, ProdukRepository produkRepository,
                          PembayaranRepository pembayaranRepository, UserRepository userRepository,
                          StokService stokService, PromoService promoService,
                          PerhitunganService perhitunganService, ApplicationEventPublisher eventPublisher,
                          Clock clock) {
        this.pesananRepository = pesananRepository;
        this.detailPesananRepository = detailPesananRepository;
        this.pelangganRepository = pelangganRepository;
        this.produkRepository = produkRepository;
        this.pembayaranRepository = pembayaranRepository;
        this.userRepository = userRepository;
        this.stokService = stokService;
        this.promoService = promoService;
        this.perhitunganService = perhitunganService;
        this.eventPublisher = eventPublisher;
        this.clock = clock;
    }

    /**
     * Membuat pesanan dalam SATU transaksi atomik:
     * validasi keranjang -> hitung -> validasi promo -> simpan pesanan & detail -> potong stok
     * -> tambah kuota terpakai promo. Gagal satu langkah = seluruh transaksi di-rollback.
     * Notifikasi dikirim setelah commit oleh listener event.
     */
    @Transactional
    public PesananResponse buatPesanan(Long userId, BuatPesananRequest request) {
        Pelanggan pelanggan = pelangganRepository.findByUserId(userId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PELANGGAN_TIDAK_DITEMUKAN));

        List<ItemPesananRequest> items = (request == null) ? null : request.items();
        stokService.validasiKeranjang(items);

        List<Produk> produkUrut = new ArrayList<>();
        List<PerhitunganService.Baris> baris = new ArrayList<>();
        for (ItemPesananRequest item : items) {
            Produk produk = produkRepository.findById(item.produkId()).orElse(null);
            if (produk == null || !produk.isAktif()) {
                throw BusinessException.badRequest(AturanBisnis.KODE_PRODUK_TIDAK_TERSEDIA);
            }
            produkUrut.add(produk);
            baris.add(new PerhitunganService.Baris(produk.getHarga(), item.jumlah()));
        }

        PerhitunganService.Hasil hasilAwal = perhitunganService.hitungTotal(baris, 0);
        long subtotal = hasilAwal.subtotal();
        String kodePromo = (request == null) ? null : request.kodePromo();
        Promo promo = promoService.validasiPromo(kodePromo, subtotal);
        int persenPromo = (promo == null) ? 0 : promo.getPersen();
        PerhitunganService.Hasil hasil = (persenPromo == 0)
                ? hasilAwal
                : perhitunganService.hitungTotal(baris, persenPromo);

        LocalDateTime sekarang = LocalDateTime.now(clock);
        String kodePesanan;
        int percobaan = 0;
        do {
            kodePesanan = buatKodePesanan(sekarang);
            percobaan++;
        } while (pesananRepository.existsByKodePesanan(kodePesanan)
                && percobaan < AturanBisnis.MAKS_PERCOBAAN_KODE_PESANAN);
        if (pesananRepository.existsByKodePesanan(kodePesanan)) {
            throw new IllegalStateException("Gagal membuat kode pesanan yang unik");
        }

        Pesanan pesanan = new Pesanan();
        pesanan.setKodePesanan(kodePesanan);
        pesanan.setPelangganId(pelanggan.getId());
        pesanan.setStatus(StatusPesanan.MENUNGGU_BAYAR);
        pesanan.setSubtotal(hasil.subtotal());
        pesanan.setDiskon(hasil.diskon());
        pesanan.setPajak(hasil.pajak());
        pesanan.setTotal(hasil.total());
        pesanan.setKodePromo((promo == null) ? null : promo.getKode());
        pesanan.setWaktuDibuat(sekarang);
        pesanan = pesananRepository.save(pesanan);

        List<DetailPesanan> detailList = new ArrayList<>();
        for (int i = 0; i < items.size(); i++) {
            Produk produk = produkUrut.get(i);
            DetailPesanan detail = new DetailPesanan();
            detail.setPesananId(pesanan.getId());
            detail.setProdukId(produk.getId());
            detail.setJumlah(items.get(i).jumlah());
            detail.setHargaSatuan(produk.getHarga());
            detail.setSubtotalBaris(hasil.subtotalBaris().get(i));
            detailList.add(detail);
        }
        detailPesananRepository.saveAll(detailList);

        stokService.potongStok(items);
        if (promo != null) {
            promoService.pakaiKuota(promo.getId());
        }

        eventPublisher.publishEvent(new PesananDibuatEvent(pesanan.getId(), pesanan.getKodePesanan(),
                pesanan.getPelangganId(),
                sekarang.plusMinutes(AturanBisnis.BATAS_WAKTU_BAYAR_MENIT)));

        return susunResponse(pesanan, detailList, produkUrut, null);
    }

    /**
     * Pratinjau perhitungan pesanan: memakai validasi keranjang, hitungTotal, dan validasiPromo yang sama,
     * TANPA menyimpan pesanan, memotong stok, atau menambah kuota promo.
     */
    @Transactional(readOnly = true)
    public PratinjauResponse pratinjau(Long userId, BuatPesananRequest request) {
        pelangganRepository.findByUserId(userId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PELANGGAN_TIDAK_DITEMUKAN));

        List<ItemPesananRequest> items = (request == null) ? null : request.items();
        stokService.validasiKeranjang(items);

        List<PerhitunganService.Baris> baris = new ArrayList<>();
        long hargaBruto = 0L;
        for (ItemPesananRequest item : items) {
            Produk produk = produkRepository.findById(item.produkId()).orElse(null);
            if (produk == null || !produk.isAktif()) {
                throw BusinessException.badRequest(AturanBisnis.KODE_PRODUK_TIDAK_TERSEDIA);
            }
            baris.add(new PerhitunganService.Baris(produk.getHarga(), item.jumlah()));
            hargaBruto += produk.getHarga() * item.jumlah();
        }

        PerhitunganService.Hasil hasilAwal = perhitunganService.hitungTotal(baris, 0);
        String kodePromo = (request == null) ? null : request.kodePromo();
        Promo promo = promoService.validasiPromo(kodePromo, hasilAwal.subtotal());
        int persenPromo = (promo == null) ? 0 : promo.getPersen();
        PerhitunganService.Hasil hasil = (persenPromo == 0)
                ? hasilAwal
                : perhitunganService.hitungTotal(baris, persenPromo);

        return new PratinjauResponse(hasil.subtotal(), hargaBruto - hasilAwal.subtotal(),
                hasil.diskon(), hasil.pajak(), hasil.total());
    }

    /**
     * Detail pesanan berdasarkan id: pelanggan hanya pesanan miliknya, kasir boleh semua.
     */
    @Transactional(readOnly = true)
    public PesananResponse cariById(Long userId, Peran peran, Long pesananId) {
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
        return susunResponse(pesanan);
    }

    /**
     * Pelanggan membatalkan pesanannya sendiri (hanya miliknya) dan hanya saat status MENUNGGU_BAYAR.
     */
    @Transactional
    public PesananResponse batalPelanggan(Long userId, Long pesananId) {
        Pesanan pesanan = pesananRepository.findWithLockById(pesananId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PESANAN_TIDAK_DITEMUKAN));
        Pelanggan pelanggan = pelangganRepository.findByUserId(userId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PELANGGAN_TIDAK_DITEMUKAN));
        if (!pesanan.getPelangganId().equals(pelanggan.getId())) {
            throw BusinessException.forbidden(AturanBisnis.KODE_AKSES_DITOLAK);
        }
        if (pesanan.getStatus() != StatusPesanan.MENUNGGU_BAYAR) {
            throw BusinessException.conflict(AturanBisnis.KODE_PESANAN_TIDAK_DAPAT_DIBATALKAN);
        }
        batalkanPesanan(pesanan);
        return susunResponse(pesanan);
    }

    /**
     * Kasir membatalkan (void) pesanan apa pun yang masih MENUNGGU_BAYAR.
     */
    @Transactional
    public PesananResponse batalKasir(Long pesananId) {
        Pesanan pesanan = pesananRepository.findWithLockById(pesananId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PESANAN_TIDAK_DITEMUKAN));
        if (pesanan.getStatus() != StatusPesanan.MENUNGGU_BAYAR) {
            throw BusinessException.conflict(AturanBisnis.KODE_PESANAN_TIDAK_DAPAT_DIBATALKAN);
        }
        batalkanPesanan(pesanan);
        return susunResponse(pesanan);
    }

    /**
     * Membatalkan pesanan: status menjadi DIBATALKAN, stok dikembalikan, kuota promo dikembalikan.
     * Wajib dipanggil di dalam transaksi yang aktif. Peristiwa dibatalkan dikirim setelah commit.
     */
    public void batalkanPesanan(Pesanan pesanan) {
        List<DetailPesanan> details = detailPesananRepository.findByPesananId(pesanan.getId());
        pesanan.setStatus(StatusPesanan.DIBATALKAN);
        pesananRepository.save(pesanan);
        stokService.kembalikanStok(details);
        if (pesanan.getKodePromo() != null) {
            promoService.kembalikanKuotaByKode(pesanan.getKodePromo());
        }
        eventPublisher.publishEvent(new PesananDibatalkanEvent(pesanan.getId(), pesanan.getKodePesanan(),
                pesanan.getPelangganId()));
    }

    /**
     * Membatalkan semua pesanan MENUNGGU_BAYAR yang sudah melewati batas 30 menit.
     * Dipanggil oleh scheduler tiap 1 menit.
     */
    @Transactional
    public int kedaluwarsakan() {
        LocalDateTime batas = LocalDateTime.now(clock).minusMinutes(AturanBisnis.BATAS_WAKTU_BAYAR_MENIT);
        List<Pesanan> kandidat = pesananRepository.findByStatusAndWaktuDibuatBefore(
                StatusPesanan.MENUNGGU_BAYAR, batas);
        int jumlah = 0;
        for (Pesanan item : kandidat) {
            Pesanan pesanan = pesananRepository.findWithLockById(item.getId()).orElse(null);
            if (pesanan == null) {
                continue;
            }
            if (pesanan.getStatus() != StatusPesanan.MENUNGGU_BAYAR) {
                continue;
            }
            if (!pesanan.getWaktuDibuat().isBefore(batas)) {
                continue;
            }
            batalkanPesanan(pesanan);
            jumlah++;
        }
        return jumlah;
    }

    @Transactional(readOnly = true)
    public List<PesananResponse> daftarSaya(Long userId) {
        Pelanggan pelanggan = pelangganRepository.findByUserId(userId)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PELANGGAN_TIDAK_DITEMUKAN));
        return pesananRepository.findByPelangganIdOrderByWaktuDibuatDesc(pelanggan.getId())
                .stream().map(this::susunResponse).toList();
    }

    /**
     * Daftar pesanan untuk kasir. Filter tanggal opsional: untuk SELESAI memakai tanggal waktuBayar,
     * untuk status lain memakai tanggal waktuDibuat (zona WITA).
     */
    @Transactional(readOnly = true)
    public List<PesananResponse> daftarKasir(StatusPesanan status, LocalDate tanggal) {
        List<Pesanan> daftar = (status == null)
                ? pesananRepository.findAllByOrderByWaktuDibuatDesc()
                : pesananRepository.findByStatusOrderByWaktuDibuatDesc(status);
        return daftar.stream()
                .filter(pesanan -> tanggal == null || cocokTanggal(pesanan, tanggal))
                .map(this::susunResponse)
                .toList();
    }

    /**
     * Riwayat pesanan untuk kasir: hanya SELESAI dan DIBATALKAN, terbaru di atas, dengan paginasi.
     * Filter tanggal inklusif (zona WITA) berdasarkan waktuDibuat; q mencari sebagian kode pesanan.
     */
    @Transactional(readOnly = true)
    public RiwayatKasirResponse riwayatKasir(String status, LocalDate dari, LocalDate sampai,
                                             String q, int page, int size) {
        List<StatusPesanan> daftarStatus = new ArrayList<>();
        if (status == null || status.isBlank()) {
            daftarStatus.add(StatusPesanan.SELESAI);
            daftarStatus.add(StatusPesanan.DIBATALKAN);
        } else {
            StatusPesanan statusPesanan;
            try {
                statusPesanan = StatusPesanan.valueOf(status.trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw BusinessException.badRequest(AturanBisnis.KODE_STATUS_TIDAK_VALID);
            }
            if (statusPesanan == StatusPesanan.MENUNGGU_BAYAR) {
                throw BusinessException.badRequest(AturanBisnis.KODE_STATUS_TIDAK_VALID);
            }
            daftarStatus.add(statusPesanan);
        }
        if (dari != null && sampai != null && sampai.isBefore(dari)) {
            throw BusinessException.badRequest(AturanBisnis.KODE_RENTANG_TANGGAL_TIDAK_VALID);
        }

        int halaman = Math.max(0, page);
        int ukuran = (size < 1) ? AturanBisnis.UKURAN_HALAMAN_RIWAYAT_BAWAAN
                : Math.min(size, AturanBisnis.UKURAN_HALAMAN_RIWAYAT_MAKS);
        String kataKunci = (q == null) ? "" : q.trim().toLowerCase();

        List<Pesanan> tersaring = pesananRepository.findByStatusInOrderByWaktuDibuatDesc(daftarStatus)
                .stream()
                .filter(pesanan -> {
                    LocalDate tanggalDibuat = pesanan.getWaktuDibuat().toLocalDate();
                    if (dari != null && tanggalDibuat.isBefore(dari)) {
                        return false;
                    }
                    if (sampai != null && tanggalDibuat.isAfter(sampai)) {
                        return false;
                    }
                    return kataKunci.isEmpty()
                            || pesanan.getKodePesanan().toLowerCase().contains(kataKunci);
                })
                .toList();

        long totalElements = tersaring.size();
        int totalPages = (int) Math.ceil((double) totalElements / ukuran);
        int mulai = halaman * ukuran;
        List<Pesanan> potongan = (mulai >= tersaring.size())
                ? List.of()
                : tersaring.subList(mulai, Math.min(mulai + ukuran, tersaring.size()));

        Map<Long, String> namaPelanggan = susunNamaPelanggan(potongan);
        List<RiwayatKasirItem> content = new ArrayList<>();
        for (Pesanan pesanan : potongan) {
            Pembayaran pembayaran = pembayaranRepository.findByPesananId(pesanan.getId()).orElse(null);
            content.add(new RiwayatKasirItem(
                    pesanan.getId(),
                    pesanan.getKodePesanan(),
                    namaPelanggan.get(pesanan.getPelangganId()),
                    pesanan.getStatus(),
                    pesanan.getTotal(),
                    (pembayaran == null) ? null : pembayaran.getMetode(),
                    pesanan.getWaktuDibuat(),
                    (pembayaran == null) ? null : pembayaran.getWaktuBayar()));
        }
        return new RiwayatKasirResponse(content, halaman, ukuran, totalElements, totalPages);
    }

    private Map<Long, String> susunNamaPelanggan(List<Pesanan> pesananList) {
        Map<Long, String> hasil = new HashMap<>();
        if (pesananList.isEmpty()) {
            return hasil;
        }
        List<Long> idPelanggan = pesananList.stream()
                .map(Pesanan::getPelangganId)
                .distinct()
                .toList();
        List<Pelanggan> daftarPelanggan = pelangganRepository.findAllById(idPelanggan);
        Map<Long, Long> userIdPerPelanggan = new HashMap<>();
        List<Long> idUser = new ArrayList<>();
        for (Pelanggan pelanggan : daftarPelanggan) {
            userIdPerPelanggan.put(pelanggan.getId(), pelanggan.getUserId());
            idUser.add(pelanggan.getUserId());
        }
        for (User user : userRepository.findAllById(idUser)) {
            for (Map.Entry<Long, Long> entri : userIdPerPelanggan.entrySet()) {
                if (entri.getValue().equals(user.getId())) {
                    hasil.put(entri.getKey(), user.getNama());
                }
            }
        }
        return hasil;
    }

    private boolean cocokTanggal(Pesanan pesanan, LocalDate tanggal) {
        if (pesanan.getStatus() == StatusPesanan.SELESAI) {
            return pembayaranRepository.findByPesananId(pesanan.getId())
                    .map(Pembayaran::getWaktuBayar)
                    .filter(waktuBayar -> waktuBayar.toLocalDate().equals(tanggal))
                    .isPresent();
        }
        return pesanan.getWaktuDibuat().toLocalDate().equals(tanggal);
    }

    @Transactional(readOnly = true)
    public PesananResponse cariByKode(String kodePesanan) {
        Pesanan pesanan = pesananRepository.findByKodePesanan(kodePesanan)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PESANAN_TIDAK_DITEMUKAN));
        return susunResponse(pesanan);
    }

    private String buatKodePesanan(LocalDateTime waktu) {
        StringBuilder kode = new StringBuilder(AturanBisnis.PREFIX_KODE_PESANAN);
        kode.append(waktu.format(FORMAT_TANGGAL_KODE)).append('-');
        for (int i = 0; i < AturanBisnis.PANJANG_KODE_ACAK; i++) {
            int indeks = secureRandom.nextInt(AturanBisnis.KARAKTER_KODE_PESANAN.length());
            kode.append(AturanBisnis.KARAKTER_KODE_PESANAN.charAt(indeks));
        }
        return kode.toString();
    }

    private PesananResponse susunResponse(Pesanan pesanan) {
        List<DetailPesanan> details = detailPesananRepository.findByPesananId(pesanan.getId());
        Pembayaran pembayaran = pembayaranRepository.findByPesananId(pesanan.getId()).orElse(null);
        return susunResponse(pesanan, details, null, pembayaran);
    }

    private PesananResponse susunResponse(Pesanan pesanan, List<DetailPesanan> details,
                                          List<Produk> produkDiketahui, Pembayaran pembayaran) {
        Map<Long, Produk> petaProduk = new HashMap<>();
        if (produkDiketahui != null) {
            for (Produk produk : produkDiketahui) {
                petaProduk.put(produk.getId(), produk);
            }
        }
        List<Long> idBelumAda = new ArrayList<>();
        for (DetailPesanan detail : details) {
            if (!petaProduk.containsKey(detail.getProdukId()) && !idBelumAda.contains(detail.getProdukId())) {
                idBelumAda.add(detail.getProdukId());
            }
        }
        if (!idBelumAda.isEmpty()) {
            for (Produk produk : produkRepository.findAllById(idBelumAda)) {
                petaProduk.put(produk.getId(), produk);
            }
        }
        List<DetailPesananResponse> itemResponses = new ArrayList<>();
        for (DetailPesanan detail : details) {
            Produk produk = petaProduk.get(detail.getProdukId());
            itemResponses.add(new DetailPesananResponse(
                    detail.getProdukId(),
                    (produk == null) ? null : produk.getKode(),
                    (produk == null) ? null : produk.getNama(),
                    detail.getJumlah(),
                    detail.getHargaSatuan(),
                    detail.getSubtotalBaris()));
        }
        LocalDateTime waktuServer = LocalDateTime.now(clock).truncatedTo(ChronoUnit.SECONDS);
        return new PesananResponse(
                pesanan.getId(),
                pesanan.getKodePesanan(),
                pesanan.getPelangganId(),
                pesanan.getStatus(),
                pesanan.getSubtotal(),
                pesanan.getDiskon(),
                pesanan.getPajak(),
                pesanan.getTotal(),
                pesanan.getKodePromo(),
                pesanan.getWaktuDibuat(),
                pesanan.getWaktuDibuat().plusMinutes(AturanBisnis.BATAS_WAKTU_BAYAR_MENIT),
                waktuServer,
                itemResponses,
                (pembayaran == null) ? null : PembayaranResponse.dari(pembayaran));
    }
}
