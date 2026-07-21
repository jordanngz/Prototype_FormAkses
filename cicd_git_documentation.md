# DOKUMENTASI SETUP GIT & CI/CD PIPELINE
**Nama Sistem:** Form Acces
**Versi:** 1.0

---

## 1. Setup & Inisialisasi Repositori Git

Langkah-langkah di bawah ini harus dijalankan oleh *Lead Programmer* atau *DevOps* saat pertama kali membuat repositori proyek. Asumsi menggunakan pendekatan *Monorepo* (satu repositori berisi folder `frontend` dan `backend`).

### A. Perintah Inisialisasi Awal
```bash
# 1. Inisialisasi Git
git init

# 2. Tambahkan Remote URL (GitHub/GitLab/Bitbucket)
git remote add origin https://github.com/jordanngz/Prototype_FormAkses

# 3. Rename branch utama dari master/main menjadi ps
git branch -M ps

# 4. Buat file .gitignore standar (node_modules, bin, obj, dll)
# (Tambahkan .gitignore untuk Node.js dan VisualStudio/.NET)
git add .
git commit -m "chore: initial commit - form acces project"

# 5. Push ke branch ps (Production)
git push -u origin ps

# 6. Buat branch staging (QA/Testing) dari branch ps
git checkout -b staging
git push -u origin staging
```

### B. Proteksi Cabang (Branch Protection Rules)
Di dalam pengaturan Repositori (GitHub/GitLab), atur aturan proteksi berikut:
* **Branch `ps`**: Wajib melalui *Pull Request* (PR), tidak bisa *direct push*. Membutuhkan minimal 1 *Approve* dari reviewer. Wajib lolos pengecekan CI (*Build & Test*).
* **Branch `staging`**: Wajib melalui *Pull Request*. Wajib lolos pengecekan CI.

---

## 2. Arsitektur CI/CD (Continuous Integration / Continuous Deployment)

Untuk mengotomatisasi proses pengujian dan rilis aplikasi, kita akan menggunakan *Pipeline* (Misalnya GitHub Actions atau GitLab CI). Pipeline dibagi menjadi dua jalur: Frontend (Next.js) dan Backend (.NET).

### A. Aturan Pemicu (Trigger Rules)
1. **CI Pipeline (Build & Test):** Berjalan otomatis setiap kali ada *Pull Request* atau *Push* ke cabang `staging` dan cabang `ps`.
2. **CD Pipeline (Deploy/Release):**
   * Deploy ke *Server Staging*: Berjalan otomatis saat ada proses *Merge* yang berhasil ke cabang `staging`.
   * Deploy ke *Server Production*: Berjalan otomatis saat ada proses *Merge* yang berhasil ke cabang `ps`.

---

## 3. Pipeline Frontend (Next.js)

Karena aplikasi Frontend diposisikan di dalam direktori `/frontend`, pipeline hanya akan dijalankan (trigger) jika ada perubahan file di dalam folder tersebut.

### Tahap CI (Continuous Integration)
* **Setup Node.js:** Mengunduh *environment* Node.js (misal versi 20.x).
* **Install Dependencies:** Menjalankan `npm ci` atau `yarn install --frozen-lockfile`.
* **Linting:** Menjalankan `npm run lint` untuk mengecek *code standard* (ESLint).
* **Build Check:** Menjalankan `npm run build` untuk memastikan proyek Next.js berhasil *compile* tanpa *error* fatal.

### Tahap CD (Continuous Deployment)
*Jika menggunakan Vercel (Paling disarankan untuk Next.js):*
* **Staging:** Auto-deploy ke *Preview URL* Vercel saat kode masuk ke `staging`.
* **Production:** Auto-deploy ke domain utama (Production URL) saat kode di-*merge* ke `ps`.
*Jika menggunakan Docker/VPS:* Build Image menggunakan `Dockerfile`, dorong ke Container Registry, lalu jalankan `docker-compose up -d` di server.

---

## 4. Pipeline Backend (.NET Modular Monolith)

Karena aplikasi Backend diposisikan di direktori `/backend`, pipeline berjalan jika ada perubahan di folder backend.

### Tahap CI (Continuous Integration)
* **Setup .NET SDK:** Mengunduh .NET SDK (misal versi 8.0).
* **Restore Dependencies:** Menjalankan `dotnet restore`.
* **Build Check:** Menjalankan `dotnet build --no-restore` untuk memastikan seluruh *Modules* (Auth, Pengajuan, dll) terkompilasi dengan sukses tanpa *syntax error*.
* **Unit Testing:** Menjalankan `dotnet test --no-build` (Jika tim QA/Dev membuat test cases).

### Tahap CD (Continuous Deployment)
* **Publish Kode:** Menjalankan `dotnet publish -c Release -o ./out`.
* **Deployment ke Server:**
  * **Opsi A (Docker):** Mengemas folder `/out` menjadi Docker Image, dorong ke Registry (misal: AWS ECR / DockerHub), lalu perbarui *container* di server.
  * **Opsi B (IIS/Linux Service):** Mentransfer file hasil *publish* (*Artifacts*) ke *Server Staging* atau *Production* menggunakan FTP/SSH (rsync), lalu melakukan *restart service* (Kestrel/IIS).

---

## 5. Ringkasan Environment Variables (Secrets)
Pastikan Anda mendaftarkan variabel rahasia ini di pengaturan CI/CD Repositori Anda (Misal: *GitHub Secrets*):
* `DB_CONNECTION_STRING` (Untuk koneksi MySQL - Production & Staging).
* `JWT_SECRET_KEY` (Untuk enkripsi Token Autentikasi).
* `SERVER_SSH_KEY` / `SERVER_HOST` (Jika menggunakan VPS/Server mandiri).
* `VERCEL_TOKEN` (Jika men-deploy frontend menggunakan Vercel).
