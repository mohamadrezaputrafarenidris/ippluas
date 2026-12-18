package com.umkm.kasir.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "detail_pesanan")
public class DetailPesanan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long pesananId;

    @Column(nullable = false)
    private Long produkId;

    @Column(nullable = false)
    private int jumlah;

    @Column(nullable = false)
    private long hargaSatuan;

    @Column(nullable = false)
    private long subtotalBaris;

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

    public Long getProdukId() {
        return produkId;
    }

    public void setProdukId(Long produkId) {
        this.produkId = produkId;
    }

    public int getJumlah() {
        return jumlah;
    }

    public void setJumlah(int jumlah) {
        this.jumlah = jumlah;
    }

    public long getHargaSatuan() {
        return hargaSatuan;
    }

    public void setHargaSatuan(long hargaSatuan) {
        this.hargaSatuan = hargaSatuan;
    }

    public long getSubtotalBaris() {
        return subtotalBaris;
    }

    public void setSubtotalBaris(long subtotalBaris) {
        this.subtotalBaris = subtotalBaris;
    }
}
