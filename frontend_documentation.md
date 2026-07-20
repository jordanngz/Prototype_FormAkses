# DOKUMENTASI TEKNIS FRONTEND (UI/UX IMPLEMENTATION)
**Nama Sistem:** Form Acces
**Framework:** Next.js (App Router) | **Styling:** Tailwind CSS + shadcn/ui

Dokumentasi ini memetakan rancangan desain UI/UX ke dalam struktur teknis komponen React di Frontend.

---

## 1. Arsitektur Akses & Navigasi Utama (Modul Autentikasi)
* **Konsep:** *Single Login Page* dengan *Role-Based Routing*.
* **Lokasi Rute:** `src/app/(portal-internal)/login/page.tsx`
* **Komponen shadcn/ui yang Digunakan:** `Form`, `Input`, `Button`, `Alert`.
* **Spesifikasi Teknis:**
  * Komponen `<LoginForm />` merender input Username dan Password dengan validasi menggunakan **Zod** + **React Hook Form**.
  * Jika API mengembalikan *error* 401, komponen `<Alert variant="destructive" />` akan dirender dinamis (warna merah).
  * Setelah berhasil login, fungsi *Middleware* atau *Context* akan membaca token JWT (berisi Role) dan menggunakan `useRouter().push()` untuk melempar *user* secara paksa ke masing-masing *dashboard*.

---

## 2. Portal Publik (Karyawan / Pengaju)
* **Konsep:** *Self-service*, Transparansi. Tanpa autentikasi.
* **Lokasi Rute:** `src/app/(portal-public)/`

### A. Halaman Form Pengajuan (`/pengajuan/page.tsx`)
* **Hero Section:** Komponen `<HeroHeader title="..." subtitle="..." />` dengan tipografi besar (*Inter/Geist* font).
* **Data Diri:** `<Input />` dan `<Select />` dari shadcn/ui.
* **Tipe Permintaan:** Menggunakan komponen `<RadioGroup />` bergaya *Pill Toggle*.
* **Upload Lampiran (Kondisional):** Jika *radio* "Ada" bernilai *true*, render komponen khusus `<DragDropZone />` (menggunakan pustaka pendukung seperti *react-dropzone*).
* **Detail Layanan:** Menggunakan *Field Array* dari *React Hook Form* untuk merender `<DynamicServiceList />` (Repeater). Berisi `<Select />`, `<Input />`, dan tombol `+ Tambah Layanan`.
* **Periode:** Komponen `<DateRangePicker />` (kombinasi shadcn/ui `Popover` dan `Calendar`).

### B. Halaman Konfirmasi (Success Modal)
* **Spesifikasi Teknis:** Setelah *submit* form sukses, halaman memunculkan komponen `<Dialog />` berukuran penuh (atau memindahkan rute).
* **Visual:** Ikon animasi centang hijau (bisa menggunakan Lottie atau CSS *micro-animation*). Teks Kode Pengajuan dirender dengan `<h1 className="text-4xl font-bold tracking-tight">`.
* **CTA:** `<Button onClick={() => navigator.clipboard.writeText(kode)}>Salin Kode</Button>` (memunculkan `toast` "Berhasil disalin").

### C. Halaman Pelacakan (`/tracking/page.tsx`)
* **Pencarian:** Komponen `<SearchInput className="text-xl p-6" />` besar di tengah layar.
* **Visualisasi Status:** Pembuatan komponen kustom `<VerticalStepper />`. Berisi 9 *nodes*. Status `Selesai` berwarna hijau, `Pending` berwarna kuning/beranimasi, dan sisanya abu-abu.
* **Banner Status:** Jika tertunda, render komponen `<Alert className="bg-yellow-100 border-yellow-400" />` di bawah grafik stepper.

---

## 3. Portal Sekretaris
* **Konsep:** *Data Entry*, Efisiensi, *Compact*.
* **Lokasi Rute:** `src/app/(portal-internal)/sekretaris/page.tsx`

### A. Layout Halaman Antrean
* **Struktur:** *Layout* penuh tanpa navigasi *sidebar* besar (hanya *icon-only sidebar*).
* **Tabel:** Menggunakan `<DataTable />` (biasanya berbasis TanStack Table) dengan `padding` yang dikurangi secara manual lewat kelas Tailwind (misal: `[&_td]:py-1 [&_th]:py-2`) agar *compact* dan meminimalkan *scroll*.
* **Kolom:** Terdapat kolom ikon PDF yang dirender jika lampiran `ada_lampiran === true`.

### B. Interaksi Review (Laci / Slide-over)
* **Spesifikasi Teknis:** Baris tabel **tidak menggunakan link**. Saat di-klik `onClick={}`, sistem memicu state yang membuka komponen `<Sheet />` (Drawer) dari shadcn/ui di sisi kanan (`side="right"`).
* **Konten Drawer `<ReviewDrawer />`:**
  * Setel lebar menggunakan `className="w-[400px] sm:w-[50vw]"`.
  * PDF Viewer menggunakan `<iframe src={pdfUrl} />` atau pustaka *react-pdf*.
* **Aksi:**
  * Tombol `<Button variant="default" className="bg-green-600">Teruskan</Button>`.
  * Tombol `<Button variant="destructive">Tolak</Button>`. Jika klik tolak, *state* berubah memunculkan `<Textarea />` wajib isi sebelum melakukan *submit reject*.

---

## 4. Portal Manajemen / Direktur
* **Konsep:** *Executive*, Mobile/Tablet First, *Card-based*.
* **Lokasi Rute:** `src/app/(portal-internal)/direktur/page.tsx`

### A. Layout Dashboard (Task Board)
* **Struktur:** `<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">` untuk menampung kartu. Sama sekali tidak menggunakan tabel.
* **Desain Kartu (`<TaskCard />`):** Menggunakan komponen `<Card />` dari shadcn/ui.
  * *Pills:* `<Badge variant="secondary">Jenis Layanan</Badge>`.
  * *Urgensi:* `<Badge variant="destructive">Urgent</Badge>`.

### B. Halaman Persetujuan (Approval View)
* **UI Detail:** Ruang putih (*whitespace*) diperbesar, ukuran teks minimal `text-lg`.
* **Approval Trail:** Komponen grafis khusus `<HorizontalApprovalTrail />` dengan 5 tahap Direksi. Menggunakan efek *Pulse* (Tailwind `animate-pulse`) pada indikator warna kuning.
* **Sticky Bottom Bar:** Dibungkus dalam `<div className="fixed bottom-0 left-0 w-full bg-background/80 backdrop-blur-md p-4 flex gap-4 border-t z-50">` (*glassmorphism effect*).
* **Tombol Raksasa:** `<Button size="lg" className="flex-1 text-2xl h-16">`. Klik "Tolak" memicu `<Dialog />` input alasan.

---

## 5. Portal App Support / Eksekutor IT
* **Konsep:** *Ticketing*, Penyelesaian Tugas, *Split-Screen*.
* **Lokasi Rute:** `src/app/(portal-internal)/it-support/page.tsx`

### A. Layout Ruang Kerja
* **Struktur Split-Screen:** `<div className="flex h-screen overflow-hidden">`
* **Panel Kiri (Master):** `<aside className="w-[30%] overflow-y-auto border-r p-4">`. Berisi daftar `<TicketItem />`. Saat di-klik, mengubah parameter URL atau Local State (URL lebih disarankan misal `?ticketId=123`).
* **Panel Kanan (Detail):** `<main className="flex-1 overflow-y-auto p-8">`. Membaca state `ticketId` dan mengambil (*fetch*) detailnya.
* **Work Area (Form Eksekusi):**
  * `<div className="bg-slate-50 dark:bg-slate-900 rounded-lg p-6">`.
  * `<Textarea placeholder="Catatan Eksekusi (User ID, IP, dll)" />`.
  * `<DragDropZone text="Unggah bukti konfigurasi (Opsional)" />`.
* **Penyelesaian:** `<Button size="lg" className="w-full mt-4">Submit Hasil & Selesai</Button>`. Jika sukses, aplikasi secara otomatis men-*set* state `ticketId` ke tiket urutan berikutnya yang ada di antrean Panel Kiri.
