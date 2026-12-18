package com.umkm.kasir.exception;

import com.umkm.kasir.AturanBisnis;
import org.springframework.http.HttpStatus;

/**
 * Kesalahan bisnis yang membawa status HTTP, kode kesalahan, dan pesan baku.
 * Pesan default diambil dari kode: garis bawah diganti spasi (huruf kapital).
 */
public class BusinessException extends RuntimeException {

    private final HttpStatus status;
    private final String kode;

    public BusinessException(HttpStatus status, String kode) {
        this(status, kode, AturanBisnis.pesanDariKode(kode));
    }

    public BusinessException(HttpStatus status, String kode, String pesan) {
        super(pesan);
        this.status = status;
        this.kode = kode;
    }

    public static BusinessException badRequest(String kode) {
        return new BusinessException(HttpStatus.BAD_REQUEST, kode);
    }

    public static BusinessException unauthorized(String kode) {
        return new BusinessException(HttpStatus.UNAUTHORIZED, kode);
    }

    public static BusinessException forbidden(String kode) {
        return new BusinessException(HttpStatus.FORBIDDEN, kode);
    }

    public static BusinessException notFound(String kode) {
        return new BusinessException(HttpStatus.NOT_FOUND, kode);
    }

    public static BusinessException conflict(String kode) {
        return new BusinessException(HttpStatus.CONFLICT, kode);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getKode() {
        return kode;
    }
}
