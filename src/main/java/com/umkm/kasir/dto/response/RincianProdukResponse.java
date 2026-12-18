package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Rincian penjualan per produk")
public record RincianProdukResponse(
        @Schema(description = "ID produk", example = "1") Long produkId,
        @Schema(description = "Kode produk", example = "KOPI-001") String kodeProduk,
        @Schema(description = "Nama produk", example = "Kopi") String namaProduk,
        @Schema(description = "Jumlah terjual", example = "5") long jumlahTerjual,
        @Schema(description = "Total penjualan produk (jumlah subtotal baris setelah diskon grosir)",
                example = "71250") long totalPenjualan) {
}
