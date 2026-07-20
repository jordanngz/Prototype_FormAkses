# DOKUMENTASI API (API SPECIFICATION)
**Nama Sistem:** Form Acces
**Backend:** .NET Web API | **Database:** MySQL
**Arsitektur:** Modular Monolith (Terpisah secara logika fitur)

---

## 1. Konvensi Umum (General Conventions)

* **Base URL:** `https://api.domainanda.com/api/v1`
* **Format Request/Response:** `application/json`
* **Autentikasi:** Semua endpoint *Internal* diwajibkan menyertakan header `Authorization: Bearer <JWT_TOKEN>`.
* **Standard Response:**
  ```json
  {
    "status": "success | error",
    "message": "Pesan deskriptif",
    "data": { ... } // Payload data (jika ada)
  }
  ```

---

## 2. Modul Autentikasi (Portal Internal)
*Branch pengerjaan: `feature/api-auth`*

### A. Login
Digunakan oleh Sekretaris, Direktur, dan App Support untuk masuk ke Portal Internal.
* **Endpoint:** `POST /auth/login`
* **Access:** *Public* (Tanpa Token)
* **Request Body:**
  ```json
  {
    "username": "sekre.it",
    "password": "Password123"
  }
  ```
* **Response (Success 200):**
  Mengembalikan JWT token beserta informasi profil dan Role (*role-based routing* dilakukan di frontend).
  ```json
  {
    "status": "success",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsIn...",
      "user": {
        "id": "USR-001",
        "name": "Budi Setiawan",
        "role": "SEKRETARIS" // [SEKRETARIS, DIREKTUR, APP_SUPPORT]
      }
    }
  }
  ```

---

## 3. Modul Pengajuan (Portal Public & Sekretaris)
*Branch pengerjaan: `feature/api-submission`*

### A. Buat Pengajuan Baru (Form Karyawan)
* **Endpoint:** `POST /submissions`
* **Access:** *Public* (Karyawan tidak perlu login)
* **Request Body (Multipart/form-data jika ada PDF):**
  * `nama_lengkap`: "Andi Susanto"
  * `nik`: "12345678"
  * `grup`: "Operasional"
  * `tipe_permintaan`: "BARU"
  * `ada_lampiran`: true
  * `file_nota_dinas`: (File Upload PDF)
  * `detail_layanan`: `[{"kategori": "Email", "deskripsi": "Buat email korporat baru"}]`
* **Response (Success 201):**
  ```json
  {
    "status": "success",
    "message": "Pengajuan berhasil dibuat.",
    "data": { "kode_pengajuan": "FA-20231024-88A9" }
  }
  ```

### B. Lacak Status Pengajuan (Tracking Page)
* **Endpoint:** `GET /submissions/{kode_pengajuan}/tracking`
* **Access:** *Public*
* **Response (Success 200):**
  ```json
  {
    "status": "success",
    "data": {
      "kode_pengajuan": "FA-20231024-88A9",
      "status_saat_ini": "MENUNGGU_DE_UKER",
      "history": [
        { "tahap": "Diajukan", "waktu": "2023-10-24T10:00:00Z", "status": "SELESAI" },
        { "tahap": "Sekretaris", "waktu": "2023-10-24T10:15:00Z", "status": "SELESAI" },
        { "tahap": "DE Uker", "waktu": null, "status": "PENDING" }
      ]
    }
  }
  ```

### C. Daftar Antrean Sekretaris
* **Endpoint:** `GET /submissions/queue/secretary`
* **Access:** `Bearer Token` (Role: SEKRETARIS)
* **Response:** Array dari data pengajuan yang berstatus `MENUNGGU_SEKRE`.

---

## 4. Modul Persetujuan (Portal Manajemen / Direktur)
*Branch pengerjaan: `feature/api-approval-flow`*

### A. Ambil Daftar Antrean Direktur
* **Endpoint:** `GET /approvals/queue`
* **Access:** `Bearer Token` (Role: DIREKTUR)
* **Keterangan:** API ini akan membaca profil direktur yang sedang login dan *hanya* memunculkan pengajuan di mana giliran persetujuannya berada pada direktur tersebut.

### B. Eksekusi Keputusan (Setuju / Tolak)
* **Endpoint:** `POST /approvals/{kode_pengajuan}/decision`
* **Access:** `Bearer Token` (Role: DIREKTUR atau SEKRETARIS)
* **Request Body:**
  ```json
  {
    "decision": "APPROVED", // atau "REJECTED"
    "catatan": "Sudah sesuai kebutuhan." // Wajib diisi jika REJECTED
  }
  ```
* **Keterangan:** Jika `APPROVED`, sistem *Backend* akan secara otomatis memindahkan *state* pengajuan ke direktur selanjutnya. Jika `REJECTED`, status akan berubah menjadi ditolak dan pesan dikembalikan ke Karyawan.

---

## 5. Modul Tiket App Support
*Branch pengerjaan: `feature/api-it-support`*

### A. Ambil Tiket IT
* **Endpoint:** `GET /tickets/queue`
* **Access:** `Bearer Token` (Role: APP_SUPPORT)
* **Response:** Menampilkan pengajuan yang sudah di-ACC 100% oleh direksi dan masuk ke fase eksekusi IT (Status `PROSES_IT`).

### B. Selesaikan Tiket Eksekusi
* **Endpoint:** `POST /tickets/{kode_pengajuan}/resolve`
* **Access:** `Bearer Token` (Role: APP_SUPPORT)
* **Request Body (Multipart/form-data):**
  * `catatan_eksekusi`: "User ID: andi.s dibuat dengan IP 192.168.1.10"
  * `file_bukti`: (File image/pdf opsional)
* **Response:** Mengubah status akhir sistem menjadi `SELESAI`.
