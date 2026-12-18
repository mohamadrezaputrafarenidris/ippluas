package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.request.ItemPesananRequest;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.DetailPesanan;
import com.umkm.kasir.model.Produk;
import com.umkm.kasir.repository.ProdukRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class StokService {

    private final ProdukRepository produkRepository;

    public StokService(ProdukRepository produkRepository) {
        this.produkRepository = produkRepository;
    }

    /**
     * Validasi keranjang dengan urutan wajib dan berhenti di kesalahan pertama:
     * a. keranjang kosong, b. lebih dari 10 baris, c. produk duplikat,
     * d. per item berurutan: produk ada dan aktif, jumlah 1-10, jumlah <= stok.
     */
    public void validasiKeranjang(List<ItemPesananRequest> items) {
        if (items == null || items.isEmpty()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_KERANJANG_KOSONG);
        }
        if (items.size() > AturanBisnis.MAKS_BARIS_ITEM) {
            throw BusinessException.badRequest(AturanBisnis.KODE_JUMLAH_ITEM_MELEBIHI_BATAS);
        }
        Set<Long> idTerlihat = new HashSet<>();
        for (ItemPesananRequest item : items) {
            if (item != null && item.produkId() != null && !idTerlihat.add(item.produkId())) {
                throw BusinessException.badRequest(AturanBisnis.KODE_PRODUK_DUPLIKAT);
            }
        }
        for (ItemPesananRequest item : items) {
            Long produkId = (item == null) ? null : item.produkId();
            Produk produk = (produkId == null) ? null : produkRepository.findById(produkId).orElse(null);
            if (produk == null || !produk.isAktif()) {
                throw BusinessException.badRequest(AturanBisnis.KODE_PRODUK_TIDAK_TERSEDIA);
            }
            Integer jumlah = item.jumlah();
            if (jumlah == null || jumlah < AturanBisnis.MIN_JUMLAH_ITEM || jumlah > AturanBisnis.MAKS_JUMLAH_ITEM) {
                throw BusinessException.badRequest(AturanBisnis.KODE_JUMLAH_TIDAK_VALID);
            }
            if (jumlah > produk.getStok()) {
                throw BusinessException.badRequest(AturanBisnis.KODE_STOK_TIDAK_CUKUP);
            }
        }
    }

    /**
     * Potong stok dengan update atomik "stok = stok - ? WHERE id = ? AND stok >= ?".
     * Urutan id menaik agar konsisten dan mencegah deadlock. Stok tidak pernah negatif.
     */
    public void potongStok(List<ItemPesananRequest> items) {
        List<ItemPesananRequest> urut = new ArrayList<>(items);
        urut.sort(Comparator.comparing(ItemPesananRequest::produkId));
        for (ItemPesananRequest item : urut) {
            int terupdate = produkRepository.kurangiStok(item.produkId(), item.jumlah());
            if (terupdate == 0) {
                throw BusinessException.badRequest(AturanBisnis.KODE_STOK_TIDAK_CUKUP);
            }
        }
    }

    /**
     * Kembalikan stok untuk pesanan yang dibatalkan atau kedaluwarsa.
     */
    public void kembalikanStok(List<DetailPesanan> details) {
        List<DetailPesanan> urut = new ArrayList<>(details);
        urut.sort(Comparator.comparing(DetailPesanan::getProdukId));
        for (DetailPesanan detail : urut) {
            produkRepository.tambahStok(detail.getProdukId(), detail.getJumlah());
        }
    }
}
