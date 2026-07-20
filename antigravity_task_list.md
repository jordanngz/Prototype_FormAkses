# Task List untuk Agent Antigravity

Dokumen acuan:
- [api_documentation.md](api_documentation.md)
- [frontend_documentation.md](frontend_documentation.md)
- [database_migration_documentation.md](database_migration_documentation.md)
- [cicd_git_documentation.md](cicd_git_documentation.md)
- [git_documentation.md](git_documentation.md)

## Tujuan Utama
Bangun sistem Form Acces end-to-end dengan alur:
1. Pengajuan publik
2. Review sekretaris
3. Persetujuan direktur
4. Eksekusi IT support
5. Tracking status pengajuan

## Prioritas Eksekusi

### 1. Setup Repository & Branch Strategy
- Buat/konfirmasi struktur repo monorepo atau split repo.
- Siapkan branch utama: ps, staging.
- Buat branch fitur sesuai dokumentasi:
  - feature/fe-auth-login
  - feature/fe-public-portal
  - feature/fe-sekretaris
  - feature/fe-direktur
  - feature/fe-itsupport
  - feature/be-module-auth
  - feature/be-module-public
  - feature/be-module-secretary
  - feature/be-module-management
  - feature/be-module-itsupport
- Pastikan workflow PR dan protection rule diterapkan.

### 2. Setup Fondasi Frontend
- Pastikan Next.js App Router berjalan dengan struktur yang sudah ada.
- Integrasikan Tailwind CSS + shadcn/ui jika belum tersedia.
- Siapkan layout dasar untuk portal publik dan portal internal.
- Implementasikan routing untuk:
  - /login
  - /pengajuan
  - /tracking
  - /sekretaris
  - /direktur
  - /it-support

### 3. Implementasi Modul Autentikasi
- Bangun halaman login internal.
- Terapkan form login dengan validasi.
- Integrasikan endpoint POST /auth/login.
- Simpan token JWT dan profil user.
- Terapkan role-based routing berdasarkan role user.

### 4. Implementasi Modul Pengajuan Publik
- Bangun halaman form pengajuan untuk karyawan.
- Implementasikan input data diri, grup, tipe permintaan, lampiran, detail layanan, dan periode.
- Validasi form frontend.
- Kirim data ke endpoint POST /submissions.
- Tampilkan modal sukses dengan kode pengajuan.
- Bangun halaman tracking dengan pencarian berdasarkan kode pengajuan.
- Integrasikan endpoint GET /submissions/{kode_pengajuan}/tracking.

### 5. Implementasi Modul Sekretaris
- Bangun halaman antrean sekretaris.
- Tampilkan daftar pengajuan yang menunggu review.
- Implementasikan drawer/detail review.
- Tambahkan aksi lanjutkan dan tolak.
- Integrasikan endpoint GET /submissions/queue/secretary dan POST /approvals/{kode_pengajuan}/decision.

### 6. Implementasi Modul Direksi / Approval
- Bangun dashboard task board untuk direktur.
- Tampilkan antrean approval sesuai profil logged-in direktur.
- Implementasikan halaman detail approval dengan trail persetujuan.
- Tambahkan aksi approve/reject.
- Integrasikan endpoint GET /approvals/queue dan POST /approvals/{kode_pengajuan}/decision.

### 7. Implementasi Modul IT Support
- Bangun tampilan split-screen untuk ticket IT.
- Tampilkan daftar tiket dalam antrean.
- Implementasikan detail tiket dan form eksekusi.
- Tambahkan upload bukti dan catatan eksekusi.
- Integrasikan endpoint GET /tickets/queue dan POST /tickets/{kode_pengajuan}/resolve.

### 8. Backend API Implementation
- Siapkan endpoint sesuai dokumentasi API.
- Implementasikan modul autentikasi, submission, approval, dan ticket.
- Pastikan response format mengikuti standar yang disepakati.
- Terapkan autentikasi JWT untuk endpoint internal.
- Pastikan role-based access control berjalan.

### 9. Database & Migration
- Siapkan model entitas untuk Users, Submissions, ApprovalTrails, dan ItTickets.
- Konfigurasikan koneksi MySQL.
- Buat migration awal.
- Jalankan migration ke database lokal.
- Siapkan script migrasi untuk lingkungan staging/production.



## Deliverables yang Diharapkan
- Frontend lengkap untuk semua portal
- Backend API sesuai spesifikasi
- Database migrasi siap jalan
- Pipeline CI/CD aktif
- Dokumentasi alur pengguna dan developer

## Prompt Ringkas untuk Antigravity
Gunakan prompt berikut jika ingin langsung dipakai agent:

"Baca semua dokumentasi di workspace, pahami arsitektur sistem Form Acces, lalu implementasikan task list berikut secara bertahap: setup repo dan branch, bangun frontend portal publik dan internal, implementasikan modul login, pengajuan, tracking, sekretaris, direktur, dan IT support, sambungkan ke API sesuai dokumentasi, siapkan model database dan migration, lalu setup CI/CD dan verifikasi build. Fokus pada kualitas UI/UX, validasi form, role-based access, dan workflow end-to-end."
