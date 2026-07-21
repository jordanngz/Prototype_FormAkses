import Link from 'next/link';
import React from 'react';

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="relative w-full h-[500px] md:h-[600px] overflow-hidden flex items-center">
        {/* Background Image */}
        <div className="absolute inset-0 z-0 bg-charcoal">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img 
            alt="Corporate Building" 
            className="w-full h-full object-cover" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDnimdoPhaJAP21NeHHpAMu_Jbr4MjrzZrfaAILdE-8-aR24jVw4KAtX0lybz7VEYbzBHx9ayDdovdaeVqMfY8W4NMYyfI1RtLlzUCrtP5Mb7BcnceIGuIC2Lh_G7XRDm78qQmIezis45aQ2b3uwZyuXaWzsqTxf7Nv3TCoSOA2lQE2LAhL8Fetf9M3qrPYCVVt_rVDH-C53_HMaU1PC6ve3ljUszuKoDhtmnXOt6-BAOp7R3ko8Ks_WNNEuXL80PTqG58i3bnWpQ4" 
          />
          <div className="absolute inset-0 hero-gradient"></div>
        </div>
        <div className="relative z-10 max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop w-full">
          <div className="max-w-2xl">
            <span className="inline-block px-3 py-1 bg-primary/20 text-primary border border-primary/30 text-xs font-bold uppercase tracking-widest mb-6">
              Layanan Teknologi Informasi
            </span>
            <h1 className="font-serif text-4xl md:text-6xl text-white mb-6 leading-tight">
              Integritas &amp; Keamanan dalam Setiap Akses.
            </h1>
            <p className="text-white/80 text-lg md:text-xl font-light leading-relaxed mb-8 max-w-xl">
              Portal terpadu untuk pengelolaan otorisasi sistem informasi bagi civitas Lembaga Penjamin Simpanan.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-stack-lg">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 -mt-24 md:-mt-32 relative z-20">
          
          {/* Primary Action Card: New Request */}
          <Link 
            href="/pengajuan" 
            className="group bg-white border border-outline-variant p-8 md:p-12 shadow-xl hover:shadow-2xl hover:border-primary/50 transition-all duration-500 flex flex-col"
          >
            <div className="w-16 h-16 bg-primary text-white flex items-center justify-center mb-8 shadow-lg group-hover:scale-110 transition-transform duration-500">
              <span className="material-symbols-outlined text-3xl">add_moderator</span>
            </div>
            <h2 className="font-serif text-3xl text-charcoal mb-4 group-hover:text-primary transition-colors duration-300">
              Buat Pengajuan Baru
            </h2>
            <p className="text-secondary mb-10 leading-relaxed text-lg">
              Mulai permintaan otorisasi baru untuk sistem aplikasi, akses jaringan, atau perangkat keras pendukung operasional.
            </p>
            <div className="mt-auto inline-flex items-center text-primary font-bold text-sm uppercase tracking-widest group-hover:translate-x-2 transition-transform duration-300">
              Mulai Sekarang
              <span className="material-symbols-outlined ml-2 text-xl">arrow_right_alt</span>
            </div>
          </Link>

          {/* Secondary Action Card: Track Request */}
          <Link 
            href="/tracking" 
            className="group bg-charcoal text-white border border-charcoal p-8 md:p-12 shadow-xl hover:shadow-2xl transition-all duration-500 flex flex-col"
          >
            <div className="w-16 h-16 border border-white/30 text-white flex items-center justify-center mb-8 group-hover:bg-white/10 transition-colors duration-500">
              <span className="material-symbols-outlined text-3xl">analytics</span>
            </div>
            <h2 className="font-serif text-3xl text-white mb-4 group-hover:text-primary transition-colors duration-300">
              Lacak Status Pengajuan
            </h2>
            <p className="text-white/60 mb-10 leading-relaxed text-lg">
              Pantau perkembangan tiket dukungan Anda secara real-time atau tinjau riwayat akses yang telah disetujui sebelumnya.
            </p>
            <div className="mt-auto inline-flex items-center text-primary font-bold text-sm uppercase tracking-widest group-hover:translate-x-2 transition-transform duration-300">
              Periksa Status
              <span className="material-symbols-outlined ml-2 text-xl">arrow_right_alt</span>
            </div>
          </Link>
        </div>

        {/* Trust Badges / Info Section */}
        <div className="mt-20 pt-16 border-t border-outline-variant grid grid-cols-1 md:grid-cols-3 gap-12 text-center md:text-left">
          <div>
            <h3 className="font-serif text-xl mb-3">Keamanan Terjamin</h3>
            <p className="text-secondary text-sm leading-relaxed">
              Setiap pengajuan diproses melalui protokol keamanan berlapis sesuai standar ISO TI korporat.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-xl mb-3">Respon Cepat</h3>
            <p className="text-secondary text-sm leading-relaxed">
              SLA layanan kami memastikan setiap tiket mendapatkan penanganan maksimal dalam waktu 1x24 jam kerja.
            </p>
          </div>
          <div>
            <h3 className="font-serif text-xl mb-3">Dukungan 24/7</h3>
            <p className="text-secondary text-sm leading-relaxed">
              Pusat bantuan teknis siap melayani kendala sistem Anda kapanpun melalui kanal resmi IT Helpdesk.
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
