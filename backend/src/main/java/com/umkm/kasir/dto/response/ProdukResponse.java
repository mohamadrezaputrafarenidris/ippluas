package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.Produk;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Data produk")
public record ProdukResponse(
        @Schema(description = "ID produk", example = "1") Long id,
        @Schema(description = "Kode produk", example = "KOPI-001") String kode,
        @Schema(description = "Nama produk", example = "Kopi") String nama,
        @Schema(description = "Harga dalam rupiah", example = "15000") long harga,
        @Schema(description = "Stok", example = "100") int stok,
        @Schema(description = "Status aktif", example = "true") boolean aktif,
        @Schema(description = "URL foto produk relatif, kosong bila belum ada foto",
                example = "/uploads/produk/3f1c2a4e-0000-4000-8000-000000000000.jpg")
        String fotoUrl) {

    public static ProdukResponse dari(Produk produk) {
        return new ProdukResponse(produk.getId(), produk.getKode(), produk.getNama(),
                produk.getHarga(), produk.getStok(), produk.isAktif(), produk.getFotoUrl());
    }
}
