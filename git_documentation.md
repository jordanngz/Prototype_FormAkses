# DOKUMENTASI SETUP GIT & CI/CD PIPELINE
**Nama Sistem:** Form Acces
**Versi:** 1.1 (Tambahan Cheat Sheet Push Branch Fitur ke GitHub)

---

## 1. Setup & Inisialisasi Repositori Git

Langkah-langkah di bawah ini harus dijalankan oleh *Lead Programmer* atau *DevOps* saat pertama kali membuat repositori proyek.

### A. Perintah Inisialisasi Awal
Buka terminal/Command Prompt, lalu ketik perintah berikut secara berurutan:

```bash
# 1. Inisialisasi Git
git init

# 2. Tambahkan Remote URL GitHub Anda (Ganti URL di bawah dengan URL repo asli)
git remote add origin https://github.com/perusahaan/form-acces.git

# 3. Rename branch utama menjadi ps
git branch -M ps

# 4. Buat file .gitignore dan commit awal agar branch ps terbentuk
git add .
git commit -m "chore: initial commit - form acces project"

# 5. Push branch ps (Production) ke GitHub
git push -u origin ps

# 6. Buat branch staging (QA/Testing) dari branch ps dan push ke GitHub
git checkout -b staging
git push -u origin staging
```

---

## 2. Pembuatan Cabang Fitur (Branch Per Fitur) untuk GitHub

Setelah branch `staging` terbentuk, Anda bisa membuat semua *branch* fitur (baik Frontend maupun Backend) secara lokal lalu mendorongnya (*push*) ke GitHub agar siap dikerjakan oleh tim.

Pastikan posisi Anda saat ini berada di branch `staging`:
```bash
git checkout staging
```

### A. Buat dan Push Branch Frontend (Next.js)
Jalankan perintah berikut satu per satu untuk mendaftarkan branch fitur Frontend ke GitHub:

```bash
# 1. Branch Fitur Auth & Login
git checkout -b feature/fe-auth-login
git push -u origin feature/fe-auth-login
git checkout staging

# 2. Branch Fitur Portal Publik (Karyawan)
git checkout -b feature/fe-public-portal
git push -u origin feature/fe-public-portal
git checkout staging

# 3. Branch Fitur Portal Sekretaris
git checkout -b feature/fe-sekretaris
git push -u origin feature/fe-sekretaris
git checkout staging

# 4. Branch Fitur Portal Manajemen/Direktur
git checkout -b feature/fe-direktur
git push -u origin feature/fe-direktur
git checkout staging

# 5. Branch Fitur Portal App Support (IT)
git checkout -b feature/fe-itsupport
git push -u origin feature/fe-itsupport
git checkout staging
```

### B. Buat dan Push Branch Backend (.NET)
Jalankan perintah berikut untuk mendaftarkan branch fitur Backend ke GitHub:

```bash
# 1. Branch Fitur Modul Authentication
git checkout -b feature/be-module-auth
git push -u origin feature/be-module-auth
git checkout staging

# 2. Branch Fitur Modul Public (Pengajuan)
git checkout -b feature/be-module-public
git push -u origin feature/be-module-public
git checkout staging

# 3. Branch Fitur Modul Sekretaris
git checkout -b feature/be-module-secretary
git push -u origin feature/be-module-secretary
git checkout staging

# 4. Branch Fitur Modul Manajemen (Approval)
git checkout -b feature/be-module-management
git push -u origin feature/be-module-management
git checkout staging

# 5. Branch Fitur Modul IT Support
git checkout -b feature/be-module-itsupport
git push -u origin feature/be-module-itsupport
git checkout staging
```
*(Catatan: Setelah menjalankan semua perintah di atas, di repositori GitHub Anda akan langsung tersedia 12 branch siap pakai).*

---

## 3. Proteksi Cabang (Branch Protection Rules di GitHub)
Di pengaturan Repositori GitHub Anda (Menu *Settings* $\rightarrow$ *Branches* $\rightarrow$ *Add Branch Protection Rule*), atur proteksi berikut:
* **Branch `ps`**: Centang opsi *Require a pull request before merging* dan *Require status checks to pass before merging*.
* **Branch `staging`**: Centang aturan yang sama seperti `ps`.

---

## 4. Arsitektur CI/CD (Continuous Integration / Continuous Deployment)

### A. Aturan Pemicu (Trigger Rules)
1. **CI Pipeline (Build & Test):** Berjalan saat ada *Pull Request* ke cabang `staging` dan `ps`.
2. **CD Pipeline (Deploy/Release):** Berjalan saat ada *Merge* ke `staging` (Server Staging) dan `ps` (Server Production).

### B. Pipeline Frontend (Next.js)
* **CI:** `npm install`, `npm run lint`, `npm run build`.
* **CD:** Auto-deploy ke Vercel Preview (jika ke `staging`) atau Vercel Production (jika ke `ps`).

### C. Pipeline Backend (.NET Modular Monolith)
* **CI:** `dotnet restore`, `dotnet build --no-restore`, `dotnet test --no-build`.
* **CD:** `dotnet publish -c Release`, build Docker Image, dan push ke server (VPS/AWS/IIS).
