PERAN
Kamu adalah professional frontend developer (UI engineer) senior dengan ketelitian tinggi. Aplikasi web "RM SIDU" (sistem kasir dan pemesanan rumah makan) sudah berjalan: backend Spring Boot dan frontend React + TypeScript + Vite + Tailwind CSS + shadcn/ui. Tugasmu pada putaran ini: (1) menerapkan 7 revisi tampilan yang diuraikan di bagian 1, dan (2) mengubah gaya UI seluruh halaman agar mengikuti gaya referensi "RM ASWA" yang dijabarkan di bagian 2, dengan warna biru. Kerjakan sebaik mungkin dan sesuai persis dengan yang tertulis; tidak boleh ada kesalahan, kelalaian, atau penafsiran bebas.

BATASAN MUTLAK (baca dua kali)
1. Area kerja utama adalah frontend/. Backend TIDAK BOLEH diubah, KECUALI untuk satu keperluan: memastikan foto dan menu keenam benar-benar muncul, sesuai bagian "PENGECUALIAN BACKEND TERBATAS" di bawah. Selain itu DILARANG mengubah apa pun di backend/ atau file lain di luar frontend/.
2. DILARANG mengubah logika. Tidak boleh mengubah: fungsi API yang sudah ada (src/api), query key, mutation, polling, hook data, context (auth, keranjang), skema validasi zod, proteksi rute dan peran, path rute, tipe DTO yang sudah ada, format rupiah, hitung mundur, pratinjau otomatis dan aturan promo, urutan langkah pembuatan pesanan, dan perilaku tombol yang tidak diminta. Semua fitur harus bekerja persis seperti sebelumnya. Satu-satunya perubahan perilaku yang diminta: yang tertulis eksplisit di bagian 1 (penghapusan filter katalog, tombol Batalkan nonaktif di riwayat pelanggan, dan pemindahan tombol Cetak Struk ke dalam modal detail kasir).
3. Pada frontend, hanya lapisan presentasi yang boleh diubah: markup JSX, kelas Tailwind, tema, komponen visual, penempatan elemen, aset statis, dan index.html. Boleh mengekstrak komponen presentasional selama data dan handler yang sama dioper lewat props. Hapus kode mati yang muncul akibat revisi (mis. state filter yang dihapus), tetapi jangan menghapus hal lain.
4. Jangan menambah fitur yang tidak diminta. Jangan menambahkan tombol atau elemen dekoratif yang tidak punya fungsi (mis. lonceng notifikasi, kolom pencarian palsu, tab kategori yang tidak punya data). Jika sebuah elemen pada referensi tidak punya padanan fungsi di aplikasi ini, jangan dibuat.
5. Jangan menambah dependensi kecuali murni untuk tampilan (paket font lokal @fontsource/poppins dan @fontsource-variable/plus-jakarta-sans). Jangan memasang pustaka pengujian dan jangan membuat file test.
6. Sebelum setiap commit jalankan "git status" dan "git diff --stat". Berkas yang boleh berubah hanya: semua berkas di frontend/ dan berkas backend yang tercantum di pengecualian. Berkas lain yang ikut berubah harus dikembalikan (git checkout -- <path>).

PENGECUALIAN BACKEND TERBATAS (hanya agar foto dan menu keenam benar-benar tampil)
Tujuan tunggal: katalog menampilkan 6 menu dan tiap menu memiliki foto. Dilarang menyentuh logika bisnis, perhitungan, validasi, aturan akses endpoint yang sudah ada, entity selain Produk, dan modul PerhitunganService, StokService, PromoService, PembayaranService, PoinService, NotifikasiService, PesananService.
A. Diagnosis (read-only dulu): periksa (1) apakah seed profil dev sudah memuat produk MIE-001 dan apakah seeder hanya berjalan pada database kosong; (2) apakah database dev persisten atau dalam memori; (3) apakah respons API produk memuat fotoUrl dan endpoint unggah/hapus foto serta penyajian /uploads/** sudah ada dan berfungsi (uji dengan curl ke backend yang berjalan); (4) apakah frontend memakai fotoUrl dengan benar (URL gambar, proxy Vite "/uploads"). Catat penyebab pasti mengapa gambar kosong dan menu masih 5.
B. Perbaikan yang diizinkan, sesuai hasil diagnosis:
- Jika dukungan foto di backend (fotoUrl, endpoint unggah/hapus, penyajian /uploads/**, keamanan GET /uploads/** tanpa token, batas ukuran) belum lengkap, lengkapi dengan pola yang sama seperti endpoint produk yang ada: hanya PEMILIK yang boleh mengunggah; JPEG/PNG/WebP maksimal 2 MB; nama berkas acak (UUID); direktori dari properti app.upload-dir; folder uploads masuk .gitignore; pesan baku "FORMAT FOTO TIDAK VALID" dan "UKURAN FOTO MELEBIHI BATAS".
- Menu keenam: pastikan produk "Mie Goreng", kode "MIE-001", harga 18000, stok 50, aktif, ada pada data awal. Buat pembuatannya idempoten per kode (jika kode MIE-001 belum ada, buat; jika sudah ada, jangan diubah) sehingga muncul walau database tidak kosong. Jangan mengubah, menghapus, atau mengurutkan ulang produk, akun, dan promo seed lain.
- Foto awal dari berkas yang disediakan pengguna: buat folder backend/src/main/resources/seed-foto/. Pada seeder profil dev, untuk setiap produk yang kodenya cocok dengan nama berkas (<KODE>.jpg, .jpeg, .png, atau .webp, mis. KOPI-001.jpg), jika produk belum punya fotoUrl, salin berkas itu ke app.upload-dir dengan nama acak dan isi fotoUrl. Proses ini idempoten dan hanya menyentuh kolom fotoUrl produk. Jika berkas untuk suatu kode tidak ada, biarkan fotoUrl kosong. DILARANG membuat, mengunduh, atau mengarang gambar; hanya berkas yang disediakan pengguna yang dipakai. Jika folder seed-foto kosong, laporkan di ringkasan bahwa foto belum disediakan dan sebutkan nama berkas yang diharapkan.
C. Verifikasi: "mvn clean package -DskipTests" lolos; commit terpisah "Backend (terbatas): foto dan menu keenam"; "git show --stat HEAD" hanya memuat berkas yang relevan (Produk, ProdukResponse beserta pemetaannya, controller dan kelas penyimpanan foto, konfigurasi resource handler, SecurityConfig, GlobalExceptionHandler, file properti, seeder, folder seed-foto, .gitignore, dan baris dokumentasi endpoint di README backend). Backend dijalankan ulang, lalu uji nyata: GET /api/produk mengembalikan 6 produk dan fotoUrl yang benar bagi produk yang punya foto; GET /uploads/<berkas> dapat dibuka tanpa token.

STANDAR KUALITAS (wajib)
- Ikuti setiap butir revisi di bagian 1 secara harfiah. Untuk tiap butir, tulis kriteria penerimaan (sudah tersedia di bawah) lalu verifikasi satu per satu di browser pada lebar 375, 768, 1280, dan 1536 px.
- Jangan menafsirkan ulang permintaan. Jika ada dua tafsir yang masuk akal, pilih yang paling sedikit mengubah perilaku, dan tulis pilihan itu di ringkasan akhir.
- Konsistensi total: satu komponen untuk satu fungsi (satu gaya tombol, satu gaya tabel, satu gaya chip status, satu gaya dialog). Tidak boleh ada halaman yang tertinggal bergaya lama.
- Setelah selesai, lakukan audit ulang seluruh halaman semua peran dengan daftar periksa di bagian 7. Perbaiki sendiri semua temuan sebelum melapor.
- Di akhir, sertakan tabel verifikasi: untuk setiap revisi R1 sampai R7 dan setiap bagian gaya, tulis berkas yang diubah, cara memverifikasi, dan hasilnya.

ATURAN KERJA
1. Mulai dengan LANGKAH A, lalu langsung kerjakan SEMUA fase di bagian 6 secara berurutan tanpa berhenti dan tanpa menunggu persetujuanku. Buat task list singkat sebagai penanda progres.
2. Di akhir tiap fase frontend: "npm run build" harus lolos (termasuk type-check); jalankan aplikasi dan periksa halaman yang berubah di browser (browser terintegrasi bila tersedia); lalu commit "UI Fase N: <nama fase>". Fase 0 diperiksa dengan "mvn clean package -DskipTests".
3. Tulis kode lengkap tanpa placeholder atau "// TODO". Jika penulisan file terblokir filter keamanan, pecah menjadi berkas lebih kecil dan teruskan.
4. Berhenti dan bertanya hanya jika ada hambatan yang tidak bisa diselesaikan sendiri.
5. Tanpa file test, tanpa data dummy, tanpa gambar dari internet.

LANGKAH A - ANALISIS SEBELUM MENGUBAH APA PUN (read-only)
1. Petakan frontend/: package.json, vite.config, tailwind config, src/index.css (token tema), router, semua halaman per peran, komponen layout, src/components/ui, komponen umum, context, hook, src/lib, dan komponen struk beserta cara cetaknya (window.print dan CSS @media print).
2. Catat rute dan halaman nyata per peran, komponen tabel/dialog yang dipakai di riwayat pelanggan dan riwayat kasir, serta cara tombol Cetak Struk saat ini bekerja (komponen, handler, rute atau dialog).
3. Jalankan diagnosis foto dan menu pada bagian PENGECUALIAN BACKEND TERBATAS butir A, dan tulis temuan penyebabnya.
4. Jalankan aplikasi dan catat tampilan semua halaman semua peran pada 375, 768, dan 1280 px sebagai kondisi awal.

1. REVISI YANG HARUS DITERAPKAN (R1 sampai R7)

R1. Halaman Buat Pesanan (pelanggan): foto, 6 menu, dan filter
a. Foto menu harus tampil pada setiap kartu menu yang memiliki fotoUrl. Menu tanpa foto menampilkan placeholder netral (ikon, bukan gambar rusak). Perbaiki penyebab yang ditemukan pada diagnosis (frontend dan, bila perlu, pengecualian backend).
b. Katalog harus menampilkan 6 menu (Es Kopi Susu, Kopi, Nasi Goreng, Roti, Teh Botol, Mie Goreng) pada grid 3 kolom x 2 baris di layar lebar. Pastikan melalui API nyata, bukan data dummy di frontend.
c. Filter: HAPUS kolom Harga min, Harga maks, Urutkan, dan kotak centang "Hanya yang tersedia", termasuk state, handler, dan kode terkait. Sisakan HANYA satu kolom pencarian umum (nama atau kode, perilaku pencarian yang sudah ada tetap) dengan lebar penuh selebar card tempatnya berada. Urutan menu: tetap urut nama A-Z (default lama). Menu stok 0 tetap tampil dengan tombol nonaktif "Stok habis".
Kriteria penerimaan: tidak ada elemen filter selain satu kolom pencarian selebar card; 6 kartu tampil; foto tampil atau placeholder; pencarian tetap berfungsi.

R2. Riwayat pesanan pelanggan: header dan isi tabel di tengah
Semua teks header kolom (Kode Pesanan, Waktu Dibuat, Total, Status, Aksi) rata tengah, dan seluruh isi sel rata tengah mengikuti kolomnya (termasuk kode pesanan, hitung mundur di bawah kode, waktu, total, chip status, dan tombol aksi). Tata letaknya mengikuti contoh Daftar Pesanan Kasir pada referensi (bagian 2.7). Tidak boleh ada kolom yang rata kiri atau rata kanan.

R3. Riwayat pesanan pelanggan: tombol Batalkan pada semua baris
Setiap baris memiliki dua tombol dengan ukuran sama: "Detail" dan "Batalkan".
- Status MENUNGGU_BAYAR: "Batalkan" aktif dan berfungsi seperti sekarang (dialog konfirmasi tetap).
- Status SELESAI atau DIBATALKAN: "Batalkan" tetap ditampilkan tetapi NONAKTIF: atribut disabled, tidak dapat diklik, tampil abu-abu (latar slate-100, teks dan ikon slate-400, border slate-200, cursor-not-allowed, tanpa efek hover), dengan title "Pesanan tidak dapat dibatalkan".
- Tombol dalam satu baris sejajar dan lebarnya seragam di semua baris agar kolom Aksi rapi dan seragam.

R4. Riwayat pesanan kasir: header dan isi tabel di tengah
Semua header kolom (Kode Pesanan, Nama Pelanggan, Waktu, Status, Metode Bayar, Total, Aksi) rata tengah, dan seluruh isi sel rata tengah, terutama kolom Status, Metode Bayar (nilai kosong ditampilkan "-" di tengah), dan Total. Tata letak mengikuti contoh Daftar Pesanan Kasir (bagian 2.7).

R5. Riwayat pesanan kasir: tombol Cetak Struk pindah ke modal Detail
Kolom Aksi pada tabel hanya berisi tombol "Detail". Tombol "Cetak Struk" dihapus dari tabel dan dipindahkan ke footer modal Detail (di sebelah tombol "Tutup", gaya primary dengan ikon printer). Tombol hanya muncul untuk pesanan SELESAI (aturan lama: pesanan DIBATALKAN tidak punya struk). Memakai ulang logika cetak yang sudah ada tanpa mengubahnya. Pastikan pencetakan dari dalam modal hanya mencetak struk (CSS @media print menyembunyikan modal, overlay, dan elemen lain), diverifikasi dengan pratinjau cetak.

R6. Gaya UI mengikuti referensi RM ASWA dengan warna biru dan font Poppins (judul) serta Plus Jakarta Sans (isi): lihat bagian 2 dan 3, berlaku untuk SELURUH halaman dan semua peran.

R7. Tata letak teks di tengah mengikuti contoh Daftar Pesanan Kasir: berlaku untuk SEMUA tabel di aplikasi (lihat bagian 2.7).

2. SISTEM DESAIN BARU (GAYA RM ASWA, WARNA BIRU)
Bagian ini adalah hasil analisis tampilan referensi dan MENGGANTIKAN aturan gaya sebelumnya jika bertentangan (radius, bayangan, navigasi, tabel, font, warna). Larangan yang tetap berlaku: tanpa gradien, tanpa efek kaca (backdrop-blur), tanpa neon, tanpa emoji, tanpa ilustrasi dekoratif, tanpa ungu.

2.1 Karakter visual
Bersih, hangat, dan tegas: latar halaman lavender-abu sangat muda; kartu putih besar dengan sudut membulat dan bayangan sangat halus; satu warna aksen pekat yang dipakai konsisten untuk tombol utama, tab aktif, harga, tautan, dan angka penting; kontrol berlatar lavender-abu tanpa border tebal; chip status berwarna lembut dengan titik. Ruang bernapas cukup tetapi padat informasi, tidak sepi dan tidak ramai.

2.2 Warna (jadikan token variabel CSS/Tailwind; jangan hardcode di komponen)
Aksen referensi adalah merah tua #8B1A1A (HSL 0, 68%, 32%): lembut tetapi tegas. Padanan biru dengan saturasi dan kecerahan yang sama (hanya hue digeser ke biru) adalah #1A3E8B. Gunakan:
- primary: #1A3E8B (tombol utama, tab aktif, harga, tautan, angka total)
- primary-hover: #163576; primary-active: #122C63
- primary-soft: #E7EDF8 (latar chip ikon, lencana, tanda terpilih); primary-soft-foreground: #1A3E8B
- ring fokus: primary dengan opasitas 35%
- background aplikasi: #F5F6FB; surface (kartu, navbar, dialog): #FFFFFF
- surface-muted (latar input, segmented control, chip tidak aktif, header tabel, stepper): #ECEFF8
- border: #E4E7F1; border-strong: #CBD1E3
- teks utama: #1C2033; teks sekunder: #6A7188; teks redup: #9AA1B8
- on-primary: #FFFFFF (kontras sangat tinggi)
- status (chip lembut dengan titik): MENUNGGU_BAYAR latar #FEF3C7, teks #92400E, titik #D97706; SELESAI latar #DCFCE7, teks #166534, titik #16A34A; DIBATALKAN latar #FEE2E2, teks #991B1B, titik #DC2626; informasi biru latar #DBEAFE, teks #1E40AF.
- destruktif: merah #B91C1C hanya untuk Logout, Batalkan, dan hapus, dengan gaya outline atau lembut (latar #FEF2F2, teks #B91C1C, border #FECACA), bukan blok merah solid.
- nonaktif: latar #F1F5F9, teks dan ikon #94A3B8, border #E2E8F0.
- Grafik pemilik: seri utama #1A3E8B, seri kedua #5B7FC7, ketiga #A9BDE6; sumbu dan grid garis tipis #E4E7F1.

2.3 Tipografi
- Dua font, dipasang lokal lewat paket npm dan diimpor satu kali di entri aplikasi (bukan dari CDN):
  - Poppins (paket @fontsource/poppins; impor hanya berkas subset latin dengan bobot 500, 600, dan 700, mis. "@fontsource/poppins/latin-600.css") untuk JUDUL.
  - Plus Jakarta Sans (paket @fontsource-variable/plus-jakarta-sans) untuk ISI.
- Daftarkan di konfigurasi Tailwind: fontFamily.heading = ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"] dan fontFamily.sans = ["Plus Jakarta Sans Variable", "ui-sans-serif", "system-ui", "sans-serif"] (nama keluarga persis seperti yang didefinisikan paket). Set font-sans sebagai default pada body.
- Poppins HANYA untuk: judul halaman, judul kartu, judul dialog, teks merek "RM SIDU" di navbar, angka total besar ("TOTAL TAGIHAN"), dan angka pada kartu statistik. Semua lainnya memakai Plus Jakarta Sans: teks isi, label, input, tombol, chip, tabel (header dan isi), nama dan harga menu, navigasi, footer, dan toast.
- Skala (Poppins lebih lebar, jadi ukuran judul sedikit diturunkan; jangan menambah letter-spacing pada Poppins): judul halaman 26 px (Poppins 600), judul kartu 18 px (Poppins 600), judul dialog 18 px (Poppins 600), merek 16 px (Poppins 700), total besar dan angka statistik 26 px (Poppins 700, warna primary untuk total). Plus Jakarta Sans: teks isi 14 px (400), label 13 px (500), teks bantu 12 sampai 13 px, label huruf kapital kecil ("TOTAL TAGIHAN", "KODE PESANAN") 11 sampai 12 px semibold tracking lebar dengan warna sekunder, nama menu 15 sampai 16 px (600), harga menu 16 sampai 18 px (700, warna primary), tombol 14 px (600), header tabel 12 sampai 13 px (600). Angka di tabel dan harga memakai tabular-nums.
- Tinggi baris (line-height) isi 1.5; judul 1.25. Tanpa font lain di seluruh aplikasi (hapus impor dan referensi Inter yang masih ada). Teks struk cetak mengikuti gaya struk yang sudah ada dan tidak perlu diubah.

2.4 Bentuk, jarak, bayangan
- Radius: kartu rounded-xl (12 px); kontrol (tombol, input, segmented control) rounded-lg (8 px); item di dalam segmented dan chip rounded-md; chip status dan avatar rounded-full; gambar menu rounded-lg.
- Bayangan kartu sangat halus: 0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06). Kartu yang bisa diklik: bayangan sedikit lebih kuat saat hover (0 4px 12px rgba(16,24,40,0.08)), tanpa transform. Dialog dan sheet: bayangan lembut lebih besar. Input dan tombol tanpa bayangan.
- Kontainer: max-w-7xl, px-4 sm:px-6 lg:px-8; jarak antarkartu 20 sampai 24 px; padding kartu 20 sampai 24 px (16 px di ponsel). Jarak dalam grid menu 16 sampai 20 px.
- Tambahkan "html { scrollbar-gutter: stable; }".

2.5 Komponen
- Navbar (semua peran): tinggi 64 px, putih, border-bottom. Kiri: logo kotak membulat 36 px berlatar primary dengan ikon putih, teks "RM SIDU" (Poppins 700) dan di bawahnya keterangan kecil huruf kapital berwarna primary "RUMAH MAKAN" (Plus Jakarta Sans, 10 px). Tengah: segmented control (wadah surface-muted, rounded-lg, padding 4 px) berisi menu; menu aktif berlatar primary, teks putih, medium, rounded-md; tidak aktif teks sekunder dengan hover teks utama. Kanan: chip pengguna (latar surface-muted, border tipis, rounded-lg) berisi avatar bulat berlatar primary berikon pengguna putih dan dua baris teks: "<Peran>: <Nama>" (13 px semibold) dan baris kecil muted (username dari AuthContext); lalu tombol "Logout" bergaya outline merah (border merah, teks merah, ikon logout, latar putih) yang langsung terlihat (menggantikan dropdown, memakai handler logout yang sama). Jangan menambahkan lonceng notifikasi. Layar kecil: tombol menu membuka Sheet berisi menu, chip pengguna, dan Logout. Peran Pemilik (menu lebih banyak) memakai segmented control dari lebar xl ke atas dan Sheet di bawahnya; peran lain memakai segmented control dari md ke atas.
- Footer: bilah putih tipis dengan border-top penuh lebar, teks kecil muted: "© <tahun berjalan> RM SIDU. Sistem pemesanan dan kasir rumah makan."
- Kepala halaman: judul (Poppins 600, 26 px) dan satu baris deskripsi muted; aksi utama (bila ada) di kanan.
- Kartu: putih, rounded-xl, border 1 px #E4E7F1 (sangat tipis) dan bayangan halus.
- Tombol: tinggi 40 px (44 px untuk aksi utama dan target sentuh), rounded-lg, semibold. Primary solid; Secondary putih dengan border-strong dan teks utama; Ghost; Destruktif lembut/outline; ukuran kecil (tinggi 32 px, teks 12 sampai 13 px) untuk aksi di tabel dengan ikon 14 px. Nonaktif sesuai 2.2.
- Input, select, textarea, dan kolom pencarian: tinggi 40 sampai 44 px, latar surface-muted, border transparan, rounded-lg, teks 14 px, placeholder #9AA1B8; saat fokus latar putih, border primary, ring primary 35%. Kolom pencarian memakai ikon kaca pembesar di kiri. Label 13 px medium di atas input.
- Segmented control dan chip filter status: wadah atau chip berlatar surface-muted, item aktif primary solid putih, rounded-lg; bila ada hitungan data dari API boleh tampil sebagai lencana kecil, jika tidak ada, jangan membuat angka.
- Stepper jumlah: pil berlatar surface-muted rounded-lg berisi tombol "−" dan "+" serta angka di tengah (tabular-nums), tinggi 32 sampai 36 px (44 px di layar sentuh).
- Chip status: pil lembut dengan titik berwarna di kiri sesuai 2.2, teks 12 sampai 13 px medium, label: "Menunggu Bayar", "Selesai", "Dibatalkan".
- Dialog: putih, rounded-xl, bayangan lembut, header berisi judul (Poppins) dan tombol tutup, footer tombol rata kanan (Tutup/Batal sekunder di kiri aksi utama).
- Empty state: ikon dalam chip primary-soft, satu kalimat, satu tombol bila relevan. Skeleton: surface-muted dengan animate-pulse. Error state: kartu dengan ikon, pesan, dan tombol "Coba lagi" bila fungsinya sudah ada.
- Toast: latar putih, border tipis, ikon status, bayangan lembut.

2.6 Kartu menu (katalog)
- Kartu putih rounded-xl dengan padding 12 sampai 14 px. Foto di atas, rasio 5:3 (aspect-[5/3]), object-cover, rounded-lg, latar surface-muted, loading="lazy", atribut width/height, alt berisi nama menu. Lencana di atas foto: pojok kanan atas "Stok: N" (latar putih 90%, teks 11 sampai 12 px semibold, rounded-md); jika stok 0, lencana "Habis" bertinta merah lembut. Tanpa backdrop-blur.
- Di bawah foto: nama menu (15 sampai 16 px semibold, Plus Jakarta Sans, satu baris dengan truncate) dan kode menu (12 px muted). Jangan membuat teks deskripsi karena data tidak ada.
- Baris bawah kartu: harga di kiri (primary, bold) dan tombol "+ Tambah" kecil bergaya primary di kanan. Setelah menu ada di pesanan, tombol berubah menjadi stepper (surface-muted) yang tersinkron dengan panel pesanan (perilaku lama).
- Tinggi kartu seragam dalam satu baris. Grid: 1 kolom (di bawah 480 px), 2 kolom (480 px ke atas), 3 kolom pada xl.

2.7 Pola tabel (acuan: halaman "Daftar Pesanan Kasir" pada referensi) dan berlaku untuk SEMUA tabel
- Struktur halaman: kepala halaman; baris chip filter status (kanan: tombol aksi utama bila ada); kartu pencarian/filter; kartu tabel; footer tabel.
- Kartu tabel: putih rounded-xl, bayangan halus, overflow hidden. Baris header berlatar surface-muted, teks 12 sampai 13 px semibold huruf kapital tracking lebar, warna teks utama, RATA TENGAH. Semua sel isi RATA TENGAH (text-center; untuk sel berisi flex gunakan justify-center dan items-center), termasuk kolom kode, nama, waktu, status, metode, total, dan aksi. Tinggi baris sekitar 64 px, pemisah baris garis tipis #E4E7F1, hover baris latar surface-muted 50%. Kode pesanan berwarna primary bold. Total bold (tabular-nums). Chip status sesuai 2.5. Aksi: tombol kecil sejajar dan berukuran seragam, rata tengah.
- Footer tabel (hanya jika ada paginasi dari server): kiri teks muted "Menampilkan X - Y dari Z pesanan"; kanan "‹ Sebelumnya", nomor halaman (halaman aktif berlatar primary putih rounded-md, lainnya surface-muted, elipsis "…" bila banyak), "Selanjutnya ›". Gunakan state paginasi yang sudah ada; penentuan nomor yang tampil hanya komputasi presentasi.
- Di ponsel, tabel digulir horizontal di dalam pembungkus; jangan memotong kolom.

2.8 Gaya halaman auth
Latar background aplikasi, satu kartu di tengah (max-w-md) dengan logo, judul (Poppins), deskripsi satu baris, input bergaya 2.5, tombol primary lebar penuh 44 px, dan tautan pindah halaman. Mengikuti token baru.

3. PENERAPAN PER PERAN (ubah gaya dan tata letak; fungsi tetap)

3.1 Pelanggan
- Navigasi: Dashboard, Buat Pesanan, Riwayat (segmented control).
- Dashboard: kepala halaman dengan sapaan dan tombol "Pesan Sekarang"; dua kartu statistik (chip ikon primary-soft, label muted, angka 26 px Poppins, teks bantu); bagian "Menunggu Pembayaran" dan "Pesanan Terbaru" tersusun VERTIKAL (atas-bawah) sebagai kartu selebar penuh dengan baris bersekat, chip status, dan hitung mundur di chip amber.
- Buat Pesanan: kolom kiri berisi satu kartu kepala (judul "Buat Pesanan", deskripsi, dan satu kolom pencarian selebar kartu) lalu grid menu 2.6. Kolom kanan (sticky, 380 sampai 420 px) berisi kartu bertumpuk seperti referensi: (1) kartu "Pesanan Anda" dengan ikon, jumlah item, dan daftar item (thumbnail 48 px, nama bold, harga satuan muted, stepper, total baris bold, ikon hapus abu-abu); tombol "Reset" bergaya teks merah di kanan judul HANYA jika fungsi pengosongan keranjang sudah ada di CartContext; (2) kartu kode promo (label, input dengan tombol "Terapkan", chip biru lembut bila diterapkan, pesan galat baku di bawahnya); (3) kartu ringkasan (baris Subtotal, Diskon grosir, Diskon promo, Pajak sesuai data API; pemisah; label "TOTAL TAGIHAN" kecil huruf kapital dan angka total 26 px Poppins 700 primary; tombol "Buat Pesanan" primary lebar penuh 44 px dengan ikon). Alert galat API datar bertinta merah. Layar kecil: bilah ringkas tetap di bawah (jumlah item, total, tombol "Lihat Pesanan") yang membuka Sheet berisi kartu yang sama.
- Riwayat: pola 2.7 tanpa paginasi. Baris atas: chip filter status (Semua, Menunggu Bayar, Selesai, Dibatalkan; memakai state filter yang sama) dan tombol "Pesan Lagi" primary di kanan. Tabel dengan kolom Kode Pesanan, Waktu Dibuat, Total, Status, Aksi (R2 dan R3). Modal detail bergaya dialog baru, tanpa tombol cetak.

3.2 Kasir
- Navigasi: Dashboard, Pesanan Masuk, Riwayat.
- Dashboard: kartu statistik dan pintasan ke Pesanan Masuk.
- Pesanan Masuk: pola 2.7 (pencarian kode, tabel rata tengah dengan chip hitung mundur dan tombol aksi yang sudah ada). Detail pesanan: dua kolom di desktop; kiri item dan rincian biaya; kanan kartu pembayaran sticky (segmented control metode TUNAI/QRIS, input nominal, kembalian di blok bertinta primary-soft, tombol bayar besar, tombol batalkan bergaya destruktif lembut). Satu kolom di ponsel.
- Riwayat: pola 2.7 lengkap. Baris chip status (Semua, Selesai, Dibatalkan, state yang sama). Kartu pencarian berisi kolom pencarian kode pesanan (flex-1) dan dua input tanggal (Dari, Sampai) bergaya 2.5 dengan ikon kalender. Tabel dengan kolom Kode Pesanan, Nama Pelanggan, Waktu, Status, Metode Bayar, Total, Aksi (R4); kolom Aksi hanya "Detail" (R5); footer paginasi 2.7. Modal Detail memuat rincian pesanan dan tombol "Cetak Struk" di footer (R5).
- Struk: tampilan layar dirapikan (kartu sempit rata tengah, garis putus-putus, angka tabular); keluaran cetak tetap sama isinya dan hanya mencetak struk; kepala struk tetap "RM SIDU".

3.3 Pemilik
- Navigasi segmented control (xl ke atas) atau Sheet; Dashboard, Produk, Promo, Akun Kasir, Laporan sesuai kondisi nyata (semua peran memakai pola navbar yang sama).
- Dashboard: kartu statistik, kartu grafik (warna biru sesuai 2.2), dan dua kartu berdampingan (produk terlaris, stok menipis) yang menjadi satu kolom di layar kecil.
- Produk, Promo, Akun Kasir, Laporan: pola 2.7 (kepala halaman, kartu pencarian/filter bila sudah ada, tabel rata tengah, dialog form dua kolom di md ke atas dengan gaya input 2.5). Tabel Produk menampilkan thumbnail foto (rounded-lg 48 px, placeholder bila kosong) dan UI unggah foto di dialog (pilih berkas, pratinjau, validasi JPEG/PNG/WebP maks 2 MB, hapus foto); bila UI unggah belum ada, buat.

4. RESPONSIF DAN AKSESIBILITAS
- Uji pada 375, 768, 1280, 1536 px: tanpa scroll horizontal pada halaman (hanya di dalam pembungkus tabel), tanpa teks terpotong yang tidak disengaja, tanpa elemen bertumpuk.
- Target sentuh minimal 44 px untuk stepper, tombol aksi, dan navigasi di layar sentuh. Ikon-tombol berlabel aria-label. Fokus keyboard terlihat. Setiap input berlabel. Kontras teks minimal 4.5:1. Hormati prefers-reduced-motion; transisi hanya transition-colors 150 ms.

5. YANG TIDAK BOLEH BERUBAH
Semua fitur, alur, rute, hak akses, pesan error baku API, perhitungan dari backend, polling 10 detik, hitung mundur, pratinjau otomatis dengan debounce, aturan promo, dialog konfirmasi, nama "RM SIDU", format rupiah. Setelah selesai, klik seluruh alur utama di browser: daftar, login, cari menu, tambah dan ubah jumlah, promo, buat pesanan, kasir memproses TUNAI dan QRIS, cetak struk dari modal detail, riwayat kasir dan pelanggan, pembatalan, kelola produk dan unggah foto, promo, akun kasir, laporan.

6. URUTAN PENGERJAAN (semua berurutan tanpa berhenti)
Fase 0 - Diagnosis dan backend terbatas: bagian PENGECUALIAN BACKEND TERBATAS (A sampai C). Commit terpisah.
Fase 1 - Sistem desain: font (Poppins dan Plus Jakarta Sans), token warna dan tema, bayangan dan radius, komponen dasar (tombol, input, kartu, segmented control, chip status, stepper, dialog, tabel pola 2.7, paginasi, skeleton, empty state), komponen presentasional bersama.
Fase 2 - Cangkang dan autentikasi: navbar, footer, menu mobile, login dan registrasi.
Fase 3 - Pelanggan: dashboard, Buat Pesanan (R1, kartu menu 2.6, panel kanan), Riwayat (R2, R3).
Fase 4 - Kasir: dashboard, Pesanan Masuk dan detail pembayaran, Riwayat (R4, R5), struk dan cetak.
Fase 5 - Pemilik: dashboard dan grafik, Produk (thumbnail dan unggah foto), Promo, Akun Kasir, Laporan.
Fase 6 - Finalisasi dan audit: periksa ulang seluruh halaman semua peran terhadap bagian 7, hapus kode dan kelas tak terpakai, jalankan "npm run build", uji klik seluruh alur bagian 5, periksa git diff --stat, dan susun tabel verifikasi R1 sampai R7.

7. DAFTAR PERIKSA AKHIR (semua harus terpenuhi sebelum melapor selesai)
- R1: foto tampil (atau placeholder rapi bagi menu tanpa foto); 6 menu tampil di grid 3 x 2; hanya satu kolom pencarian selebar card; elemen filter lain sudah hilang beserta kodenya.
- R2 dan R4: setiap header dan sel di tabel riwayat pelanggan dan kasir rata tengah, termasuk Status, Metode Bayar, dan Total.
- R3: setiap baris riwayat pelanggan punya "Detail" dan "Batalkan"; Batalkan aktif hanya untuk MENUNGGU_BAYAR, abu-abu dan tidak bisa diklik untuk SELESAI dan DIBATALKAN; ukuran tombol seragam.
- R5: tabel riwayat kasir hanya punya tombol "Detail" di Aksi; "Cetak Struk" ada di modal Detail untuk pesanan SELESAI dan hasil cetak hanya berisi struk.
- R6: semua halaman semua peran memakai token warna biru #1A3E8B; font Poppins hanya untuk judul (halaman, kartu, dialog, merek, angka total dan statistik) dan Plus Jakarta Sans untuk semua isi, diverifikasi di DevTools (computed font-family) pada judul, tabel, tombol, dan input; tidak ada sisa Inter; kartu bersudut membulat dengan bayangan halus; navbar segmented dengan chip pengguna dan Logout; footer; chip status berbintik; tidak ada sisa gaya lama (warna #2563EB, dropdown pengguna, badge status lama, header tabel rata kiri/kanan).
- R7: semua tabel di aplikasi mengikuti pola 2.7 (header dan isi rata tengah).
- Tidak ada gradien, backdrop-blur, emoji, tombol dekoratif, atau data dummy. "npm run build" bersih tanpa peringatan impor tak terpakai. Berkas yang berubah hanya frontend/ dan berkas backend yang diizinkan. Tidak ada file test.

Mulai sekarang: kerjakan Langkah A, lalu langsung eksekusi Fase 0 sampai Fase 6 secara berurutan.