package com.umkm.kasir.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Detail satu baris item pesanan")
public record DetailPesananResponse(
        @Schema(description = "ID produk", example = "1") Long produkId,
        @Schema(description = "Kode produk", example = "KOPI-001") String kodeProduk,
        @Schema(description = "Nama produk", example = "Kopi") String namaProduk,
        @Schema(description = "Jumlah", example = "5") int jumlah,
        @Schema(description = "Harga satuan", example = "15000") long hargaSatuan,
        @Schema(description = "Subtotal baris setelah diskon grosir", example = "71250") long subtotalBaris) {
}
