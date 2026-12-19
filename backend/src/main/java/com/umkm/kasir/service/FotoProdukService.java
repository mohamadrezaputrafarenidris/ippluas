package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.response.ProdukResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.repository.ProdukRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;

/**
 * Menyimpan dan menghapus foto produk. Nama berkas di server dibuat acak (UUID)
 * dengan ekstensi hasil validasi; nama berkas dari klien tidak pernah dipakai.
 */
@Service
public class FotoProdukService {

    private static final String PREFIX_URL = "/uploads/produk/";
    private static final Map<String, String> EKSTENSI_KE_TIPE = Map.of(
            "jpg", "image/jpeg",
            "jpeg", "image/jpeg",
            "png", "image/png",
            "webp", "image/webp");
    private static final Map<String, String> TIPE_KE_EKSTENSI = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private final ProdukRepository produkRepository;
    private final Path direktoriUnggah;

    public FotoProdukService(ProdukRepository produkRepository,
                             @Value("${app.upload-dir:./uploads}") String uploadDir) {
        this.produkRepository = produkRepository;
        this.direktoriUnggah = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public ProdukResponse simpanFoto(Long id, MultipartFile file) {
        Produk produk = cariProduk(id);
        if (file == null || file.isEmpty()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_FORMAT_FOTO_TIDAK_VALID);
        }
        if (file.getSize() > AturanBisnis.MAKS_UKURAN_FOTO_BYTE) {
            throw BusinessException.badRequest(AturanBisnis.KODE_UKURAN_FOTO_MELEBIHI_BATAS);
        }
        String ekstensi = validasiFoto(file);
        String namaBaru = UUID.randomUUID() + "." + ekstensi;
        Path folderProduk = direktoriUnggah.resolve("produk");
        Path tujuan = folderProduk.resolve(namaBaru).normalize();
        if (!tujuan.startsWith(folderProduk)) {
            throw BusinessException.badRequest(AturanBisnis.KODE_FORMAT_FOTO_TIDAK_VALID);
        }
        try {
            Files.createDirectories(folderProduk);
            file.transferTo(tujuan.toFile());
        } catch (IOException ex) {
            throw new IllegalStateException("Gagal menyimpan foto produk", ex);
        }
        String fotoLama = produk.getFotoUrl();
        produk.setFotoUrl(PREFIX_URL + namaBaru);
        ProdukResponse response = ProdukResponse.dari(produkRepository.save(produk));
        hapusBerkas(fotoLama);
        return response;
    }

    @Transactional
    public ProdukResponse hapusFoto(Long id) {
        Produk produk = cariProduk(id);
        String fotoLama = produk.getFotoUrl();
        produk.setFotoUrl(null);
        ProdukResponse response = ProdukResponse.dari(produkRepository.save(produk));
        hapusBerkas(fotoLama);
        return response;
    }

    /**
     * Periksa tipe konten DAN ekstensi berkas. Keduanya harus salah satu dari JPEG, PNG, atau WebP
     * dan saling cocok. Mengembalikan ekstensi kanonik untuk nama berkas di server.
     */
    private String validasiFoto(MultipartFile file) {
        String tipe = (file.getContentType() == null)
                ? ""
                : file.getContentType().trim().toLowerCase(Locale.ROOT);
        String ekstensiServer = TIPE_KE_EKSTENSI.get(tipe);
        String namaAsli = (file.getOriginalFilename() == null) ? "" : file.getOriginalFilename();
        int titik = namaAsli.lastIndexOf('.');
        String ekstensiKlien = (titik >= 0) ? namaAsli.substring(titik + 1).toLowerCase(Locale.ROOT) : "";
        String tipeDariEkstensi = EKSTENSI_KE_TIPE.get(ekstensiKlien);
        if (ekstensiServer == null || tipeDariEkstensi == null || !tipeDariEkstensi.equals(tipe)) {
            throw BusinessException.badRequest(AturanBisnis.KODE_FORMAT_FOTO_TIDAK_VALID);
        }
        return ekstensiServer;
    }

    private void hapusBerkas(String fotoUrl) {
        if (fotoUrl == null || !fotoUrl.startsWith(PREFIX_URL)) {
            return;
        }
        String namaBerkas = fotoUrl.substring(PREFIX_URL.length());
        if (namaBerkas.isEmpty() || namaBerkas.contains("/") || namaBerkas.contains("\\")
                || namaBerkas.contains("..")) {
            return;
        }
        Path folderProduk = direktoriUnggah.resolve("produk");
        Path berkas = folderProduk.resolve(namaBerkas).normalize();
        if (!berkas.startsWith(folderProduk)) {
            return;
        }
        try {
            Files.deleteIfExists(berkas);
        } catch (IOException ex) {
            throw new IllegalStateException("Gagal menghapus foto produk lama", ex);
        }
    }

    private Produk cariProduk(Long id) {
        return produkRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PRODUK_TIDAK_DITEMUKAN));
    }
}
