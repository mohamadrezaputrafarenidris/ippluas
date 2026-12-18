package com.umkm.kasir.dto.response;

import com.umkm.kasir.model.Promo;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDate;

@Schema(description = "Data promo")
public record PromoResponse(
        @Schema(description = "ID promo", example = "1") Long id,
        @Schema(description = "Kode promo", example = "HEMAT10") String kode,
        @Schema(description = "Persen diskon", example = "10") int persen,
        @Schema(description = "Minimal belanja", example = "50000") long minimalBelanja,
        @Schema(description = "Kuota", example = "100") int kuota,
        @Schema(description = "Kuota terpakai", example = "0") int kuotaTerpakai,
        @Schema(description = "Tanggal mulai", example = "2026-01-01") LocalDate tanggalMulai,
        @Schema(description = "Tanggal akhir", example = "2026-12-31") LocalDate tanggalAkhir,
        @Schema(description = "Status aktif", example = "true") boolean aktif) {

    public static PromoResponse dari(Promo promo) {
        return new PromoResponse(promo.getId(), promo.getKode(), promo.getPersen(),
                promo.getMinimalBelanja(), promo.getKuota(), promo.getKuotaTerpakai(),
                promo.getTanggalMulai(), promo.getTanggalAkhir(), promo.isAktif());
    }
}
