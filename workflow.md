# EventPass QR Workflow

Dokumen ini menjelaskan cara kerja EventPass QR dari event direncanakan sampai
event selesai dan laporan final diexport.

## 1. Perencanaan Event

Event organizer menyiapkan informasi dasar event:

- Nama event
- Nama client
- Venue
- Alamat
- Tanggal mulai dan selesai
- Status event
- Deskripsi event

User yang menjalankan tahap ini biasanya:

- `SUPER_ADMIN`
- `EVENT_MANAGER`

Alur di aplikasi:

1. Login ke aplikasi.
2. Buka halaman `Events`.
3. Klik `New event`.
4. Isi data event.
5. Simpan event.

Output tahap ini:

- Event tersimpan di database.
- Event memiliki `id` dan `slug` unik.
- Event siap menerima daftar tamu.

## 2. Setup Daftar Tamu

Setelah event dibuat, EO memasukkan daftar tamu.

Ada dua cara:

1. Tambah tamu manual.
2. Import tamu dari CSV/XLSX.

Field tamu:

- Nama
- Nomor telepon
- Email
- Institusi
- Kategori
- Nomor meja
- Jumlah pendamping
- RSVP status
- Catatan

Business rule penting:

- Nama tamu wajib diisi.
- Row import tanpa nama ditolak.
- Duplicate phone/email dalam event diberi warning.
- Setiap tamu otomatis mendapat `qrToken` unik.

Output tahap ini:

- Semua tamu event tersimpan di database.
- Setiap tamu punya QR token unik.
- QR token hanya terkait ke event tersebut.

## 3. Generate QR Invitation

Setelah daftar tamu siap, sistem membuat QR dari `qrToken`.

Isi QR:

```text
qrToken only
```

QR tidak menyimpan:

- Nama lengkap
- Nomor telepon
- Email
- Data pribadi lengkap

Alur di aplikasi:

1. Buka halaman guest event.
2. Klik tombol `QR` pada tamu.
3. Preview QR tampil.
4. Download atau print QR.
5. Jika perlu, gunakan `Print all QR` untuk layout massal.

Output tahap ini:

- QR siap dikirim ke tamu atau dicetak.
- QR aman karena hanya berisi token.

## 4. Persiapan Offline Sebelum Hari-H

Venue event sering memiliki sinyal buruk. Karena itu data harus didownload
sebelum acara.

User yang menjalankan tahap ini:

- `EVENT_MANAGER`
- `SCANNER_STAFF`

Alur di aplikasi:

1. Login di setiap device scanner.
2. Buka event yang benar.
3. Buka halaman `Offline`.
4. Klik `Download Offline Data`.
5. Pastikan jumlah tamu lokal sesuai.
6. Pastikan pending sync masih `0`.
7. Tes scan beberapa QR dummy.

Data yang disimpan offline:

- Info minimum event
- Guest id
- Nama
- Kategori
- QR token
- Nomor meja
- Companion allowed
- RSVP status
- Check-in status

Data yang tidak perlu tidak disimpan offline.

Output tahap ini:

- Device scanner punya offline bundle di IndexedDB.
- Scanner bisa bekerja walau internet mati.

## 5. Check-in Online Saat Event

Jika internet tersedia, scanner memakai server validation.

Alur:

1. Staff buka halaman scanner event.
2. Kamera membaca QR.
3. Sistem membaca `qrToken`.
4. Server validasi token terhadap event.
5. Sistem menampilkan data tamu minimum.
6. Staff klik `Check-in`.
7. Server membuat record check-in.
8. Status tamu berubah menjadi `CHECKED_IN`.

Data check-in yang dicatat:

- Event
- Guest
- Petugas scanner
- Gate
- Device
- Waktu check-in
- Source `ONLINE`
- Status sync `SYNCED`

Business rule:

- QR dari event lain ditolak.
- QR invalid ditolak.
- Tamu yang sudah check-in ditolak.
- Double click cepat tidak boleh membuat dua check-in.

Output tahap ini:

- Check-in tersimpan langsung di database.
- Dashboard online langsung berubah.

## 6. Check-in Offline Saat Internet Buruk

Jika internet tidak tersedia, scanner memakai IndexedDB.

Alur:

1. Scanner mendeteksi status offline.
2. QR discan.
3. Sistem mencari `qrToken` di IndexedDB.
4. Jika token valid, data tamu lokal ditampilkan.
5. Staff klik `Check-in`.
6. Tamu ditandai checked-in secara lokal.
7. Check-in masuk ke local pending queue.

Business rule:

- Device yang sama tidak boleh check-in tamu yang sama dua kali.
- Check-in offline belum masuk database sampai sync berhasil.
- Pending sync count harus terlihat jelas.

Output tahap ini:

- Tamu bisa tetap diproses walau tanpa internet.
- Pending check-in tersimpan lokal di device.

## 7. Sync Setelah Internet Tersedia

Saat internet kembali, pending check-in dikirim ke server.

Alur:

1. Device kembali online.
2. Staff buka halaman `Offline`.
3. Klik `Sync Now`, atau auto sync berjalan.
4. Client membaca pending queue dari IndexedDB.
5. Client mengirim batch ke endpoint sync.
6. Server validasi setiap item.
7. Server menyimpan item valid.
8. Client menandai item sebagai `SYNCED`, `CONFLICT`, atau `FAILED`.

Kemungkinan hasil sync:

- `SYNCED`: check-in berhasil masuk database.
- `CONFLICT`: tamu sudah check-in dari device lain.
- `FAILED`: data tidak valid atau error lain.

Business rule:

- Server tetap menjadi sumber kebenaran.
- Duplicate check-in harus ditolak server.
- Konflik harus terlihat jelas agar supervisor bisa mengambil keputusan.

Output tahap ini:

- Database berisi check-in final dari device offline.
- Dashboard online ikut terupdate.
- Pending sync count berkurang.

## 8. Monitoring Dashboard

## 8. Souvenir Counter

Beberapa event membagikan souvenir saat penerimaan tamu atau saat acara
berakhir. Jika souvenir dibagikan di akhir acara, petugas dapat scan ulang QR
tamu untuk memastikan satu tamu hanya mengambil satu souvenir.

User yang menjalankan tahap ini:

- `EVENT_MANAGER`
- `SCANNER_STAFF`

Alur:

1. Staff buka halaman `Souvenir Counter` pada event.
2. Kamera membaca QR atau staff memasukkan token manual.
3. Sistem validasi `qrToken` terhadap event.
4. Sistem menampilkan data tamu dan status souvenir.
5. Jika belum redeem, staff klik `Redeem souvenir`.
6. Jika online, server membuat record `SouvenirRedemption`.
7. Jika offline, device menyimpan redemption ke pending souvenir queue.
8. Saat online kembali, queue dikirim ke server.
9. Jika QR yang sama discan lagi, server menolak duplicate redemption.

Data souvenir yang dicatat:

- Event
- Guest
- Petugas scanner
- Counter name
- Device
- Waktu redeem

Business rule:

- QR dari event lain ditolak.
- Satu guest hanya boleh redeem souvenir satu kali per event.
- Souvenir redemption terpisah dari check-in.
- Tamu bisa check-in tanpa langsung redeem souvenir.
- Souvenir bisa dibagikan di arrival atau closing sesuai operasional event.
- Jika offline, device yang sama mencegah local double redeem.
- Saat sync, server mendeteksi conflict dari device lain.

Output tahap ini:

- Pembagian souvenir terukur.
- Duplicate pengambilan souvenir bisa dicegah.
- EO punya audit siapa sudah menerima souvenir.

## 9. Monitoring Dashboard

Dashboard membaca data dari database.

Data yang ditampilkan:

- Total tamu
- RSVP confirmed
- Checked-in guests
- Not checked-in guests
- Attendance rate
- VIP/VVIP checked-in
- Check-in by category
- Latest check-ins
- Warning jika device punya pending offline sync

Dashboard tidak memakai hardcoded data kecuali seed development.

Output tahap ini:

- EO bisa memantau kehadiran secara real-time untuk data yang sudah sync.
- Jika masih ada offline pending queue, dashboard final belum lengkap.

## 10. Report Saat dan Setelah Event

Report digunakan untuk operasional dan laporan akhir client.

Fitur report:

- Event summary
- Attendance table
- Filter by category
- Filter by check-in status
- Export Excel
- Export PDF

Excel berisi:

- Nama
- Phone
- Email
- Institution
- Category
- Table number
- RSVP status
- Check-in status
- Checked-in time
- Gate
- Scanned by

PDF berisi:

- Info event
- Attendance summary
- Attendance rate
- Category summary
- Check-in summary

Output tahap ini:

- EO punya laporan yang bisa dikirim ke client.
- Data report berasal dari database final.

## 11. Closing Event

Sebelum event ditutup, EO harus memastikan semua device scanner sudah sync.

Checklist closing:

1. Semua device scanner tersambung internet.
2. Buka halaman `Offline` di setiap device.
3. Klik `Sync Now`.
4. Pastikan pending sync count `0`.
5. Cek daftar conflict.
6. Selesaikan conflict secara manual jika ada.
7. Jika souvenir dibagikan di akhir, buka `Souvenir Counter`.
8. Scan QR tamu yang mengambil souvenir.
9. Pastikan duplicate souvenir ditolak.
10. Buka dashboard event.
11. Verifikasi angka final.
12. Export Excel final.
13. Export PDF final.
14. Ubah status event menjadi `COMPLETED`.

Output tahap ini:

- Semua check-in sudah masuk database.
- Conflict sudah dicatat.
- Dashboard final valid.
- Report final siap dikirim.
- Event selesai secara operasional.

## 12. Role Dalam Workflow

| Role | Tanggung Jawab |
|---|---|
| `SUPER_ADMIN` | Akses semua event dan semua data |
| `EVENT_MANAGER` | Setup event, kelola tamu, QR, offline data, dashboard, report |
| `SCANNER_STAFF` | Scan QR dan check-in tamu |
| `CLIENT_VIEWER` | Melihat dashboard dan report tanpa mengubah data |

## 13. Ringkasan Alur Besar

```text
Create Event
  -> Add / Import Guests
  -> Generate QR
  -> Distribute QR
  -> Download Offline Data on Scanner Devices
  -> Scan Online or Offline
  -> Queue Offline Check-ins if Needed
  -> Sync When Internet Returns
  -> Redeem Souvenirs if Needed
  -> Monitor Dashboard
  -> Export Reports
  -> Resolve Conflicts
  -> Mark Event Completed
```

## 14. Prinsip Operasional

- QR hanya berisi token.
- Offline mode harus disiapkan sebelum hari-H.
- Database adalah sumber kebenaran final.
- Device offline hanya menyimpan data minimum.
- Sync harus dilakukan dari semua device sebelum laporan final.
- Dashboard final hanya valid setelah pending sync semua device kosong.
- Souvenir redemption harus discan terpisah jika souvenir dibagikan di akhir acara.
