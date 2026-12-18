package com.umkm.kasir.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "promo")
public class Promo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String kode;

    @Column(nullable = false)
    private int persen;

    @Column(nullable = false)
    private long minimalBelanja;

    @Column(nullable = false)
    private int kuota;

    @Column(nullable = false)
    private int kuotaTerpakai;

    @Column(nullable = false)
    private LocalDate tanggalMulai;

    @Column(nullable = false)
    private LocalDate tanggalAkhir;

    @Column(nullable = false)
    private boolean aktif = true;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getKode() {
        return kode;
    }

    public void setKode(String kode) {
        this.kode = kode;
    }

    public int getPersen() {
        return persen;
    }

    public void setPersen(int persen) {
        this.persen = persen;
    }

    public long getMinimalBelanja() {
        return minimalBelanja;
    }

    public void setMinimalBelanja(long minimalBelanja) {
        this.minimalBelanja = minimalBelanja;
    }

    public int getKuota() {
        return kuota;
    }

    public void setKuota(int kuota) {
        this.kuota = kuota;
    }

    public int getKuotaTerpakai() {
        return kuotaTerpakai;
    }

    public void setKuotaTerpakai(int kuotaTerpakai) {
        this.kuotaTerpakai = kuotaTerpakai;
    }

    public LocalDate getTanggalMulai() {
        return tanggalMulai;
    }

    public void setTanggalMulai(LocalDate tanggalMulai) {
        this.tanggalMulai = tanggalMulai;
    }

    public LocalDate getTanggalAkhir() {
        return tanggalAkhir;
    }

    public void setTanggalAkhir(LocalDate tanggalAkhir) {
        this.tanggalAkhir = tanggalAkhir;
    }

    public boolean isAktif() {
        return aktif;
    }

    public void setAktif(boolean aktif) {
        this.aktif = aktif;
    }
}
