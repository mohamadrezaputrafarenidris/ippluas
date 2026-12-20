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
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.Clock;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Data awal hanya untuk profil dev. Dijalankan bila database masih kosong,
 * ditambah penyelarasan idempoten MIE-001 dan foto awal dari folder seed-foto.
 */
@Component
@Profile("dev")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private static final String PASSWORD_PEMILIK = "pemilik123";
    private static final String PASSWORD_KASIR = "kasir123";
    private static final String PASSWORD_PELANGGAN = "pelanggan123";
    private static final String KODE_MIE_GORENG = "MIE-001";
    private static final Set<String> EKSTENSI_FOTO = Set.of("jpg", "jpeg", "png", "webp");

    private final UserRepository userRepository;
    private final PelangganRepository pelangganRepository;
    private final ProdukRepository produkRepository;
    private final PromoRepository promoRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;
    private final boolean seedEnabled;
    private final Path direktoriUnggah;

    public DataSeeder(UserRepository userRepository, PelangganRepository pelangganRepository,
                      ProdukRepository produkRepository, PromoRepository promoRepository,
                      PasswordEncoder passwordEncoder, Clock clock,
                      @Value("${app.seed.enabled:false}") boolean seedEnabled,
                      @Value("${app.upload-dir:./uploads}") String uploadDir) {
        this.userRepository = userRepository;
        this.pelangganRepository = pelangganRepository;
        this.produkRepository = produkRepository;
        this.promoRepository = promoRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.seedEnabled = seedEnabled;
        this.direktoriUnggah = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }
        if (userRepository.count() > 0) {
            log.info("Seed dev dilewati: data pengguna sudah ada.");
        } else {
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
            buatProduk(KODE_MIE_GORENG, "Mie Goreng", 18_000L, 50);

            LocalDate hariIni = LocalDate.now(clock);
            buatPromo("HEMAT10", 10, 50_000L, 100, hariIni.minusDays(30), hariIni.plusDays(365));
            buatPromo("HEMAT50", 50, 600_000L, 10, hariIni.minusDays(30), hariIni.plusDays(365));

            log.info("Seed dev selesai. Akun: pemilik/{} | kasir/{} | pelanggan/{}",
                    PASSWORD_PEMILIK, PASSWORD_KASIR, PASSWORD_PELANGGAN);
        }

        pastikanMenuKeenam();
        seedFotoProduk();
    }

    private void pastikanMenuKeenam() {
        if (produkRepository.findByKode(KODE_MIE_GORENG).isPresent()) {
            return;
        }
        buatProduk(KODE_MIE_GORENG, "Mie Goreng", 18_000L, 50);
        log.info("Produk {} ditambahkan secara idempoten.", KODE_MIE_GORENG);
    }

    private void seedFotoProduk() {
        PathMatchingResourcePatternResolver resolver = new PathMatchingResourcePatternResolver();
        Resource[] resources;
        try {
            resources = resolver.getResources("classpath:seed-foto/*");
        } catch (IOException ex) {
            log.warn("Gagal membaca folder seed-foto: {}", ex.getMessage());
            return;
        }

        int tersalin = 0;
        for (Resource resource : resources) {
            String nama = resource.getFilename();
            if (nama == null || nama.startsWith(".")) {
                continue;
            }
            int titik = nama.lastIndexOf('.');
            if (titik <= 0) {
                continue;
            }
            String kode = nama.substring(0, titik).toUpperCase(Locale.ROOT);
            String ekstensi = nama.substring(titik + 1).toLowerCase(Locale.ROOT);
            if (!EKSTENSI_FOTO.contains(ekstensi)) {
                continue;
            }
            Produk produk = produkRepository.findByKode(kode).orElse(null);
            if (produk == null) {
                continue;
            }
            if (produk.getFotoUrl() != null && !produk.getFotoUrl().isBlank()) {
                continue;
            }
            try {
                Path folderProduk = direktoriUnggah.resolve("produk");
                Files.createDirectories(folderProduk);
                String namaBaru = UUID.randomUUID() + "." + ekstensi;
                Path tujuan = folderProduk.resolve(namaBaru).normalize();
                if (!tujuan.startsWith(folderProduk)) {
                    continue;
                }
                try (InputStream input = resource.getInputStream()) {
                    Files.copy(input, tujuan, StandardCopyOption.REPLACE_EXISTING);
                }
                produk.setFotoUrl("/uploads/produk/" + namaBaru);
                produkRepository.save(produk);
                tersalin++;
            } catch (IOException ex) {
                log.warn("Gagal menyalin foto seed untuk {}: {}", kode, ex.getMessage());
            }
        }

        if (resources.length == 0 || tersalin == 0) {
            log.info("Folder seed-foto kosong atau tidak ada foto baru. Letakkan berkas bernama "
                    + "KOPI-001.jpg, ROTI-001.jpg, TEH-001.jpg, NASI-001.jpg, ESKOPI-001.jpg, "
                    + "dan MIE-001.jpg (bisa .jpeg/.png/.webp).");
        } else {
            log.info("{} foto awal produk disalin dari seed-foto.", tersalin);
        }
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
