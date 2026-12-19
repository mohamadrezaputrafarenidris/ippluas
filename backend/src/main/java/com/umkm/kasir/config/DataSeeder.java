package com.umkm.kasir.config;

import com.umkm.kasir.model.Pelanggan;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.model.Promo;
import com.umkm.kasir.model.Tier;
import com.umkm.kasir.model.User;
import com.umkm.kasir.repository.PelangganRepository;
import com.umkm.kasir.repository.ProdukRepository;
import com.umkm.kasir.repository.PromoRepository;
import com.umkm.kasir.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;

/**
 * Data awal hanya untuk profil dev. Dijalankan bila database masih kosong.
 */
@Component
@Profile("dev")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private static final String PASSWORD_PEMILIK = "pemilik123";
    private static final String PASSWORD_KASIR = "kasir123";
    private static final String PASSWORD_PELANGGAN = "pelanggan123";

    private final UserRepository userRepository;
    private final PelangganRepository pelangganRepository;
    private final ProdukRepository produkRepository;
    private final PromoRepository promoRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final boolean seedEnabled;

    public DataSeeder(UserRepository userRepository, PelangganRepository pelangganRepository,
                      ProdukRepository produkRepository, PromoRepository promoRepository,
                      PasswordEncoder passwordEncoder, Clock clock,
                      @Value("${app.seed.enabled:false}") boolean seedEnabled) {
        this.userRepository = userRepository;
        this.pelangganRepository = pelangganRepository;
        this.produkRepository = produkRepository;
        this.promoRepository = promoRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.seedEnabled = seedEnabled;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        if (userRepository.count() > 0) {
            log.info("Seed dev dilewati: data pengguna sudah ada.");
            return;
        }

        buatUser("pemilik", PASSWORD_PEMILIK, "Budi Pemilik", Peran.PEMILIK);
        buatUser("kasir", PASSWORD_KASIR, "Siti Kasir", Peran.KASIR);
        User pelangganUser = buatUser("pelanggan", PASSWORD_PELANGGAN, "Andi Pelanggan", Peran.PELANGGAN);
        Pelanggan pelanggan = new Pelanggan();
        pelanggan.setUserId(pelangganUser.getId());
        pelanggan.setTotalPoin(0L);
        pelanggan.setTier(Tier.BASIC);
        pelangganRepository.save(pelanggan);

        buatProduk("KOPI-001", "Kopi", 15_000L, 100);
        buatProduk("ROTI-001", "Roti", 8_000L, 100);
        buatProduk("TEH-001", "Teh Botol", 5_000L, 150);
        buatProduk("NASI-001", "Nasi Goreng", 20_000L, 50);
        buatProduk("ESKOPI-001", "Es Kopi Susu", 18_000L, 80);
        buatProduk("MIE-001", "Mie Goreng", 18_000L, 50);

        LocalDate hariIni = LocalDate.now(clock);
        buatPromo("HEMAT10", 10, 50_000L, 100, hariIni.minusDays(30), hariIni.plusDays(365));
        buatPromo("HEMAT50", 50, 600_000L, 10, hariIni.minusDays(30), hariIni.plusDays(365));

        log.info("Seed dev selesai. Akun: pemilik/{} | kasir/{} | pelanggan/{}",
                PASSWORD_PEMILIK, PASSWORD_KASIR, PASSWORD_PELANGGAN);
    }

    private User buatUser(String username, String password, String nama, Peran peran) {
        User user = new User();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setNama(nama);
        user.setPeran(peran);
        user.setAktif(true);
        return userRepository.save(user);
    }

    private void buatProduk(String kode, String nama, long harga, int stok) {
        Produk produk = new Produk();
        produk.setKode(kode);
        produk.setNama(nama);
        produk.setHarga(harga);
        produk.setStok(stok);
        produk.setAktif(true);
        produkRepository.save(produk);
    }

    private void buatPromo(String kode, int persen, long minimalBelanja, int kuota,
                           LocalDate mulai, LocalDate akhir) {
        Promo promo = new Promo();
        promo.setKode(kode);
        promo.setPersen(persen);
        promo.setMinimalBelanja(minimalBelanja);
        promo.setKuota(kuota);
        promo.setKuotaTerpakai(0);
        promo.setTanggalMulai(mulai);
        promo.setTanggalAkhir(akhir);
        promo.setAktif(true);
        promoRepository.save(promo);
    }
}
