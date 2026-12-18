package com.umkm.kasir.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

@Schema(description = "Data promo (buat atau ubah)")
public record PromoRequest(
        @Schema(description = "Kode promo unik", example = "HEMAT10")
        @NotBlank(message = "KODE WAJIB DIISI")
        @Size(max = 50, message = "KODE TERLALU PANJANG")
        String kode,

        @Schema(description = "Persen diskon 1-100", example = "10")
        @NotNull(message = "PERSEN WAJIB DIISI")
        @Min(value = 1, message = "PERSEN TIDAK VALID")
        @Max(value = 100, message = "PERSEN TIDAK VALID")
        Integer persen,

        @Schema(description = "Minimal belanja dalam rupiah (dibandingkan dengan subtotal setelah diskon grosir)",
                example = "50000")
        @NotNull(message = "MINIMAL BELANJA WAJIB DIISI")
        @Min(value = 0, message = "MINIMAL BELANJA TIDAK VALID")
        Long minimalBelanja,

        @Schema(description = "Kuota pemakaian promo", example = "100")
        @NotNull(message = "KUOTA WAJIB DIISI")
        @Min(value = 0, message = "KUOTA TIDAK VALID")
        Integer kuota,

        @Schema(description = "Tanggal mulai berlaku (inklusif)", example = "2026-01-01")
        @NotNull(message = "TANGGAL MULAI WAJIB DIISI")
        LocalDate tanggalMulai,

        @Schema(description = "Tanggal akhir berlaku (inklusif)", example = "2026-12-31")
        @NotNull(message = "TANGGAL AKHIR WAJIB DIISI")
        LocalDate tanggalAkhir,

        @Schema(description = "Status aktif (opsional; default true saat buat, tetap saat ubah)", example = "true")
        Boolean aktif) {
}
