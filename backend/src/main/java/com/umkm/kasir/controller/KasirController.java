package com.umkm.kasir.controller;

import com.umkm.kasir.AturanBisnis;
import com.umkm.kasir.config.UserPrincipal;
import com.umkm.kasir.dto.request.BayarRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.PembayaranResponse;
import com.umkm.kasir.dto.response.PesananResponse;
import com.umkm.kasir.dto.response.RiwayatKasirResponse;
import com.umkm.kasir.exception.BusinessException;
import com.umkm.kasir.model.StatusPesanan;
import com.umkm.kasir.service.PembayaranService;
import com.umkm.kasir.service.PesananService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/kasir")
@Tag(name = "Kasir", description = "Daftar pesanan, pembayaran, dan void pesanan (Kasir)")
@SecurityRequirement(name = "bearerAuth")
public class KasirController {

    private final PesananService pesananService;
    private final PembayaranService pembayaranService;

    public KasirController(PesananService pesananService, PembayaranService pembayaranService) {
        this.pesananService = pesananService;
        this.pembayaranService = pembayaranService;
    }

    @GetMapping("/pesanan")
    @Operation(summary = "Daftar pesanan (Kasir)",
            description = "Filter status opsional (default MENUNGGU_BAYAR): MENUNGGU_BAYAR, SELESAI, atau DIBATALKAN. "
                    + "Filter tanggal opsional (yyyy-MM-dd, WITA): untuk SELESAI memakai tanggal waktu bayar, "
                    + "untuk status lain memakai tanggal pesanan dibuat.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daftar pesanan"),
            @ApiResponse(responseCode = "400", description = "Status tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<PesananResponse> daftarPesanan(
            @Parameter(description = "Status pesanan, default MENUNGGU_BAYAR", example = "MENUNGGU_BAYAR")
            @RequestParam(required = false) String status,
            @Parameter(description = "Tanggal opsional format yyyy-MM-dd (WITA)", example = "2026-12-19")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate tanggal) {
        StatusPesanan statusPesanan = StatusPesanan.MENUNGGU_BAYAR;
        if (status != null && !status.isBlank()) {
            try {
                statusPesanan = StatusPesanan.valueOf(status.trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw BusinessException.badRequest(AturanBisnis.KODE_STATUS_TIDAK_VALID);
            }
        }
        return pesananService.daftarKasir(statusPesanan, tanggal);
    }

    @GetMapping("/riwayat")
    @Operation(summary = "Riwayat pesanan selesai dan dibatalkan (Kasir)",
            description = "status opsional: SELESAI atau DIBATALKAN (kosong = keduanya; MENUNGGU_BAYAR tidak termasuk). "
                    + "dari/sampai opsional (yyyy-MM-dd, WITA, inklusif) berdasarkan waktuDibuat. "
                    + "q mencari sebagian kode pesanan tanpa membedakan huruf besar/kecil. "
                    + "Urut waktuDibuat menurun, size maksimal 100.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Riwayat pesanan dengan paginasi"),
            @ApiResponse(responseCode = "400", description = "Status atau rentang tanggal tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public RiwayatKasirResponse riwayat(
            @Parameter(description = "Status pesanan: SELESAI atau DIBATALKAN (opsional)", example = "SELESAI")
            @RequestParam(required = false) String status,
            @Parameter(description = "Tanggal awal format yyyy-MM-dd (WITA), inklusif", example = "2026-12-13")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dari,
            @Parameter(description = "Tanggal akhir format yyyy-MM-dd (WITA), inklusif", example = "2026-12-19")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate sampai,
            @Parameter(description = "Cari sebagian kode pesanan", example = "ORD-20261219")
            @RequestParam(required = false) String q,
            @Parameter(description = "Nomor halaman mulai 0", example = "0")
            @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Ukuran halaman (maksimal 100)", example = "20")
            @RequestParam(defaultValue = "20") int size) {
        return pesananService.riwayatKasir(status, dari, sampai, q, page, size);
    }

    @GetMapping("/pesanan/{kodePesanan}")
    @Operation(summary = "Detail pesanan berdasarkan kode pesanan (Kasir)",
            description = "Contoh kode: ORD-20261219-A1B2C3")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Detail pesanan"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PesananResponse detailPesanan(
            @Parameter(description = "Kode pesanan", example = "ORD-20261219-A1B2C3")
            @PathVariable String kodePesanan) {
        return pesananService.cariByKode(kodePesanan);
    }

    @PostMapping("/pesanan/{id}/bayar")
    @Operation(summary = "Bayar pesanan (Kasir)",
            description = "TUNAI: nominal harus > 0 dan >= total; kembalian = nominal - total. "
                    + "QRIS (simulasi): nominal harus sama persis dengan total; kembalian 0. "
                    + "Jika berhasil: status SELESAI, pembayaran disimpan, poin pelanggan ditambah.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pembayaran berhasil"),
            @ApiResponse(responseCode = "400", description = "Metode atau nominal tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Pesanan tidak dapat dibayar (sudah selesai, dibatalkan, atau kedaluwarsa)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PembayaranResponse bayar(@AuthenticationPrincipal UserPrincipal principal,
                                    @PathVariable Long id,
                                    @RequestBody BayarRequest request) {
        return pembayaranService.prosesPembayaran(id, principal.getId(), request.metode(),
                request.nominalDiterima());
    }

    @PostMapping("/pesanan/{id}/batal")
    @Operation(summary = "Void pesanan (Kasir)",
            description = "Membatalkan pesanan berstatus MENUNGGU_BAYAR. Stok dan kuota promo dikembalikan.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pesanan dibatalkan"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Status pesanan bukan MENUNGGU_BAYAR",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PesananResponse batal(@PathVariable Long id) {
        return pesananService.batalKasir(id);
    }
}
