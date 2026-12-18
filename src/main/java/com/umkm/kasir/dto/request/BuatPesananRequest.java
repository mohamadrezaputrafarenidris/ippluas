package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(description = "Permintaan membuat pesanan")
public record BuatPesananRequest(
        @Schema(description = "Daftar item (1-10 baris, produk tidak boleh duplikat, jumlah 1-10)",
                example = "[{\"produkId\":1,\"jumlah\":5},{\"produkId\":2,\"jumlah\":2}]")
        List<ItemPesananRequest> items,

        @Schema(description = "Kode promo (opsional)", example = "HEMAT10")
        String kodePromo) {
}
