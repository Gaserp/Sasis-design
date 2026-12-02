# Sasis Design

Editor desain 2D/3D untuk **Flow**, **Gudang**, **Rumah**, dan **Logo & Brand Studio**. Satu halaman web statis (HTML + JavaScript murni, tanpa framework) dengan penyimpanan cloud opsional di Supabase.

- Produksi: https://sasis-design.vercel.app
- Repo ini berisi sumber lengkap, skema database, dan cadangan terjadwal.

## Isi repo

| Jalur | Isi |
|---|---|
| `app/base.html` | Aplikasi utama dalam satu berkas (HTML + CSS + JS, versi terbaca) |
| `logo/src/` | Sumber mesin Logo & Brand Studio (`e*.js` mesin, `s*.js` antarmuka, `pre.js` pra-skrip) |
| `logo/dist/lg.min.js` | Hasil minify yang dipakai produksi (sha256 `784103585b91…`) |
| `tools/bundle.js`, `tools/mk_readable.js` | Skrip build (Node 18+, tanpa dependensi) |
| `tools/site.js`, `tools/serve.js` | Perakit situs dari sumber dan server pratinjau (`npm run dev`) |
| `.devcontainer/` | Konfigurasi GitHub Codespaces: menyalakan pratinjau dev otomatis |
| `docs/PRATINJAU.md` | Cara membuka dan memakai pratinjau dev di GitHub |
| `tests/dev-smoke.js` | Uji asap server dan perakit situs (`npm test`) |
| `tools/arsip-sandbox/`, `tests/sandbox/` | Skrip rilis dan uji browser dari ruang kerja pengembangan. Rujukan saja: jalur `/tmp/v11` masih tertanam dan butuh terser, acorn, three, opentype.js |
| `deploy/` | `vercel.json` dan `build2*.js` yang dipakai deploy produksi saat ini |
| `db/schema.sql` | Skema database Supabase lengkap (6 tabel, 25 fungsi, izin) |
| `db/export_proyek.sql` | Kueri ekspor JSON untuk cadangan |
| `docs/CADANGAN.md` | Cadangan terjadwal, penyiapan, dan cara memulihkan |
| `.github/workflows/backup.yml` | Workflow cadangan (Selasa dan Jumat dini hari WIB) |
| `arsip/` | Prototipe lama `flo-design` (index.html, 2026-10-20) |

## Build lokal

```
npm run build      # -> dist/index.html + dist/lg.js (tanpa minify)
```

Buka `dist/index.html` lewat server statis apa pun (mis. `npx serve dist`); mode 3D butuh WebGL. Hasil build identik byte-per-byte dengan berkas versi terbaca yang dibuat saat rilis v11 (produksi memakai HTML yang di-minify).

## Cabang dan pratinjau dev

- `main`: versi yang sudah disetujui dan dirilis ke produksi.
- `dev`: pekerjaan yang sedang dikembangkan. Dilihat dulu lewat pratinjau GitHub Codespaces (privat, gratis dalam kuota akun), baru digabung ke `main` dan dirilis setelah disetujui.

Cara membuka pratinjau: [docs/PRATINJAU.md](docs/PRATINJAU.md). Secara lokal: `npm run dev` lalu buka http://localhost:8080.

## Arsitektur singkat

- **Frontend**: JavaScript murni. Kanvas 2D untuk semua mode, renderer WebGL 3D buatan sendiri (tanpa three.js) untuk tampilan 3D. Mesin Logo memakai three.js 0.149 (mockup 3D realistis), opentype.js 1.3.4, dan font @fontsource dari jsDelivr (cadangan unpkg).
- **Hosting**: Vercel, statis tanpa fungsi server. `/` selalu divalidasi ulang; `/lg.js` di-cache 1 tahun dan berversi lewat `?v=<sha256>`.
- **Backend**: hanya Supabase (proyek `sasis-design`): Postgres dengan 25 fungsi RPC `SECURITY DEFINER`; tanpa Edge Function dan tanpa Storage.
- **Akses**: kode tim (disimpan sebagai hash bcrypt) menghasilkan token sesi acak (hanya hash-nya yang disimpan) di localStorage perangkat. Tautan bagi = token per proyek (mati, lihat, atau lihat + komentar). Penyimpanan memakai nomor revisi (`rev`) untuk mendeteksi bentrok.
- **localStorage**: `af4-autosave`, `af4-slots`, `af4-theme`, `af6-custom`, `af8-p:*` (proyek), `af8-vi:*` (riwayat versi), `af8-mode`, `sd1-*` (token, nama, tim, tautan, tamu).

## Database (Supabase)

`db/schema.sql` direkonstruksi dari katalog database produksi pada 2026-11-24 (berkas migrasi aslinya tidak tersimpan). Dijalankan pada Postgres kosong, hasilnya identik dengan produksi: struktur, izin, dan isi 25 fungsi. Detail dan cara memulihkan ada di [docs/CADANGAN.md](docs/CADANGAN.md).

Rahasia (password database, service role key) **tidak ada** di repo. Kunci `sb_publishable_…` yang ada di aplikasi memang publik.

## Deploy dan rollback

Produksi saat ini dideploy lewat API Vercel (proyek `autoflow-studio`, tanpa tautan Git). Di Vercel, `build.js` dan `build2.js` merakit `dist/` dari paket kecil berkas. `build.js` beserta rantai `old/` + `delta*` hanya ada di Vercel, bukan di repo ini; sumber yang sebenarnya adalah `app/` dan `logo/`. Belum ada deploy otomatis dari repo ini.

Rollback: Vercel, proyek, Deployments, pilih rilis, **Promote to Production**.

| Rilis | Deployment ID |
|---|---|
| v11 Logo & Brand Studio (produksi) | `dpl_uyY6BsF1pGzSfoaKeyKfKi19TBz4` |
| v10 cloud, bagikan, komentar | `dpl_8kUYABTVFKsPEGorMPTxTbf7PpAL` |
| v9.1 | `dpl_DpLyfi6Ti9onz2bHmxbTyKccvs2Y` |
| v9 | `dpl_J4w8FscA1vBn3W677s4zXEHu9Uor` |
| v8 | `dpl_DjvdQ3GFR8RkdUaADKuRRexb28bE` |

## Catatan

- `index.html` prototipe `flo-design` dipindah ke `arsip/`; isinya tetap ada di riwayat git (commit `f50799a`).
- Repo ini harus tetap **Private**: workflow cadangan menolak berjalan di repo publik.
