package com.umkm.kasir.exception;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.dto.response.ErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private final Clock clock;

    public GlobalExceptionHandler(Clock clock) {
        this.clock = clock;
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<ErrorResponse> handleBusiness(BusinessException ex) {
        return build(ex.getStatus(), ex.getKode(), ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        String pesan = AturanBisnis.pesanDariKode(AturanBisnis.KODE_VALIDASI_GAGAL);
        FieldError fieldError = ex.getBindingResult().getFieldError();
        if (fieldError != null && fieldError.getDefaultMessage() != null && !fieldError.getDefaultMessage().isBlank()) {
            pesan = fieldError.getDefaultMessage();
        }
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_VALIDASI_GAGAL, pesan);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> handleNotReadable(HttpMessageNotReadableException ex) {
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_FORMAT_TIDAK_VALID,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_FORMAT_TIDAK_VALID));
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_PARAMETER_TIDAK_VALID,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_PARAMETER_TIDAK_VALID));
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> handleMissingParam(MissingServletRequestParameterException ex) {
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_PARAMETER_TIDAK_VALID,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_PARAMETER_TIDAK_VALID));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> handleUploadSize(MaxUploadSizeExceededException ex) {
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_UKURAN_FOTO_MELEBIHI_BATAS,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_UKURAN_FOTO_MELEBIHI_BATAS));
    }

    @ExceptionHandler({MissingServletRequestPartException.class, MultipartException.class})
    public ResponseEntity<ErrorResponse> handleMultipart(Exception ex) {
        return build(HttpStatus.BAD_REQUEST, AturanBisnis.KODE_FORMAT_FOTO_TIDAK_VALID,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_FORMAT_FOTO_TIDAK_VALID));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> handleDataIntegrity(DataIntegrityViolationException ex) {
        log.warn("Data bentrok: {}", ex.getMostSpecificCause().getMessage());
        return build(HttpStatus.CONFLICT, AturanBisnis.KODE_DATA_BENTROK,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_DATA_BENTROK));
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> handleAccessDenied(AccessDeniedException ex) {
        return build(HttpStatus.FORBIDDEN, AturanBisnis.KODE_AKSES_DITOLAK,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_AKSES_DITOLAK));
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<ErrorResponse> handleAuthentication(AuthenticationException ex) {
        return build(HttpStatus.UNAUTHORIZED, AturanBisnis.KODE_TANPA_TOKEN,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_TANPA_TOKEN));
    }

    @ExceptionHandler(NoResourceFoundException.class)
    public ResponseEntity<ErrorResponse> handleNoResource(NoResourceFoundException ex) {
        return build(HttpStatus.NOT_FOUND, AturanBisnis.KODE_ENDPOINT_TIDAK_DITEMUKAN,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_ENDPOINT_TIDAK_DITEMUKAN));
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ErrorResponse> handleMethodNotSupported(HttpRequestMethodNotSupportedException ex) {
        return build(HttpStatus.METHOD_NOT_ALLOWED, "METODE_TIDAK_DIDUKUNG", "METODE TIDAK DIDUKUNG");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUmum(Exception ex) {
        log.error("Kesalahan server tidak terduga", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, AturanBisnis.KODE_KESALAHAN_SERVER,
                AturanBisnis.pesanDariKode(AturanBisnis.KODE_KESALAHAN_SERVER));
    }

    private ResponseEntity<ErrorResponse> build(HttpStatus status, String kode, String pesan) {
        ErrorResponse body = new ErrorResponse(status.value(), kode, pesan, waktuSekarang());
        return ResponseEntity.status(status).body(body);
    }

    private String waktuSekarang() {
        return OffsetDateTime.now(clock)
                .truncatedTo(ChronoUnit.SECONDS)
                .format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
    }
}
