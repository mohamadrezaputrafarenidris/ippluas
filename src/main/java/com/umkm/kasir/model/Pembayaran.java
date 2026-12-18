package com.umkm.kasir.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "pembayaran")
public class Pembayaran {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Unik: satu pesanan hanya boleh punya satu pembayaran. */
    @Column(nullable = false, unique = true)
    private Long pesananId;

    @Column(nullable = false)
    private Long kasirId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private MetodePembayaran metode;

    @Column(nullable = false)
    private long nominalDiterima;

    @Column(nullable = false)
    private long kembalian;

    @Column(nullable = false)
    private LocalDateTime waktuBayar;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getPesananId() {
        return pesananId;
    }

    public void setPesananId(Long pesananId) {
        this.pesananId = pesananId;
    }

    public Long getKasirId() {
        return kasirId;
    }

    public void setKasirId(Long kasirId) {
        this.kasirId = kasirId;
    }

    public MetodePembayaran getMetode() {
        return metode;
    }

    public void setMetode(MetodePembayaran metode) {
        this.metode = metode;
    }

    public long getNominalDiterima() {
        return nominalDiterima;
    }

    public void setNominalDiterima(long nominalDiterima) {
        this.nominalDiterima = nominalDiterima;
    }

    public long getKembalian() {
        return kembalian;
    }

    public void setKembalian(long kembalian) {
        this.kembalian = kembalian;
    }

    public LocalDateTime getWaktuBayar() {
        return waktuBayar;
    }

    public void setWaktuBayar(LocalDateTime waktuBayar) {
        this.waktuBayar = waktuBayar;
    }
}
