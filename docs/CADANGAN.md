# Cadangan database Sasis Design

Database cloud (Supabase, proyek `sasis-design`) dicadangkan otomatis oleh GitHub Actions lewat [`backup.yml`](../.github/workflows/backup.yml).

## Ringkas

| | |
|---|---|
| Jadwal | Selasa dan Jumat sekitar 02:17 WIB (Senin dan Kamis 19:17 UTC). Bisa dijalankan manual kapan saja. |
| Tempat | Tab **Actions**, pilih run, bagian **Artifacts** (`cadangan-sasis-<waktu>`). |
| Lama simpan | 90 hari (batas GitHub), lalu terhapus otomatis. |
| Isi | `skema-….sql`, `data-….sql.gz`, `proyek-….json.gz`, `SHA256SUMS.txt` |
| Efek tambahan | Tiap run memanggil API Supabase paling awal, tanpa secret, sehingga proyek gratis tidak ter-*pause* (jeda 7 hari tanpa aktivitas). Ping tetap terkirim walau pencadangan belum disiapkan. |

**Dicadangkan:** proyek (termasuk yang dihapus-lunak), riwayat versi, komentar, dan nomor urut ID.
**Sengaja tidak:** kode tim dan sesi login perangkat (hanya berisi hash). Setelah pemulihan, kode tim dibuat ulang dan tiap perangkat masuk lagi.

## Penyiapan satu kali

1. **Repo harus Private.** Workflow menolak jalan di repo publik, karena artefak cadangan berisi seluruh data proyek.
2. **Ambil alamat koneksi database.** Dashboard Supabase, proyek `sasis-design`, tombol **Connect**, pilih **Session pooler**, salin URI-nya (bentuk `postgresql://postgres.<ref>:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`). Ganti `[YOUR-PASSWORD]` dengan password database; jika lupa, buat baru di Project Settings, Database, **Reset database password**. Karakter khusus di password harus di-encode (mis. `@` menjadi `%40`). Nama menu bisa sedikit berbeda di dashboard.
   - Harus **Session pooler** (IPv4). Alamat "Direct connection" hanya IPv6 sehingga gagal dari GitHub.
3. **Simpan sebagai secret.** Repo, Settings, Secrets and variables, Actions, **New repository secret**. Name: `SUPABASE_DB_URL`. Secret: tempel URI tadi. Jangan menempelkannya ke chat atau berkas mana pun.
4. **Uji sekali.** Actions, **Cadangan database**, **Run workflow**. Hijau berarti siap. Buka ringkasan run (jumlah proyek, versi, komentar) dan unduh artefaknya untuk memastikan ukurannya wajar.

Mengubah jadwal: edit baris `cron` di `backup.yml` (waktu dalam UTC; WIB = UTC+7). GitHub bisa menunda run terjadwal beberapa menit.

## Jika run gagal

| Pesan | Penyebab dan tindakan |
|---|---|
| Repo harus privat | Ubah repo menjadi Private (Settings, Danger Zone, Change visibility). |
| Secret belum ada | Lakukan langkah 3 di atas. |
| Supabase tidak menjawab | Proyek ter-pause (gejala di aplikasi: halaman macet di "Membuka denah…"). Buka dashboard Supabase, klik **Restore project**, tunggu beberapa menit, lalu muat ulang aplikasi atau jalankan ulang workflow. |
| `password authentication failed` | Password di secret salah atau belum di-encode. Perbarui secret. |
| `Network is unreachable` | URI bukan Session pooler. Ambil ulang (langkah 2). |
| `server version mismatch` | Supabase menaikkan versi Postgres. Samakan `PG_IMAGE` di `backup.yml`. |

## Pulihkan (jika proyek Supabase hilang atau rusak)

Perlu: `psql` versi 17 atau lebih baru (tanpa memasang apa pun, awali perintah `psql` dengan `docker run --rm -i -v "$PWD:/w" -w /w postgres:17`), berkas `data-….sql.gz` dari artefak, dan repo ini.

1. Buat proyek Supabase baru (atau kosongkan yang ada). Ambil URI Session pooler-nya dan simpan di terminal Anda: `export URL_BARU='…'`. Jangan ditempel ke chat.
2. Skema: `psql "$URL_BARU" -v ON_ERROR_STOP=1 -f db/schema.sql`
3. Data: `gunzip -c data-….sql.gz | psql "$URL_BARU" -v ON_ERROR_STOP=1`
4. Kode tim baru (SQL Editor Supabase atau psql). Minimal 10 huruf/angka; tanda hubung dan spasi diabaikan:

   ```sql
   insert into sasis.team (id, name, code_hash)
   values (1, 'Tim Sasis',
           extensions.crypt(upper(regexp_replace('KODE-BARU-ANDA', '[^A-Za-z0-9]', '', 'g')),
                            extensions.gen_salt('bf', 10)))
   on conflict (id) do update
      set code_hash = excluded.code_hash, code_rev = sasis.team.code_rev + 1, updated_at = now();
   ```

5. Arahkan aplikasi ke proyek baru: di `app/base.html` ganti alamat proyek (`bcppahkbdrexybpctxdp`) dan kunci `sb_publishable_…` (masing-masing 1 tempat), lalu build ulang dan deploy.
6. Cek: buka aplikasi, masukkan kode tim, pastikan **Proyek saya** tampil.

Hanya punya artefak (tanpa repo)? `skema-….sql` sudah bisa dijalankan langsung di proyek kosong sebagai pengganti langkah 2; lanjutkan dengan langkah 3 dan seterusnya. Hanya butuh satu desain? Buka `proyek-….json.gz`: kolom `data` adalah isi desain persis seperti disimpan aplikasi.

## Keamanan

- Artefak berisi semua desain dan tautan bagi yang aktif (`share_token`). Siapa pun yang bisa membuka repo ini bisa mengunduhnya, jadi batasi kolaborator.
- Jika URI database bocor: reset password database di Supabase, lalu perbarui secret.
- Tautan bagi yang bocor bisa dicabut dari aplikasi (putar tautan).

## Batas

- Artefak memakai kuota penyimpanan Actions (paket gratis: 500 MB). Jika mendekati penuh, turunkan `retention-days` di `backup.yml`.
- Ini cadangan berkala, bukan pemulihan ke titik waktu tertentu: perubahan antara dua cadangan (maksimal 3 sampai 4 hari) bisa hilang. Perlu lebih rapat? Tambah hari di `cron`.

## Status pengujian

Sudah diuji di mesin Postgres WASM (PGlite), bukan di Supabase sungguhan:

- `db/schema.sql` dijalankan pada database kosong: struktur, izin, dan isi 25 fungsi cocok dengan sidik jari database produksi.
- 32 pemanggilan fungsi RPC (login, simpan, bentrok revisi, bagikan, komentar, versi, ganti kode, logout, hapus) lulus.
- Dump dengan opsi yang sama seperti workflow, lalu dipulihkan ke database baru: isi dan urutan ID identik; langkah kode tim baru berhasil.

Belum teruji: koneksi sungguhan dari GitHub ke Supabase, karena itu butuh secret Anda. Run manual pertama (langkah 4) adalah ujian sebenarnya.
