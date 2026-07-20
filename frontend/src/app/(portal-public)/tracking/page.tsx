import React from 'react';

export default function TrackingPage() {
  return (
    <main className="w-full max-w-4xl mx-auto flex flex-col gap-stack-lg pt-16 pb-32 px-margin-mobile md:px-margin-desktop min-h-[calc(100vh-128px)]">
      {/* Header Section */}
      <header className="text-center border-b border-outline-variant pb-stack-md">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-stack-sm">
          Lacak Status Pengajuan
        </h1>
        <p className="font-body-lg text-body-lg text-secondary max-w-2xl mx-auto">
          Masukkan kode referensi Anda untuk melihat status saat ini dari permintaan dukungan TI Anda.
        </p>
      </header>

      {/* Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-center w-full max-w-2xl mx-auto mt-4">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-outline text-2xl">
            search
          </span>
          <input 
            type="text" 
            placeholder="Contoh: REQ-2026-ABCX" 
            defaultValue="REQ-2026-ABCX"
            className="w-full bg-surface-container-lowest border-2 border-outline-variant py-4 pl-12 pr-4 font-body-lg text-xl rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-on-surface uppercase tracking-wider text-center md:text-left shadow-sm" 
          />
        </div>
        <button className="w-full md:w-auto bg-primary text-on-primary px-8 py-4 rounded-DEFAULT font-label-md text-label-md uppercase tracking-wider hover:bg-surface-tint shadow-[0_1px_2px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(123,88,0,0.2)] transition-all flex items-center justify-center gap-2 cursor-pointer flex-shrink-0">
          Cari Tiket
        </button>
      </div>

      {/* Tracking Result (Dummy Data) */}
      <section className="bg-surface-container-lowest p-stack-md border border-outline-variant rounded-DEFAULT flex flex-col gap-stack-md mt-8 shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-outline-variant pb-4 gap-4">
          <div>
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider block mb-1">
              Kode Referensi
            </span>
            <span className="font-headline-lg text-headline-lg-mobile text-primary font-bold tracking-tight">
              REQ-2026-ABCX
            </span>
          </div>
          <div className="bg-surface-container-low px-4 py-2 rounded-full border border-outline-variant flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary-container animate-pulse"></span>
            <span className="font-title-md text-body-sm font-semibold text-on-surface">Dalam Proses (Sekretaris)</span>
          </div>
        </div>

        {/* Vertical Stepper */}
        <div className="py-6 px-4 md:px-12">
          <div className="relative border-l-2 border-outline-variant ml-4 md:ml-6 space-y-8">
            
            {/* Step 1: Completed */}
            <div className="relative pl-8 md:pl-12">
              <div className="absolute -left-[17px] bg-primary w-8 h-8 rounded-full border-4 border-surface-container-lowest flex items-center justify-center shadow-sm text-on-primary">
                <span className="material-symbols-outlined text-sm font-bold">check</span>
              </div>
              <div className="flex flex-col">
                <h3 className="font-title-md text-title-md text-on-surface">Pengajuan Diterima</h3>
                <p className="font-body-sm text-body-sm text-secondary">Tiket berhasil dibuat oleh Karyawan.</p>
                <span className="font-label-md text-xs text-outline mt-1">20 Juli 2026 - 09:00</span>
              </div>
            </div>

            {/* Step 2: In Progress */}
            <div className="relative pl-8 md:pl-12">
              <div className="absolute -left-[17px] bg-primary-container w-8 h-8 rounded-full border-4 border-surface-container-lowest flex items-center justify-center shadow-sm text-on-primary-container">
                <span className="material-symbols-outlined text-sm font-bold">pending</span>
              </div>
              <div className="flex flex-col">
                <h3 className="font-title-md text-title-md text-on-surface font-bold">Review Sekretaris</h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant">Menunggu pengecekan kelengkapan Nota Dinas.</p>
              </div>
            </div>

            {/* Step 3: Pending */}
            <div className="relative pl-8 md:pl-12 opacity-50">
              <div className="absolute -left-[17px] bg-surface-variant w-8 h-8 rounded-full border-4 border-surface-container-lowest flex items-center justify-center shadow-sm text-outline">
                <span className="material-symbols-outlined text-sm">schedule</span>
              </div>
              <div className="flex flex-col">
                <h3 className="font-title-md text-title-md text-secondary">Persetujuan Manajemen</h3>
                <p className="font-body-sm text-body-sm text-secondary">Menunggu persetujuan berjenjang dari grup terkait.</p>
              </div>
            </div>

            {/* Step 4: Pending */}
            <div className="relative pl-8 md:pl-12 opacity-50">
              <div className="absolute -left-[17px] bg-surface-variant w-8 h-8 rounded-full border-4 border-surface-container-lowest flex items-center justify-center shadow-sm text-outline">
                <span className="material-symbols-outlined text-sm">construction</span>
              </div>
              <div className="flex flex-col">
                <h3 className="font-title-md text-title-md text-secondary">Eksekusi IT Support</h3>
                <p className="font-body-sm text-body-sm text-secondary">Menunggu teknisi IT untuk memproses akses.</p>
              </div>
            </div>
            
          </div>
        </div>
        
        {/* Warning Banner if stuck */}
        <div className="mt-4 bg-[#fefce8] border border-[#fef08a] p-4 rounded-DEFAULT flex items-start gap-3">
          <span className="material-symbols-outlined text-[#ca8a04]">info</span>
          <div>
            <h4 className="font-title-md text-[#854d0e] mb-1">Sedang Menunggu Review</h4>
            <p className="font-body-sm text-[#a16207]">Tiket Anda saat ini berada dalam antrean Sekretaris. Proses ini biasanya memakan waktu 1-2 hari kerja.</p>
          </div>
        </div>

      </section>
    </main>
  );
}
