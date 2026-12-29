# Aksara Bhumi — Website

Situs statis multi-halaman untuk Aksara Bhumi. Dibangun ulang dari versi lama: tanpa efek kaca (glassmorphism), tanpa gradien berlebihan, memakai sistem warna hangat ala situs Program Kerja MyFundAction.

## Pratinjau cepat

Buka file `index.html` tidak akan menampilkan gaya dengan benar karena semua jalur memakai awalan `/`. Jalankan server lokal dari folder ini:

```bash
# kalau punya Node
npx serve .

# kalau punya Python
python -m http.server 8080
```

Di komputer Windows ini keduanya belum terpasang, jadi pakai server bawaan PowerShell — jalankan di jendela PowerShell dari dalam folder situs:

```powershell
$p = 8080; $root = (Get-Location).Path
$http = [System.Net.HttpListener]::new()
$http.Prefixes.Add("http://localhost:$p/"); $http.Start()
$mime = @{ ".html"="text/html"; ".css"="text/css"; ".js"="text/javascript"; ".png"="image/png";
           ".jpg"="image/jpeg"; ".svg"="image/svg+xml"; ".xml"="application/xml"; ".txt"="text/plain" }
while ($http.IsListening) {
  $c = $http.GetContext()
  $rel = $c.Request.Url.AbsolutePath.TrimStart("/"); if ($rel -eq "") { $rel = "index.html" }
  $path = Join-Path $root ($rel -replace "/", "\")
  if (Test-Path $path -PathType Container) { $path = Join-Path $path "index.html" }
  if (Test-Path $path -PathType Leaf) {
    $t = $mime[[System.IO.Path]::GetExtension($path).ToLower()]
    $c.Response.ContentType = $(if ($t) { $t } else { "application/octet-stream" })
    $b = [System.IO.File]::ReadAllBytes($path)
    $c.Response.OutputStream.Write($b, 0, $b.Length)
  } else {
    $c.Response.StatusCode = 404
    $nf = Join-Path $root "404.html"
    if (Test-Path $nf) { $b = [System.IO.File]::ReadAllBytes($nf); $c.Response.OutputStream.Write($b, 0, $b.Length) }
  }
  $c.Response.Close()
}
```

Lalu buka `http://localhost:8080`. Hentikan dengan `Ctrl+C` di jendela PowerShell itu.

## Struktur URL

Setiap halaman disimpan sebagai folder berisi `index.html`, jadi URL-nya bersih tanpa `.html` di ujung — bahkan sebelum dikonfigurasi:

| URL | Berkas |
| --- | --- |
| `/` | `index.html` |
| `/tentang` | `tentang/index.html` |
| `/program` | `program/index.html` |
| `/program/aksara-lestari` | `program/aksara-lestari/index.html` |
| `/program/aksara-alam` | `program/aksara-alam/index.html` |
| `/program/ruang-aksara` | `program/ruang-aksara/index.html` |
| `/program/pelita-aksara` | `program/pelita-aksara/index.html` |
| `/dampak` | `dampak/index.html` |
| `/publikasi` | `publikasi/index.html` |
| `/esg` | `esg/index.html` |
| `/esg/karbon` | `esg/karbon/index.html` |
| `/berita` | `berita/index.html` |
| `/kontak` | `kontak/index.html` |

`/esg` dan `/esg/karbon` sengaja tidak dipasang di menu utama — keduanya dipanggil dari footer dan dari blok "Untuk Perusahaan & Lembaga" di beranda.

`vercel.json` menambahkan `cleanUrls: true` dan `trailingSlash: false` supaya `/tentang.html` dan `/tentang/` otomatis diarahkan ke `/tentang`.

## Mengedit isi

Ada dua cara, pilih yang paling nyaman.

**Cara 1 — edit langsung.** Buka berkas HTML-nya dan ubah teksnya. Header dan footer ditulis ulang di setiap halaman, jadi kalau mengubah menu navigasi, perbarui di 14 berkas.

**Cara 2 — pakai template.** Berkas `header.html`, `footer.html`, dan isi per halaman disimpan di folder `_tpl` di luar folder ini. Ubah `_tpl/header.html`, lalu jalankan:

```bash
bash _tpl/build.sh
```

Perintah itu menimpa semua halaman hasil rakitan. `index.html` (beranda) adalah satu-satunya halaman yang tidak dirakit dari template — kalau mengubah header/footer, sesuaikan juga di sana.

**Warna dan gaya.** Semua token desain ada di bagian `:root` pada `assets/aksara.css`:

```css
--orange: #FF7020;  /* warna logo */
--blue:   #00A0E0;  /* warna logo */
--dark:   #12303F;  /* section gelap */
--cream:  #FFF8F2;  /* latar hangat */
```

Font: Poppins dari Google Fonts. Tidak ada framework, tidak ada build step.

## Foto

Semua foto di `assets/img/` adalah dokumentasi kegiatan Aksara Bhumi sendiri — diambil dari Google Drive dan arsip WhatsApp, lalu dipotong ulang sesuai rasio penempatannya. Tidak ada stok luar, tidak ada permintaan ke server lain saat halaman dibuka. Total 16 berkas, sekitar 2,9 MB.

| File | Ukuran | Dipakai di | Isi |
| --- | --- | --- | --- |
| `hero-1.jpg` | 1800×772 | Slideshow beranda | Puluhan relawan tersebar di lahan tanam pesisir, langit cerah |
| `hero-2.jpg` | 1800×772 | Slideshow beranda | Relawan berjongkok menanam bibit di lumpur pesisir |
| `hero-3.jpg` | 1800×772 | Slideshow beranda | Kelompok relawan dan warga tersenyum membawa karung beras |
| `hero-4.jpg` | 1800×772 | Slideshow beranda | Penyerahan karung beras ke ibu-ibu warga di samping pikap |
| `card-lestari.jpg` | 1280×720 | Kartu & hero Aksara Lestari | Barisan relawan berseragam biru menanam di lahan basah |
| `card-alam.jpg` | 1280×720 | Kartu & hero Aksara Alam | Relawan, warga, dan anak-anak bertepuk tangan di luar ruangan |
| `card-ruang.jpg` | 1280×720 | Kartu & hero Ruang Aksara | Tumpukan karung bantuan pangan putih berlabel |
| `card-pelita.jpg` | 1280×720 | Kartu & hero Pelita Aksara | Penyerahan karung bantuan ke ibu-ibu warga di samping pikap |
| `gal-kelompok.jpg` | 1000×750 | Galeri dampak, berita, publikasi | Relawan berbaris di blok tanam sambil memegang bibit |
| `gal-tanam.jpg` | 1000×750 | Galeri dampak, berita, alam, lestari | Penanaman di lahan tanah merah, satu orang memasang ajir |
| `gal-bibit.jpg` | 1000×750 | Galeri dampak, alam | Tiga relawan berjongkok memegang bibit berakar |
| `gal-berfoto.jpg` | 1000×750 | Galeri dampak, berita | Foto bersama di depan spanduk "Dari Kita Untuk Semesta" |
| `gal-anak.jpg` | 1000×750 | Galeri alam | Warga dan relawan duduk di teras kayu saung |
| `gal-briefing.jpg` | 1000×750 | Galeri alam | Pembicara memegang mikrofon di depan peserta duduk |
| `gal-penyerahan.jpg` | 1000×750 | Publikasi | Penyerahan bibit simbolis di atas panggung |
| `pub-mangrove.jpg` | 1280×720 | Publikasi (gambar utama) | Dua relawan muda tersenyum ke kamera di lahan tanam |

Cara mengganti: timpa berkas bernama sama. Rasio tiap berkas sudah disesuaikan dengan tempatnya dipakai, jadi jaga rasio itu supaya tidak terpotong — `hero-*` 21:9, `card-*` dan `pub-*` 16:9, `gal-*` 4:3. Format JPEG kualitas ~80 (150–300 KB per file), sisi terpanjang minimal 1000 px. Kalau nama file dijaga sama, tidak ada HTML yang perlu disunting. Kalau mau memakai nama lain, ganti rujukan `/assets/img/...` di halaman terkait, lalu jalankan `bash _tpl/build.sh`.

Slideshow beranda membaca keempat `hero-*.jpg` dari `index.html`. Kalau mau menambah slide, salin satu blok `<figure class="hero-slide">` dan tambahkan satu `<button class="hero-dot">` di blok `.hero-dots` — jumlah slide dan titik harus sama, tombol dan logikanya sudah otomatis.

Foto berlatar putih transparan (`logo-mark.png`, `logo-aksara.png`, `favicon.png`) adalah aset final, jangan diganti kecuali logonya berubah.

## Mendorong ke GitHub

Repository di folder ini sudah `git init` (branch `main`) dan semua file sudah `git add`. Yang tersisa tinggal commit dan push.

Satu hal yang belum ada di komputer ini: identitas git. Isi sekali saja:

```bash
git config --global user.name  "Nama Anda"
git config --global user.email "email@anda.com"
```

Lanjut:

```bash
git commit -m "Rombak ulang website Aksara Bhumi ke gaya bersih"
git remote add origin https://github.com/USERNAME/aksara-bhumi-web.git
git push -u origin main
```

Buat repository kosong bernama `aksara-bhumi-web` (atau nama lain) di github.com lebih dulu, jangan centang README/license, lalu ganti `USERNAME` dengan nama akun Anda.

Kalau lebih suka memulai dari nol, hapus folder `.git` di akar proyek dan jalankan ulang langkah di atas dari `git init`.

## Menerbitkan ke Vercel

**Opsi A — lewat dashboard (paling mudah).**

1. Buka <https://vercel.com/new> dan masuk dengan akun GitHub.
2. Pilih repository `aksara-bhumi-web`, klik **Import**.
3. Biarkan *Framework Preset* pada **Other** dan *Root Directory* tetap di posisi awal.
4. Klik **Deploy**. Selesai — dapat alamat `https://nama-project.vercel.app`.

**Opsi B — lewat terminal.**

```bash
npm i -g vercel
vercel        # login + deploy percobaan
vercel --prod # rilis resmi
```

Kalau seluruh isi repository adalah situs ini (benar, karena folder `assets` dan halaman ada di akar repository), tidak perlu mengatur *Root Directory* apa pun.

## Menyalakan domain aksarabhumi.org

1. Di dashboard Vercel: **Settings → Domains → Add**.
2. Masukkan `aksarabhumi.org` dan `www.aksarabhumi.org`.
3. Vercel menampilkan record DNS (biasanya `A` ke `76.76.21.21` dan `CNAME` untuk `www`).
4. Tempel record itu di panel domain tempat Anda membeli aksarabhumi.org.
5. Tunggu propagasi, lalu sertifikat HTTPS terbit otomatis.

## Periksa sebelum diterbitkan

- [ ] Ganti daftar mitra di `/tentang` — sekarang masih contoh (Unilever, Telkom, dan sejenisnya) dan perlu izin pencantuman.
- [ ] Tambahkan nomor rekening resmi atas nama yayasan, SK Kemenkumham, dan NPWP di `/kontak`.
- [ ] Ganti foto yang masih memperlihatkan nama lama yayasan (tiga kata) pada rompi atau kaos relawan — di situs, nama sudah disederhanakan menjadi "Aksara Bhumi".
- [ ] Tambahkan foto kelas literasi / sekolah alam yang sebenarnya untuk galeri `/program/aksara-alam`; yang sekarang dipakai dokumentasi penanaman dan pengarahan.
- [ ] Lengkapi `/publikasi` kalau sudah ada liputan atau siaran pers baru.
- [ ] Pastikan klaim "ISO 14064 & VCS" dan "dashboard real-time" di `/esg` sesuai kondisi sebenarnya; kalau belum, ubah kalimatnya.
- [ ] Ganti domain pada `sitemap.xml` dan `robots.txt` bila alamat final bukan `aksarabhumi.org`.
- [ ] Coba kalkulator di `/esg/karbon` dan cocokkan faktor emisinya dengan aturan yang berlaku tahun ini.

## Catatan

Angka dampak (1.500+ pohon, Rp2 M+, 1.500+ penerima manfaat, 2.300 tCO₂) diambil dari situs lama. Perbarui kalau rekap terbaru sudah tersedia.
