# DOKUMENTASI TEKNIS & MANAJEMEN REPOSITORI
**Nama Sistem:** Form Acces
**Versi:** 1.2 (Detail Struktur Folder Per Fitur)

---

## 1. Tumpukan Teknologi (Tech Stack)

### Frontend
* **Framework:** **Next.js** (React) dengan App Router (`src/app`).
* **Styling & UI Library:** **Tailwind CSS + shadcn/ui**.

### Backend
* **Framework:** **.NET (C#) Web API**
* **Arsitektur:** **Modular Monolith**.
* **Database:** **MySQL**

---

## 2. Struktur Folder Spesifik Per Fitur (Split Per Fitur)

Berdasarkan 5 modul utama UI/UX, berikut adalah pemetaan struktur folder (direktori) fisik di dalam *source code* agar pengerjaan benar-benar terisolasi per fitur.

### A. Struktur Folder Frontend (Next.js)
Folder utama dibagi menggunakan fitur *Route Groups* Next.js, dan komponen UI dipisah di folder `components/features`.

```text
frontend/
├── src/
│   ├── app/
│   │   ├── (portal-public)/          # Fitur 2: Portal Publik
│   │   │   ├── pengajuan/page.tsx    # Halaman Form Pengajuan & Success Modal
│   │   │   └── tracking/page.tsx     # Halaman Pelacakan (Vertical Stepper)
│   │   │
│   │   └── (portal-internal)/        # Fitur 1, 3, 4, 5: Portal Internal
│   │       ├── login/page.tsx        # Fitur 1: Single Login Page
│   │       ├── sekretaris/page.tsx   # Fitur 3: Portal Sekretaris (Full-width Data Table)
│   │       ├── direktur/page.tsx     # Fitur 4: Portal Manajemen (Card-based Grid)
│   │       └── it-support/page.tsx   # Fitur 5: Portal App Support (Split-Screen Layout)
│   │
│   └── components/
│       └── features/                 # Pemisahan Komponen UI Per Fitur
│           ├── auth/                 # Form Login, Validation Logic
│           ├── public/               # File Dropzone, Date Range Picker, Stepper
│           ├── secretary/            # Compact Table, Slide-over Drawer Review
│           ├── management/           # Approval Task Cards, Sticky Bottom Bar
│           └── it-support/           # Master-Detail List, Execution Form Dropzone
```

### B. Struktur Folder Backend (.NET Web API)
Menggunakan pola **Modular Monolith**, di mana setiap modul (fitur) memiliki kumpulan Controller, Service, dan DTO-nya masing-masing di dalam satu proyek.

```text
backend/
├── src/FormAcces.Api/
│   ├── Modules/
│   │   ├── 1_Authentication/         # Fitur 1: Auth & Role Routing
│   │   │   ├── Controllers/AuthController.cs
│   │   │   └── Services/TokenService.cs
│   │   │
│   │   ├── 2_PublicSubmission/       # Fitur 2: Portal Publik (Create & Track)
│   │   │   ├── Controllers/SubmissionController.cs
│   │   │   └── Services/TrackingService.cs
│   │   │
│   │   ├── 3_Secretary/              # Fitur 3: Antrean & Review Sekretaris
│   │   │   ├── Controllers/SecretaryQueueController.cs
│   │   │   └── Services/ReviewService.cs
│   │   │
│   │   ├── 4_ManagementApproval/     # Fitur 4: Sekuensial Approval 5 Lapis
│   │   │   ├── Controllers/ApprovalController.cs
│   │   │   └── Services/SequentialApprovalService.cs
│   │   │
│   │   └── 5_ITSupportTicket/        # Fitur 5: Eksekusi Tiket
│   │       ├── Controllers/TicketController.cs
│   │       └── Services/ExecutionService.cs
```

---

## 3. Strategi Percabangan Git (Feature Branching Strategy)

### A. Cabang Utama
* **`ps`** $\rightarrow$ Cabang **Utama/Production** (Pengganti `master`).
* **`staging`** $\rightarrow$ Cabang **Integrasi & QA**.

### B. Cabang Fitur Berdasarkan Modul (Feature Branches)
Pengembangan dilakukan secara paralel dengan pembagian *branch* berikut:

**Frontend Branches (Berdasarkan Struktur Folder):**
* `feature/fe-auth-login` (Mengerjakan `src/app/(portal-internal)/login`)
* `feature/fe-public-portal` (Mengerjakan `src/app/(portal-public)/*`)
* `feature/fe-sekretaris` (Mengerjakan tabel & drawer UI Sekretaris)
* `feature/fe-direktur` (Mengerjakan grid-card & sticky approval bar)
* `feature/fe-itsupport` (Mengerjakan split-screen & form eksekusi IT)

**Backend Branches (Berdasarkan Struktur Modul):**
* `feature/be-module-auth` (Mengerjakan `Modules/1_Authentication/`)
* `feature/be-module-public` (Mengerjakan `Modules/2_PublicSubmission/`)
* `feature/be-module-secretary` (Mengerjakan `Modules/3_Secretary/`)
* `feature/be-module-management` (Mengerjakan `Modules/4_ManagementApproval/`)
* `feature/be-module-itsupport` (Mengerjakan `Modules/5_ITSupportTicket/`)
