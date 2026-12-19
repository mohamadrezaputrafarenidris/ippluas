package com.umkm.kasir.controller;

import com.umkm.kasir.config.UserPrincipal;
import com.umkm.kasir.dto.request.ProdukRequest;
import com.umkm.kasir.dto.request.StokRequest;
import com.umkm.kasir.dto.response.ErrorResponse;
import com.umkm.kasir.dto.response.ProdukResponse;
import com.umkm.kasir.service.FotoProdukService;
import com.umkm.kasir.service.ProdukService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/produk")
@Tag(name = "Produk", description = "Daftar produk dan kelola produk (Pemilik)")
@SecurityRequirement(name = "bearerAuth")
public class ProdukController {

    private final ProdukService produkService;
    private final FotoProdukService fotoProdukService;

    public ProdukController(ProdukService produkService, FotoProdukService fotoProdukService) {
        this.produkService = produkService;
        this.fotoProdukService = fotoProdukService;
    }

    @GetMapping
    @Operation(summary = "Daftar produk",
            description = "Semua peran. Pelanggan dan kasir hanya melihat produk aktif; pemilik melihat semua produk. "
                    + "Parameter q opsional untuk mencari nama atau kode produk (tidak peka huruf besar/kecil).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Daftar produk"),
            @ApiResponse(responseCode = "401", description = "Tanpa token atau token tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public List<ProdukResponse> daftar(@AuthenticationPrincipal UserPrincipal principal,
                                       @RequestParam(required = false) String q) {
        return produkService.daftar(principal.getPeran(), q);
    }

    @PostMapping
    @Operation(summary = "Tambah produk (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Produk dibuat"),
            @ApiResponse(responseCode = "400", description = "Validasi gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Kode produk sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse buat(@Valid @RequestBody ProdukRequest request) {
        return produkService.buat(request);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Ubah produk (Pemilik)")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Produk diubah"),
            @ApiResponse(responseCode = "400", description = "Validasi gagal",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Produk tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "409", description = "Kode produk sudah dipakai",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse ubah(@PathVariable Long id, @Valid @RequestBody ProdukRequest request) {
        return produkService.ubah(id, request);
    }

    @PatchMapping("/{id}/stok")
    @Operation(summary = "Ubah stok produk (Pemilik)", description = "Mengatur stok baru, minimal 0.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Stok diubah"),
            @ApiResponse(responseCode = "400", description = "Stok tidak valid",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Produk tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse ubahStok(@PathVariable Long id, @Valid @RequestBody StokRequest request) {
        return produkService.ubahStok(id, request.stok());
    }

    @PostMapping("/{id}/foto")
    @Operation(summary = "Unggah foto produk (Pemilik)",
            description = "multipart/form-data dengan part \"file\". Hanya JPEG, PNG, atau WebP; maksimal 2 MB. "
                    + "Nama berkas di server dibuat acak. Bila produk sudah punya foto, berkas lama dihapus.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Foto produk diperbarui"),
            @ApiResponse(responseCode = "400", description = "Format foto tidak valid atau ukuran melebihi batas",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Produk tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse unggahFoto(@PathVariable Long id, @RequestPart("file") MultipartFile file) {
        return fotoProdukService.simpanFoto(id, file);
    }

    @DeleteMapping("/{id}/foto")
    @Operation(summary = "Hapus foto produk (Pemilik)",
            description = "Menghapus berkas foto dan mengosongkan fotoUrl produk.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Foto produk dihapus"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Produk tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse hapusFoto(@PathVariable Long id) {
        return fotoProdukService.hapusFoto(id);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Nonaktifkan produk (Pemilik)",
            description = "Soft delete: produk tidak dihapus fisik, hanya diubah menjadi tidak aktif.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Produk dinonaktifkan"),
            @ApiResponse(responseCode = "403", description = "Peran tidak berhak",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @ApiResponse(responseCode = "404", description = "Produk tidak ditemukan",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    public ProdukResponse nonaktifkan(@PathVariable Long id) {
        return produkService.nonaktifkan(id);
    }
}
