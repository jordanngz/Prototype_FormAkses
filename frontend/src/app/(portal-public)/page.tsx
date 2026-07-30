import Link from 'next/link';
import React from 'react';

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative w-full h-[450px] sm:h-[500px] md:h-[600px] flex items-center bg-[#4a6b8c]">
        {/* Background Image overlay (using blueish color to simulate the mockup's overlay) */}
        <div className="absolute inset-0 z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            alt="Corporate Building" 
            className="w-full h-full object-cover opacity-60 mix-blend-multiply" 
            src="/lps.webp" 
          />
          {/* Watermark Logo */}
          <div className="absolute top-4 left-4 sm:top-10 sm:left-10 opacity-20 pointer-events-none w-32 h-32 sm:w-64 sm:h-64">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lps-logo.png" alt="LPS Watermark" className="w-full h-full object-contain" />
          </div>
        </div>
        
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-6 w-full">
          <div className="max-w-2xl text-center md:text-left mt-8 sm:mt-0">
            <span className="inline-block px-3 py-1 bg-[#d49a00]/20 text-[#d49a00] border border-[#d49a00]/50 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6">
              Layanan Teknologi Informasi
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white mb-4 sm:mb-6 leading-tight">
              Integritas &amp; Keamanan<br/>dalam Setiap Akses.
            </h1>
            <p className="text-white/80 text-base sm:text-lg md:text-xl font-light leading-relaxed mb-6 sm:mb-8 max-w-xl mx-auto md:mx-0">
              Portal terpadu untuk pengelolaan otorisasi sistem informasi bagi civitas Lembaga Penjamin Simpanan.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-[1440px] mx-auto px-4 sm:px-6 pb-20 bg-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 relative z-20 -mt-12 sm:-mt-24 bg-transparent">
          
          {/* Primary Action Card: New Request */}
          <div className="bg-white p-6 sm:p-12 flex flex-col items-center md:items-start text-center md:text-left border border-gray-100 shadow-xl">
            <div className="w-12 h-12 bg-[#d49a00] text-white flex items-center justify-center mb-6 sm:mb-8 rounded-md sm:rounded-none">
              <span className="material-symbols-outlined text-2xl">security</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#1a1a1a] mb-3 sm:mb-4">
              Buat Pengajuan Baru
            </h2>
            <p className="text-[#6c757d] mb-8 sm:mb-10 leading-relaxed text-base sm:text-lg">
              Mulai permintaan otorisasi baru untuk sistem aplikasi, akses jaringan, atau perangkat keras pendukung operasional.
            </p>
            <Link 
              href="/pengajuan" 
              className="mt-auto inline-flex items-center justify-center text-[#d49a00] font-bold text-sm uppercase tracking-widest hover:translate-x-2 transition-transform duration-300 w-full sm:w-auto"
            >
              Mulai Sekarang
              <span className="material-symbols-outlined ml-2 text-xl">arrow_forward</span>
            </Link>
          </div>

          {/* Secondary Action Card: Track Request */}
          <div className="bg-[#1a1a1a] p-6 sm:p-12 flex flex-col items-center md:items-start text-center md:text-left border border-[#1a1a1a] shadow-xl">
            <div className="w-12 h-12 border border-white/20 text-white flex items-center justify-center mb-6 sm:mb-8 rounded-md sm:rounded-none">
              <span className="material-symbols-outlined text-2xl">insert_chart</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl text-white mb-3 sm:mb-4">
              Lacak Status Pengajuan
            </h2>
            <p className="text-white/60 mb-8 sm:mb-10 leading-relaxed text-base sm:text-lg">
              Pantau perkembangan tiket dukungan Anda secara real-time atau tinjau riwayat akses yang telah disetujui sebelumnya.
            </p>
            <Link 
              href="/tracking" 
              className="mt-auto inline-flex items-center justify-center text-[#d49a00] font-bold text-sm uppercase tracking-widest hover:translate-x-2 transition-transform duration-300 w-full sm:w-auto"
            >
              Periksa Status
              <span className="material-symbols-outlined ml-2 text-xl">arrow_forward</span>
            </Link>
          </div>
        </div>

        {/* Trust Badges / Info Section */}
        <div className="mt-12 sm:mt-20 pt-10 sm:pt-16 border-t border-gray-200 bg-white grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12 text-center md:text-left">
          <div>
            <h3 className="font-serif text-[#1a1a1a] text-lg sm:text-xl mb-2 sm:mb-3">Keamanan Terjamin</h3>
            <p className="text-[#6c757d] text-sm leading-relaxed">
              Setiap pengajuan diproses melalui protokol keamanan berlapis sesuai standar ISO TI korporat.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-[#1a1a1a] text-lg sm:text-xl mb-2 sm:mb-3">Respon Cepat</h3>
            <p className="text-[#6c757d] text-sm leading-relaxed">
              SLA layanan kami memastikan setiap tiket mendapatkan penanganan maksimal dalam waktu 1x24 jam kerja.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-[#1a1a1a] text-lg sm:text-xl mb-2 sm:mb-3">Dukungan 24/7</h3>
            <p className="text-[#6c757d] text-sm leading-relaxed">
              Pusat bantuan teknis siap melayani kendala sistem Anda kapanpun melalui kanal resmi IT Helpdesk.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
