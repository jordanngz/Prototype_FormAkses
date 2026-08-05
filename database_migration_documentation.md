# DOKUMENTASI MIGRASI DATABASE (Entity Framework Core)
**Nama Sistem:** Form Acces
**Backend:** .NET Web API (Modular Monolith)
**Database:** MySQL

Dokumentasi ini memandu tim *Backend* dalam merancang dan memigrasikan skema database menggunakan pendekatan **Code-First** dengan Entity Framework (EF) Core.

---

## 1. Persiapan & Instalasi *Package*

Sebelum melakukan migrasi, pastikan *package* berikut telah terinstal di *project* .NET Anda (via NuGet Package Manager atau .NET CLI):

```bash
# Core EF
dotnet add package Microsoft.EntityFrameworkCore

# Provider untuk MySQL
dotnet add package Pomelo.EntityFrameworkCore.MySql

# Tools untuk menjalankan perintah migrasi di Terminal
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet add package Microsoft.EntityFrameworkCore.Tools
```

---

## 2. Struktur Entitas (Code-First Schema)

Dalam arsitektur *Modular Monolith*, kita merekomendasikan satu `ApplicationDbContext` terpusat, namun kelas model (Entitas) dipisah sesuai folder fiturnya. Berikut adalah gambaran relasi tabel utamanya:

1. **`Users` (Modul Auth):** Menyimpan NIK, Nama, Password Hash, dan Role (Sekretaris, Direktur, App Support).
2. **`Submissions` (Modul Pengajuan):** Menyimpan detail form pengajuan dari Karyawan (Tipe Layanan, File ND, dsb).
3. **`ApprovalTrails` (Modul Manajemen):** Menyimpan jejak persetujuan Direksi (Terkait ke *Submission*).
4. **`ItTickets` (Modul App Support):** Menyimpan catatan eksekusi dan file bukti (Terkait ke *Submission*).

### Konfigurasi Koneksi (appsettings.json)
```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=localhost;Port=33060;Database=form_acces_db;User=root;Password=rootpassword;"
  }
}
```

---

## 3. Alur Kerja Migrasi (Migration Workflow)

Seluruh perintah di bawah ini dijalankan di terminal pada folder *root project backend* Anda (folder yang berisi file `.csproj`).

### A. Membuat Migrasi Baru (Create Migration)
Setiap kali Anda membuat entitas baru di C# atau mengubah struktur kolom, Anda wajib membuat *snapshot* migrasi:

```bash
# Format: dotnet ef migrations add <NamaMigrasi>
dotnet ef migrations add InitialCreate
```
*Aturan Penamaan:* Gunakan nama yang deskriptif, misal `AddSubmissionTable`, `AddColumnFileBukti`, dll.

### B. Menerapkan Migrasi ke Database Lokal (Update Database)
Setelah *file* migrasi terbentuk di folder `/Migrations`, dorong perubahan tersebut agar menjadi tabel fisik di MySQL:

```bash
dotnet ef database update
```

### C. Membatalkan Migrasi (Rollback)
Jika ada kesalahan pada migrasi yang baru saja di-*apply*:
```bash
# 1. Kembalikan kondisi database ke migrasi sebelumnya
dotnet ef database update <NamaMigrasiSebelumnya>

# 2. Hapus file migrasi terakhir dari source code
dotnet ef migrations remove
```

---

## 4. Strategi Migrasi di Server Production / CI-CD

Dilarang keras menjalankan `dotnet ef database update` secara langsung di *server production* untuk alasan keamanan dan *downtime*. Gunakan salah satu strategi berikut:

### Opsi 1: Generate SQL Script (Paling Aman & Direkomendasikan)
Menghasilkan skrip SQL murni yang dapat diserahkan kepada DBA (Database Administrator) atau dieksekusi secara manual/otomatis di MySQL server.

```bash
# Menghasilkan script SQL dari awal hingga akhir
dotnet ef migrations script -o script_migrasi.sql

# Menghasilkan script dari Migrasi A menuju Migrasi B
dotnet ef migrations script NamaMigrasiA NamaMigrasiB -o script_migrasi_update.sql
```

### Opsi 2: Migrasi Otomatis Saat Aplikasi Berjalan (Runtime Migration)
Sangat cocok untuk *staging* atau aplikasi internal. Tambahkan kode berikut pada `Program.cs` Anda agar aplikasi otomatis melakukan migrasi saat pertama kali *startup*.

```csharp
// Di Program.cs (Setelah app.Build() dan sebelum app.Run())
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<ApplicationDbContext>();
    db.Database.Migrate();
}
```
