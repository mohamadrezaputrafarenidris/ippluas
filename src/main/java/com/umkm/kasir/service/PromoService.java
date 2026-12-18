package com.umkm.kasir.service;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.request.PromoRequest;
import com.umkm.kasir.dto.response.PromoResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.Promo;
import com.umkm.kasir.repository.PromoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

@Service
public class PromoService {

    private final PromoRepository promoRepository;
    private final Clock clock;

    public PromoService(PromoRepository promoRepository, Clock clock) {
        this.promoRepository = promoRepository;
        this.clock = clock;
    }

    /**
     * Validasi promo dengan urutan wajib: a. ada, b. aktif, c. tanggal, d. minimal belanja, e. kuota.
     * Kode null atau kosong berarti tanpa promo (bukan error). Mengembalikan null bila tanpa promo.
     */
    public Promo validasiPromo(String kode, long subtotal) {
        if (kode == null || kode.isBlank()) {
            return null;
        }
        Promo promo = promoRepository.findByKode(kode.trim()).orElse(null);
        if (promo == null) {
            throw BusinessException.badRequest(AturanBisnis.KODE_PROMO_TIDAK_DITEMUKAN);
        }
        if (!promo.isAktif()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_PROMO_TIDAK_AKTIF);
        }
        LocalDate hariIni = LocalDate.now(clock);
        if (hariIni.isBefore(promo.getTanggalMulai()) || hariIni.isAfter(promo.getTanggalAkhir())) {
            throw BusinessException.badRequest(AturanBisnis.KODE_PROMO_KEDALUWARSA);
        }
        if (subtotal < promo.getMinimalBelanja()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_MINIMAL_BELANJA_TIDAK_TERPENUHI);
        }
        if (promo.getKuotaTerpakai() >= promo.getKuota()) {
            throw BusinessException.badRequest(AturanBisnis.KODE_KUOTA_PROMO_HABIS);
        }
        return promo;
    }

    /**
     * Pakai satu kuota secara atomik. Gagal bila kuota sudah habis (mis. balapan permintaan).
     */
    public void pakaiKuota(Long promoId) {
        int terupdate = promoRepository.pakaiKuota(promoId);
        if (terupdate == 0) {
            throw BusinessException.badRequest(AturanBisnis.KODE_KUOTA_PROMO_HABIS);
        }
    }

    public void kembalikanKuota(Long promoId) {
        promoRepository.kembalikanKuota(promoId);
    }

    public void kembalikanKuotaByKode(String kodePromo) {
        if (kodePromo == null || kodePromo.isBlank()) {
            return;
        }
        promoRepository.findByKode(kodePromo).ifPresent(promo -> promoRepository.kembalikanKuota(promo.getId()));
    }

    @Transactional(readOnly = true)
    public List<PromoResponse> daftar() {
        return promoRepository.findAllByOrderByIdAsc().stream().map(PromoResponse::dari).toList();
    }

    @Transactional
    public PromoResponse buat(PromoRequest request) {
        String kode = request.kode().trim();
        if (promoRepository.existsByKode(kode)) {
            throw BusinessException.conflict(AturanBisnis.KODE_KODE_PROMO_SUDAH_DIPAKAI);
        }
        if (request.tanggalAkhir().isBefore(request.tanggalMulai())) {
            throw BusinessException.badRequest(AturanBisnis.KODE_TANGGAL_TIDAK_VALID);
        }
        Promo promo = new Promo();
        promo.setKode(kode);
        promo.setPersen(request.persen());
        promo.setMinimalBelanja(request.minimalBelanja());
        promo.setKuota(request.kuota());
        promo.setKuotaTerpakai(0);
        promo.setTanggalMulai(request.tanggalMulai());
        promo.setTanggalAkhir(request.tanggalAkhir());
        promo.setAktif(request.aktif() == null || request.aktif());
        return PromoResponse.dari(promoRepository.save(promo));
    }

    @Transactional
    public PromoResponse ubah(Long id, PromoRequest request) {
        Promo promo = promoRepository.findById(id)
                .orElseThrow(() -> BusinessException.notFound(AturanBisnis.KODE_PROMO_TIDAK_DITEMUKAN));
        String kode = request.kode().trim();
        if (!promo.getKode().equals(kode) && promoRepository.existsByKode(kode)) {
            throw BusinessException.conflict(AturanBisnis.KODE_KODE_PROMO_SUDAH_DIPAKAI);
        }
        if (request.tanggalAkhir().isBefore(request.tanggalMulai())) {
            throw BusinessException.badRequest(AturanBisnis.KODE_TANGGAL_TIDAK_VALID);
        }
        promo.setKode(kode);
        promo.setPersen(request.persen());
        promo.setMinimalBelanja(request.minimalBelanja());
        promo.setKuota(request.kuota());
        promo.setTanggalMulai(request.tanggalMulai());
        promo.setTanggalAkhir(request.tanggalAkhir());
        if (request.aktif() != null) {
            promo.setAktif(request.aktif());
        }
        return PromoResponse.dari(promoRepository.save(promo));
    }
}
