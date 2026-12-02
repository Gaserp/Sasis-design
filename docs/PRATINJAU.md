# Pratinjau dev (GitHub Codespaces)

Cara melihat versi pengembangan (cabang `dev`) dan mengujinya **sebelum** dirilis ke produksi.

| Cabang | Isi | Tempat tayang |
|---|---|---|
| `dev` | Pekerjaan yang sedang dikembangkan | Pratinjau Codespaces (privat, hanya Anda) |
| `main` | Versi yang sudah disetujui | Produksi: https://sasis-design.vercel.app |

Alur: dikembangkan di `dev`, diuji di pratinjau, setelah Anda setuju digabung ke `main` dan dirilis ke produksi.

## Membuka pratinjau

1. Buka repo di GitHub. Di menu cabang (kiri atas, tertulis `main`) pilih **dev**.
2. Klik **Code**, tab **Codespaces**, lalu **Create codespace on dev**. Pertama kali butuh sekitar 1 sampai 2 menit.
3. Setelah editor terbuka, server pratinjau jalan sendiri. Tab baru biasanya terbuka otomatis. Jika tidak, buka panel **Ports** (di bawah editor), cari port **8080**, klik ikon globe (**Open in Browser**).
4. Di pojok kiri bawah halaman ada lencana oranye **DEV · dev@xxxxxxx**. Nomor itu adalah commit yang sedang Anda lihat, dan judul tab diawali `[DEV]`. Klik lencana untuk menyembunyikannya.

Dari HP: buka github.com/codespaces, pilih codespace Anda, lalu buka port 8080 dari panel Ports. Cara ini butuh masuk ke GitHub di peramban tersebut.

## Memperbarui

Tidak perlu melakukan apa pun. Server menarik commit baru dari `dev` tiap 30 detik. Setelah saya memberi kabar bahwa ada pembaruan, muat ulang tab pratinjau dan cocokkan nomor commit di lencana. Jika belum berubah, tunggu setengah menit lalu muat ulang lagi.

## Yang perlu diketahui

- **Privat.** Alamat port hanya bisa dibuka oleh akun GitHub Anda. Repo tetap Private.
- **Gratis dalam kuota.** Akun personal mendapat 120 core-jam dan 15 GB per bulan (mesin 2-core: sekitar 60 jam). Codespace berhenti sendiri setelah 30 menit tidak aktif; saat itu alamatnya mati sampai dibuka lagi (github.com/codespaces, pilih codespace, server hidup otomatis). Hapus codespace yang tidak dipakai agar kuota penyimpanan tidak terpakai.
- **Database cloud sama dengan produksi.** Proyek tim yang Anda buka atau simpan dari pratinjau adalah proyek sungguhan. Beri proyek uji nama berawalan `UJI` dan hapus setelah selesai.
- **Proyek yang hanya tersimpan di browser** (bukan cloud) tidak terlihat di pratinjau, karena penyimpanan browser terpisah per alamat. Simpan ke cloud tim atau unduh file `.json` lalu buka di pratinjau.
- Mode Logo butuh internet (three.js dan font dimuat dari CDN).

## Jika tidak jalan

Buka terminal di Codespace (**Terminal**, **New Terminal**), lalu:

```
curl -s localhost:8080/healthz     # harus menjawab {"ok":true,...}
cat /tmp/sasis-dev.log             # catatan server
npm run dev                        # jalankan manual (Ctrl+C untuk berhenti)
```

Port sudah terpakai? Itu berarti server sudah berjalan; cukup buka port 8080 dari panel Ports.

## Menjalankan di komputer sendiri

Perlu Node 18 atau lebih baru dan git.

```
git clone -b dev https://github.com/Gaserp/Sasis-design.git
cd Sasis-design
npm run dev          # http://localhost:8080
npm test             # uji asap server dan perakit situs
```

Opsi: `--port=3000`, dan `--pull=30` agar server menarik commit baru dari GitHub tiap 30 detik.

## Kenapa bukan GitHub Pages

GitHub Pages untuk repo privat tidak tersedia di akun Free (hanya repo publik). Di paket berbayar, situs Pages dari repo privat tetap bisa dibuka siapa saja yang tahu alamatnya; Pages privat hanya ada di Enterprise Cloud. Codespaces menjaga repo dan pratinjau sama-sama privat.

## Cara kerja (singkat)

- `tools/site.js` merakit situs dari sumber: `app/base.html` + pra-skrip + tiap plugin (`logo/src`, nanti `obj/src`) digabung menjadi satu berkas. Hasilnya identik dengan `npm run build` (diuji oleh `npm test`).
- `tools/serve.js` melayani situs itu di port 8080 dan hanya membuka alamat yang didaftarkan (`/`, plugin, `/healthz`, `/robots.txt`). Isi repo lain, termasuk `.git` dan `db/`, tidak pernah terbuka.
- `.devcontainer/devcontainer.json` menyalakan server otomatis tiap Codespace hidup dan meneruskan port 8080.
