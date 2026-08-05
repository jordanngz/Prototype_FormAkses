# 📘 Panduan Developer: Arsitektur & Alur Proyek

Dokumen ini disusun khusus bagi Anda yang ingin mempelajari bagaimana keseluruhan sistem portal internal ini dibangun, mulai dari infrastruktur, struktur kode *backend* dan *frontend*, hingga alur kerjanya (*flow*).

---

## 1. Infrastruktur Proyek

Proyek ini dibangun menggunakan arsitektur modern terpisah (Decoupled Architecture) yang terdiri dari tiga komponen utama:

1. **Frontend (Klien)**
   - **Teknologi**: Next.js 16 (React Framework), TypeScript, dan Tailwind CSS.
   - **Tugas**: Menangani antarmuka pengguna (UI), *routing* antar halaman, dan memanggil API.
   - **Folder**: Berada di folder `/frontend`.
2. **Backend (API)**
   - **Teknologi**: .NET Core (C#) menggunakan Entity Framework Core (EF Core) untuk ORM.
   - **Tugas**: Menangani logika bisnis (seperti persetujuan, validasi), autentikasi JWT, dan berkomunikasi dengan *database*.
   - **Folder**: Berada di folder `/backend/src/FormAcces.Api`.
3. **Database**
   - **Teknologi**: MySQL (versi 8.0+).
   - **Tugas**: Menyimpan seluruh data sistem termasuk pengguna (*users*), pengajuan (*submissions*), jejak persetujuan (*approval trails*), dan tiket eksekusi.
4. **Docker**
   - **Tugas**: Membungkus (containerization) seluruh aplikasi sehingga bisa dijalankan di komputer manapun hanya dengan satu perintah: `docker-compose up`. File pengaturannya ada di `docker-compose.yml`.

> [!TIP]
> Jika Anda menggunakan `docker-compose`, seluruh komponen (Frontend, Backend, dan Database) akan terjalin dalam satu jaringan terisolasi. Frontend dapat diakses di port `3000`, Backend di port `5000`, dan MySQL di `33060` (di-map ke internal `3306`).

---

## 2. Memahami Alur Aplikasi (The Flow)

Aplikasi ini berpusat pada sebuah **Sistem Persetujuan Bertingkat** (*Multi-Level Approval Flow*) untuk pengajuan permintaan IT (seperti akses email, SAP, VPN, dsb). Alurnya adalah sebagai berikut:

```mermaid
graph TD
    A[Karyawan] -->|Membuat Pengajuan| B(Sekretaris)
    B -->|Review & Setuju| C(Direktur Group Unit Kerja)
    C -->|Setuju| D(Direktur Eksekutif Unit Kerja)
    D -->|Setuju| E(Direktur Group SDM)
    E -->|Setuju| F(Kadiv Ops TI)
    F -->|Setuju| G(Direktur Group POT)
    G -->|Setuju| H[IT Support / App Support]
    H -->|Selesaikan Tiket| I((SELESAI))
```

Setiap transisi di atas diatur oleh *Backend*. Ketika pengguna menekan tombol "Setujui", *frontend* akan mengirim HTTP POST ke *backend*. *Backend* kemudian akan melihat siapa *role* yang sedang *login*, dan secara otomatis **menaikkan status dokumen** ke unit selanjutnya.

---

## 3. Membedah Kode Backend (.NET Core)

*Backend* berada di folder `backend/src/FormAcces.Api`. Jika Anda ingin memahaminya, pelajari urutan folder berikut:

### A. Folder `Entities` (Struktur Database)
Di sinilah Anda mendefinisikan bentuk tabel di dalam MySQL menggunakan kelas C#.
- `User.cs`: Menyimpan NIK, Password, dan *Role*.
- `Submission.cs`: Menyimpan data pengajuan (Tipe Layanan, Deskripsi, dan Status saat ini).
- `ApprovalTrail.cs`: Menyimpan riwayat persetujuan (siapa yang menyetujui, kapan, dan apa catatannya).

### B. File `Data/ApplicationDbContext.cs`
Ini adalah jembatan antara kode C# dan MySQL. Di file ini, kita mendaftarkan semua *Entities* di atas menjadi `DbSet`. Di sini juga tempat kita melakukan **Seeding** (memasukkan data awal otomatis seperti akun-akun *dummy* direktur saat instalasi pertama kali).

### C. Folder `Controllers` (Otak Aplikasi / API Endpoints)
Controller adalah pintu masuk dari permintaan *frontend* (HTTP Request).
- `AuthController.cs`: Menangani *login*. Jika NIK dan Password cocok di database, ia akan membuat sebuah **JWT (JSON Web Token)** yang berisi ID dan Role pengguna.
- `ApprovalsController.cs`: Berisi logika inti persetujuan. Di fungsi `MakeDecision()`, Anda bisa melihat *if-else* yang mengatur "Jika Sekretaris setuju, maka status jadi PENDING_DG_UKER", dan seterusnya.
- `TicketsController.cs`: Khusus untuk App Support (IT) guna menarik data dengan status `PROSES_IT` dan mengeksekusinya.

> [!IMPORTANT]
> Perhatikan tag `[Authorize(Roles = "...")]` di atas setiap fungsi Controller. Itulah cara C# melindungi API agar hanya *role* yang diizinkan yang boleh memanggil API tersebut.

---

## 4. Membedah Kode Frontend (Next.js)

*Frontend* berada di folder `frontend/src/app`. Proyek ini menggunakan arsitektur **App Router** terbaru dari Next.js.

### A. Routing dan Halaman (`/src/app`)
Setiap folder di dalam `app` yang memiliki file `page.tsx` adalah sebuah URL (halaman web).
- `/login/page.tsx`: Halaman depan. Jika *login* berhasil, token JWT dari backend akan disimpan ke `localStorage`. Kemudian pengguna di-*redirect* berdasarkan *role* mereka.
- `/pengajuan/page.tsx`: Khusus untuk Karyawan (Pengaju) membuat tiket baru.
- `/direktur/page.tsx`: Halaman dinamis (*Dashboard* Universal) untuk kelima direktur. Halaman ini bertugas mengambil data antrean (`/approvals/queue`) lalu mencetak kartu-kartu permohonan, serta *stepper* hijau untuk memvisualisasikan jejak.
- `/it-support/page.tsx`: Khusus untuk IT Support mengeksekusi dokumen.

### B. Cara Frontend Berkomunikasi dengan Backend
Di dalam React, Anda akan sering melihat pola (Hooks) ini:
- `useEffect()`: Dipanggil secara otomatis saat komponen/halaman baru dimuat. Ini sering digunakan untuk melakukan operasi `fetch` ke backend untuk mengambil data (seperti mengambil daftar antrean).
- Fungsi `fetch()`: 
  ```javascript
  const res = await fetch('http://localhost:5000/approvals/queue', {
    headers: { 'Authorization': `Bearer ${token}` }
  })
  ```
  Token JWT yang disimpan di `localStorage` **wajib** disisipkan pada bagian *headers* `Authorization` agar *backend* tahu siapa yang sedang mengaksesnya.

---

## Bagaimana Cara Belajar Menulis Kode Ini?

Jika Anda ingin membiasakan diri, cobalah tantangan ringan ini secara berurutan:
1. Buka `ApplicationDbContext.cs` di backend, cobalah ganti nama salah satu karyawan atau tambah karyawan baru di bagian *seeding*, lalu jalankan migrasi database ulang.
2. Buka `ApprovalsController.cs`, cobalah ubah logika. Misalnya: ubah sehingga jika sebuah pengajuan DITOLAK oleh salah satu direktur, catatan alasannya harus wajib ada (jika `string.IsNullOrEmpty(request.Catatan)` kembalikan `BadRequest`).
3. Buka `frontend/src/app/(portal-internal)/direktur/page.tsx`, pelajari kode rendering *stepper* bulat (Jejak Persetujuan), dan cobalah ubah warna hijau sukses (`bg-green-500`) menjadi warna biru (`bg-blue-500`).

Selamat mengeksplorasi kode! Jangan ragu jika ada pertanyaan lebih lanjut tentang satu komponen tertentu.
