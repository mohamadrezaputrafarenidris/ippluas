package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.request.ProdukRequest;
import com.umkm.kasir.dto.response.ProdukResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.Peran;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.repository.ProdukRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProdukService {

    private final ProdukRepository produkRepository;

    public ProdukService(ProdukRepository produkRepository) {
        this.produkRepository = produkRepository;
    }

    @Transactional(readOnly = true)
    public List<ProdukResponse> daftar(Peran peran) {
        List<Produk> daftarProduk = (peran == Peran.PEMILIK)
                ? produkRepository.findAllByOrderByIdAsc()
                : produkRepository.findByAktifTrueOrderByIdAsc();
        return daftarProduk.stream().map(ProdukResponse::dari).toList();
    }

    @Transactional
    public ProdukResponse buat(ProdukRequest request) {
        String kode = request.kode().trim();
        if (produkRepository.existsByKode(kode)) {
            throw BusinessException.conflict(AturanBisnis.KODE_KODE_PRODUK_SUDAH_DIPAKAI);
        }
        Produk produk = new Produk();
        produk.setKode(kode);
        produk.setNama(request.nama().trim());
        produk.setHarga(request.harga());
        produk.setStok(request.stok());
        produk.setAktif(request.aktif() == null || request.aktif());
        return ProdukResponse.dari(produkRepository.save(produk));
    }

    @Transactional
    public ProdukResponse ubah(Long id, ProdukRequest request) {
        Produk produk = cariProduk(id);
        String kode = request.kode().trim();
        if (!produk.getKode().equals(kode) && produkRepository.existsByKode(kode)) {
            throw BusinessException.conflict(AturanBisnis.KODE_KODE_PRODUK_SUDAH_DIPAKAI);
        }
        produk.setKode(kode);
        produk.setNama(request.nama().trim());
        produk.setHarga(request.harga());
        produk.setStok(request.stok());
        if (request.aktif() != null) {
            produk.setAktif(request.aktif());
        }
        return ProdukResponse.dari(produkRepository.save(produk));
    }

    /**
     * Soft delete: produk tidak dihapus fisik, hanya dinonaktifkan.
     */
    @Transactional
    public ProdukResponse nonaktifkan(Long id) {
        Produk produk = cariProduk(id);
        produk.setAktif(false);
        return ProdukResponse.dari(produkRepository.save(produk));
    }

    private Produk cariProduk(Long id) {
        return produkRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PRODUK_TIDAK_DITEMUKAN));
    }
}
