package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Perhitungan total pesanan. Fungsi murni: semua input lewat parameter, tanpa akses database.
 */
@Service
public class PerhitunganService {

    /**
     * Satu baris item untuk dihitung.
     */
    public record Baris(long hargaSatuan, int jumlah) {
    }

    /**
     * Hasil perhitungan. subtotalBaris berurutan sesuai urutan baris input.
     */
    public record Hasil(long subtotal, long diskon, long pajak, long total, List<Long> subtotalBaris) {
    }

    /**
     * Rumus:
     * subtotalBaris = harga x jumlah; jika jumlah >= 5 dikurangi floor(subtotalBaris x 5 / 100).
     * subtotal = jumlah seluruh subtotalBaris.
     * diskonPromo = min(floor(subtotal x persen / 100), 50.000); tanpa promo = 0.
     * pajak = (subtotal - diskonPromo + 5) / 10, yaitu 10% dibulatkan setengah ke atas.
     * total = (subtotal - diskonPromo) + pajak.
     */
    public Hasil hitungTotal(List<Baris> baris, int persenPromo) {
        List<Long> subtotalBaris = new ArrayList<>();
        long subtotal = 0L;
        if (baris != null) {
            for (Baris b : baris) {
                long bruto = b.hargaSatuan() * b.jumlah();
                long nilaiBaris = bruto;
                if (b.jumlah() >= AturanBisnis.MIN_JUMLAH_GROSIR) {
                    long potonganGrosir = (bruto * AturanBisnis.PERSEN_DISKON_GROSIR) / 100;
                    nilaiBaris = bruto - potonganGrosir;
                }
                subtotalBaris.add(nilaiBaris);
                subtotal = subtotal + nilaiBaris;
            }
        }

        long diskonPromo = 0L;
        if (persenPromo > 0) {
            diskonPromo = (subtotal * persenPromo) / 100;
            if (diskonPromo > AturanBisnis.MAKS_DISKON_PROMO) {
                diskonPromo = AturanBisnis.MAKS_DISKON_PROMO;
            }
        }

        long dasarPajak = subtotal - diskonPromo;
        long pajak = (dasarPajak + AturanBisnis.PEMBULAT_PAJAK) / AturanBisnis.PEMBAGI_PAJAK;
        long total = dasarPajak + pajak;
        return new Hasil(subtotal, diskonPromo, pajak, total, Collections.unmodifiableList(subtotalBaris));
    }
}
