package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.event.PesananDibatalkanEvent;
import com.umkm.kasir.event.PesananDibuatEvent;
import com.umkm.kasir.event.PesananSelesaiEvent;
import com.umkm.kasir.model.Pelanggan;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.PeristiwaNotifikasi;
import com.umkm.kasir.model.User;
import com.umkm.kasir.notifikasi.FirebaseClient;
import com.umkm.kasir.repository.PelangganRepository;
import com.umkm.kasir.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * Menentukan penerima dan pesan notifikasi, lalu mengirimnya lewat FirebaseClient.
 * Pemilik tidak pernah menerima notifikasi.
 */
@Service
public class NotifikasiService {

    private static final Logger log = LoggerFactory.getLogger(NotifikasiService.class);
    private static final DateTimeFormatter FORMAT_JAM = DateTimeFormatter.ofPattern(AturanBisnis.FORMAT_JAM);

    /**
     * Calon penerima notifikasi (pengguna dengan token FCM-nya).
     */
    public record Penerima(Long userId, String nama, String fcmToken) {
    }

    /**
     * Satu notifikasi yang siap dikirim.
     */
    public record Notifikasi(Long userId, String fcmToken, String pesan) {
    }

    private final UserRepository userRepository;
    private final PelangganRepository pelangganRepository;
    private final FirebaseClient firebaseClient;

    public NotifikasiService(UserRepository userRepository, PelangganRepository pelangganRepository,
                             FirebaseClient firebaseClient) {
        this.userRepository = userRepository;
        this.pelangganRepository = pelangganRepository;
        this.firebaseClient = firebaseClient;
    }

    /**
     * Fungsi murni: menentukan daftar (penerima, pesan) untuk satu peristiwa.
     * Matriks:
     * - PESANAN_DIBUAT: pelanggan ("Pesanan #KODE dibuat. Bayar di kasir sebelum HH:MM.") dan semua kasir
     *   ("Pesanan baru #KODE menunggu pembayaran.").
     * - PESANAN_SELESAI: pelanggan ("Pesanan #KODE selesai. Poin +N.").
     * - PESANAN_DIBATALKAN: pelanggan ("Pesanan #KODE dibatalkan.") dan semua kasir
     *   ("Pesanan #KODE dibatalkan, tidak perlu diproses.").
     * Maksimal satu notifikasi per penerima per peristiwa. Pemilik tidak pernah menerima notifikasi.
     */
    public List<Notifikasi> tentukanNotifikasi(PeristiwaNotifikasi peristiwa, String kodePesanan,
                                               LocalDateTime batasBayar, long poinDidapat,
                                               Penerima pelanggan, List<Penerima> semuaKasir) {
        List<Notifikasi> hasil = new ArrayList<>();
        Set<String> sudahDapat = new HashSet<>();
        if (peristiwa == null) {
            return hasil;
        }
        switch (peristiwa) {
            case PESANAN_DIBUAT:
                if (pelanggan != null) {
                    String pesan = String.format(AturanBisnis.NOTIF_PESANAN_DIBUAT_PELANGGAN,
                            kodePesanan, formatJam(batasBayar));
                    tambahNotifikasi(hasil, sudahDapat, pelanggan, pesan);
                }
                if (semuaKasir != null) {
                    String pesanKasir = String.format(AturanBisnis.NOTIF_PESANAN_DIBUAT_KASIR, kodePesanan);
                    for (Penerima kasir : semuaKasir) {
                        tambahNotifikasi(hasil, sudahDapat, kasir, pesanKasir);
                    }
                }
                break;
            case PESANAN_SELESAI:
                if (pelanggan != null) {
                    String pesan = String.format(AturanBisnis.NOTIF_PESANAN_SELESAI_PELANGGAN,
                            kodePesanan, poinDidapat);
                    tambahNotifikasi(hasil, sudahDapat, pelanggan, pesan);
                }
                break;
            case PESANAN_DIBATALKAN:
                if (pelanggan != null) {
                    String pesan = String.format(AturanBisnis.NOTIF_PESANAN_DIBATALKAN_PELANGGAN, kodePesanan);
                    tambahNotifikasi(hasil, sudahDapat, pelanggan, pesan);
                }
                if (semuaKasir != null) {
                    String pesanKasir = String.format(AturanBisnis.NOTIF_PESANAN_DIBATALKAN_KASIR, kodePesanan);
                    for (Penerima kasir : semuaKasir) {
                        tambahNotifikasi(hasil, sudahDapat, kasir, pesanKasir);
                    }
                }
                break;
            default:
                break;
        }
        return hasil;
    }

    private static void tambahNotifikasi(List<Notifikasi> hasil, Set<String> sudahDapat,
                                         Penerima penerima, String pesan) {
        if (penerima == null) {
            return;
        }
        if (penerima.userId() == null && (penerima.fcmToken() == null || penerima.fcmToken().isBlank())) {
            return;
        }
        String kunci = (penerima.userId() != null) ? "u:" + penerima.userId() : "t:" + penerima.fcmToken();
        if (!sudahDapat.add(kunci)) {
            return;
        }
        hasil.add(new Notifikasi(penerima.userId(), penerima.fcmToken(), pesan));
    }

    private static String formatJam(LocalDateTime waktu) {
        return (waktu == null) ? "" : waktu.format(FORMAT_JAM);
    }

    /**
     * Dipanggil setelah transaksi pesanan dibuat di-commit.
     */
    @Transactional(readOnly = true)
    public void kirimPesananDibuat(PesananDibuatEvent event) {
        Penerima pelanggan = cariPelanggan(event.pelangganId());
        List<Penerima> semuaKasir = daftarKasirAktif();
        List<Notifikasi> daftar = tentukanNotifikasi(PeristiwaNotifikasi.PESANAN_DIBUAT, event.kodePesanan(),
                event.batasBayar(), 0L, pelanggan, semuaKasir);
        kirimSemua(daftar);
    }

    /**
     * Dipanggil setelah transaksi pembayaran selesai di-commit.
     */
    @Transactional(readOnly = true)
    public void kirimPesananSelesai(PesananSelesaiEvent event) {
        Penerima pelanggan = cariPelanggan(event.pelangganId());
        List<Notifikasi> daftar = tentukanNotifikasi(PeristiwaNotifikasi.PESANAN_SELESAI, event.kodePesanan(),
                null, event.poinDidapat(), pelanggan, null);
        kirimSemua(daftar);
    }

    /**
     * Dipanggil setelah transaksi pembatalan pesanan di-commit.
     */
    @Transactional(readOnly = true)
    public void kirimPesananDibatalkan(PesananDibatalkanEvent event) {
        Penerima pelanggan = cariPelanggan(event.pelangganId());
        List<Penerima> semuaKasir = daftarKasirAktif();
        List<Notifikasi> daftar = tentukanNotifikasi(PeristiwaNotifikasi.PESANAN_DIBATALKAN, event.kodePesanan(),
                null, 0L, pelanggan, semuaKasir);
        kirimSemua(daftar);
    }

    private Penerima cariPelanggan(Long pelangganId) {
        if (pelangganId == null) {
            return null;
        }
        Pelanggan pelanggan = pelangganRepository.findById(pelangganId).orElse(null);
        if (pelanggan == null || pelanggan.getUserId() == null) {
            return null;
        }
        User user = userRepository.findById(pelanggan.getUserId()).orElse(null);
        if (user == null) {
            return null;
        }
        return new Penerima(user.getId(), user.getNama(), user.getFcmToken());
    }

    private List<Penerima> daftarKasirAktif() {
        List<Penerima> kasir = new ArrayList<>();
        for (User user : userRepository.findByPeranAndAktifTrue(Peran.KASIR)) {
            kasir.add(new Penerima(user.getId(), user.getNama(), user.getFcmToken()));
        }
        return kasir;
    }

    private void kirimSemua(List<Notifikasi> daftar) {
        for (Notifikasi notifikasi : daftar) {
            if (notifikasi.fcmToken() == null || notifikasi.fcmToken().isBlank()) {
                log.info("Notifikasi dilewati (token FCM kosong) untuk pengguna {}: {}",
                        notifikasi.userId(), notifikasi.pesan());
                continue;
            }
            try {
                firebaseClient.kirimNotifikasi(notifikasi.fcmToken(), AturanBisnis.NOTIF_JUDUL, notifikasi.pesan());
            } catch (Exception ex) {
                log.warn("Gagal mengirim notifikasi ke pengguna {}: {}", notifikasi.userId(), ex.getMessage());
            }
        }
    }
}
