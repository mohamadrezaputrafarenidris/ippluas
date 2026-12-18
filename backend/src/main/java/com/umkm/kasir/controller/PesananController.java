package com.umkm.kasir.controller;

import com.umkm.kasir.config.UserPrincipal;
import com.umkm.kasir.dto.request.BuatPesananRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.PesananResponse;
import com.umkm.kasir.dto.response.PratinjauResponse;
import com.umkm.kasir.dto.response.StrukResponse;
import com.umkm.kasir.service.PembayaranService;
import com.umkm.kasir.service.PesananService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pesanan")
@Tag(name = "Pesanan", description = "Pemesanan oleh pelanggan")
@SecurityRequirement(name = "bearerAuth")
public class PesananController {

    private final PesananService pesananService;
    private final PembayaranService pembayaranService;

    public PesananController(PesananService pesananService, PembayaranService pembayaranService) {
        this.pesananService = pesananService;
        this.pembayaranService = pembayaranService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Buat pesanan (Pelanggan)",
            description = "Validasi keranjang, hitung total, validasi promo, simpan pesanan, potong stok, "
                    + "dan tambah kuota promo dalam satu transaksi atomik.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Pesanan dibuat dengan status MENUNGGU_BAYAR"),
            @ApiResponse(responseCode = "400", description = "Validasi keranjang atau promo gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "401", description = "Tanpa token atau token tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PesananResponse buatPesanan(@AuthenticationPrincipal UserPrincipal principal,
                                       @RequestBody BuatPesananRequest request) {
        return pesananService.buatPesanan(principal.getId(), request);
    }

    @PostMapping("/pratinjau")
    @Operation(summary = "Pratinjau perhitungan pesanan (Pelanggan)",
            description = "Body sama dengan buat pesanan. Menjalankan validasi keranjang, hitungTotal, dan "
                    + "validasiPromo yang sama TANPA menyimpan pesanan, memotong stok, atau menambah kuota promo.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Rincian perhitungan"),
            @ApiResponse(responseCode = "400", description = "Validasi keranjang atau promo gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PratinjauResponse pratinjau(@AuthenticationPrincipal UserPrincipal principal,
                                       @RequestBody BuatPesananRequest request) {
        return pesananService.pratinjau(principal.getId(), request);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Detail pesanan berdasarkan id (Pelanggan pemilik pesanan, Kasir)",
            description = "Memuat item, status, waktu, dan data pembayaran bila ada.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Detail pesanan"),
            @ApiResponse(responseCode = "403", description = "Bukan pesanan milik Anda atau peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PesananResponse detail(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return pesananService.cariById(principal.getId(), principal.getPeran(), id);
    }

    @GetMapping("/saya")
    @Operation(summary = "Daftar pesanan saya (Pelanggan)", description = "Diurutkan dari pesanan terbaru.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daftar pesanan milik pelanggan"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<PesananResponse> daftarSaya(@AuthenticationPrincipal UserPrincipal principal) {
        return pesananService.daftarSaya(principal.getId());
    }

    @PostMapping("/{id}/batal")
    @Operation(summary = "Batalkan pesanan saya (Pelanggan)",
            description = "Hanya untuk pesanan milik sendiri berstatus MENUNGGU_BAYAR. "
                    + "Stok dan kuota promo dikembalikan.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pesanan dibatalkan"),
            @ApiResponse(responseCode = "403", description = "Bukan pesanan milik Anda atau peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Status pesanan bukan MENUNGGU_BAYAR",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public PesananResponse batal(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return pesananService.batalPelanggan(principal.getId(), id);
    }

    @GetMapping("/{id}/struk")
    @Operation(summary = "Struk pesanan (Pelanggan pemilik pesanan, Kasir)",
            description = "Memuat kode pesanan, daftar item, subtotal, diskon, pajak, total, "
                    + "metode bayar, nominal, kembalian, dan waktu.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Struk pesanan"),
            @ApiResponse(responseCode = "403", description = "Bukan pesanan milik Anda atau peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Pesanan tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public StrukResponse struk(@AuthenticationPrincipal UserPrincipal principal, @PathVariable Long id) {
        return pembayaranService.ambilStruk(principal.getId(), principal.getPeran(), id);
    }
}
