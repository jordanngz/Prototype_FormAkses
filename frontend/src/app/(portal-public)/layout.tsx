import Link from 'next/link';
import React from 'react';

export default function PortalPublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* TopNavBar */}
      <nav className="bg-white/95 backdrop-blur-md w-full top-0 sticky z-50 border-b border-outline-variant shadow-sm">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex justify-between items-center h-20">
          
          {/* Brand Logo */}
          <Link href="/" className="font-serif text-2xl md:text-3xl text-charcoal flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="text-primary font-bold">LPS</span>
            <span className="font-light tracking-tight border-l border-outline pl-3 ml-1 text-xl md:text-2xl uppercase">Portal Akses</span>
          </Link>
          
          {/* Navigation Links */}
          <ul className="hidden md:flex space-x-gutter items-center h-full">
            <li className="h-full flex items-center">
              <Link href="/" className="text-charcoal border-b-2 border-primary font-semibold hover:text-primary transition-all h-full flex items-center px-4">
                Beranda
              </Link>
            </li>
            <li className="h-full flex items-center">
              <Link href="/tracking" className="text-secondary font-medium hover:text-primary transition-all h-full flex items-center px-4">
                Lacak Pengajuan
              </Link>
            </li>
          </ul>
        </div>
      </nav>

      {/* Main Content Area */}
      {children}

      {/* Footer */}
      <footer className="w-full bg-surface-container-low border-t border-outline-variant py-12 mt-auto">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <span className="font-serif text-lg font-bold text-charcoal">LPS</span>
            <span className="text-secondary text-sm">© 2026 Lembaga Penjamin Simpanan. Technical Services Unit.</span>
          </div>
          <div className="flex gap-8">
            <Link href="#" className="text-xs font-bold text-secondary hover:text-primary uppercase tracking-widest transition-colors">Panduan Pengguna</Link>
            <Link href="#" className="text-xs font-bold text-secondary hover:text-primary uppercase tracking-widest transition-colors">Kebijakan Privasi</Link>
            <Link href="#" className="text-xs font-bold text-secondary hover:text-primary uppercase tracking-widest transition-colors">Hubungi Kami</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
