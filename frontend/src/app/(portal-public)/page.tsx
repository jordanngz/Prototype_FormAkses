import Link from 'next/link';
import React from 'react';

export default function Home() {
  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop pt-stack-lg pb-stack-lg flex flex-col items-center justify-center min-h-[calc(100vh-128px)]">
      {/* Hero Section */}
      <div className="text-center max-w-2xl mx-auto mb-stack-lg mt-8">
        <h1 className="font-display-lg text-display-lg text-on-surface mb-stack-sm tracking-tight">
          Portal Pengajuan Akses TI
        </h1>
        <p className="font-body-lg text-body-lg text-secondary">
          Layanan mandiri untuk pengajuan dan pelacakan akses sistem informasi perusahaan.
        </p>
      </div>

      {/* CTA Cards (Bento-style layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md w-full max-w-4xl mx-auto">
        
        {/* Primary Action Card */}
        <Link 
          href="/pengajuan" 
          className="group relative overflow-hidden bg-surface-container-lowest border border-outline-variant rounded-DEFAULT p-stack-md flex flex-col items-start transition-all duration-300 hover:shadow-[0px_4px_20px_rgba(0,0,0,0.04)] hover:border-primary-container"
        >
          <div className="w-12 h-12 bg-primary-container text-on-primary-container rounded-DEFAULT flex items-center justify-center mb-stack-md">
            <span className="material-symbols-outlined text-2xl">description</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg-mobile text-on-surface mb-2 group-hover:text-primary-container transition-colors">
            Buat Pengajuan Baru
          </h2>
          <p className="text-secondary mb-stack-md flex-grow font-body-sm text-body-sm">
            Ajukan permintaan untuk akses ke sistem baru, perangkat keras, atau perangkat lunak.
          </p>
          <div className="mt-auto font-label-md text-label-md text-primary-container flex items-center uppercase tracking-wider">
            Mulai Pengajuan
            <span className="material-symbols-outlined ml-1 text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </div>
        </Link>

        {/* Secondary Action Card */}
        <Link 
          href="/tracking" 
          className="group relative overflow-hidden bg-transparent border border-outline rounded-DEFAULT p-stack-md flex flex-col items-start transition-all duration-300 hover:bg-surface-container-lowest hover:border-primary"
        >
          <div className="w-12 h-12 border border-outline text-on-surface rounded-DEFAULT flex items-center justify-center mb-stack-md">
            <span className="material-symbols-outlined text-2xl">search</span>
          </div>
          <h2 className="font-headline-lg text-headline-lg-mobile text-on-surface mb-2 group-hover:text-primary transition-colors">
            Lacak Status Pengajuan
          </h2>
          <p className="text-secondary mb-stack-md flex-grow font-body-sm text-body-sm">
            Periksa status permintaan dukungan Anda saat ini atau lihat riwayat tiket sebelumnya.
          </p>
          <div className="mt-auto font-label-md text-label-md text-on-surface flex items-center uppercase tracking-wider group-hover:text-primary transition-colors">
            Cari Tiket
            <span className="material-symbols-outlined ml-1 text-sm group-hover:translate-x-1 transition-transform">arrow_forward</span>
          </div>
        </Link>

      </div>
    </main>
  );
}
