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
@Table(name = "pesanan")
public class Pesanan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 30)
    private String kodePesanan;

    @Column(nullable = false)
    private Long pelangganId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatusPesanan status;

    @Column(nullable = false)
    private long subtotal;

    @Column(nullable = false)
    private long diskon;

    @Column(nullable = false)
    private long pajak;

    @Column(nullable = false)
    private long total;

    @Column(length = 50)
    private String kodePromo;

    @Column(nullable = false)
    private LocalDateTime waktuDibuat;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getKodePesanan() {
        return kodePesanan;
    }

    public void setKodePesanan(String kodePesanan) {
        this.kodePesanan = kodePesanan;
    }

    public Long getPelangganId() {
        return pelangganId;
    }

    public void setPelangganId(Long pelangganId) {
        this.pelangganId = pelangganId;
    }

    public StatusPesanan getStatus() {
        return status;
    }

    public void setStatus(StatusPesanan status) {
        this.status = status;
    }

    public long getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(long subtotal) {
        this.subtotal = subtotal;
    }

    public long getDiskon() {
        return diskon;
    }

    public void setDiskon(long diskon) {
        this.diskon = diskon;
    }

    public long getPajak() {
        return pajak;
    }

    public void setPajak(long pajak) {
        this.pajak = pajak;
    }

    public long getTotal() {
        return total;
    }

    public void setTotal(long total) {
        this.total = total;
    }

    public String getKodePromo() {
        return kodePromo;
    }

    public void setKodePromo(String kodePromo) {
        this.kodePromo = kodePromo;
    }

    public LocalDateTime getWaktuDibuat() {
        return waktuDibuat;
    }

    public void setWaktuDibuat(LocalDateTime waktuDibuat) {
        this.waktuDibuat = waktuDibuat;
    }
}
