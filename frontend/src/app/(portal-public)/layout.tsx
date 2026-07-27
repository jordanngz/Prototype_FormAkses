import Link from 'next/link';
import PublicNavbar from '@/components/PublicNavbar';
import React from 'react';

export default function PortalPublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-white">
      {/* TopNavBar */}
      <PublicNavbar />


      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-surface">
        {children}
      </div>

      {/* Footer */}
      <footer className="w-full bg-[#f9fafb] border-t border-gray-200 py-10 mt-auto">
        <div className="max-w-[1440px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#4a4a4a] text-lg">LPS</span>
            <span className="text-[#6c757d] text-sm">© 2024 Lembaga Penjamin Simpanan. Technical Services Unit.</span>
          </div>
          <div className="flex gap-8">
            <Link href="#" className="text-xs font-bold text-[#6c757d] hover:text-[#4a4a4a] uppercase tracking-widest transition-colors">Panduan Pengguna</Link>
            <Link href="#" className="text-xs font-bold text-[#6c757d] hover:text-[#4a4a4a] uppercase tracking-widest transition-colors">Kebijakan Privasi</Link>
            <Link href="#" className="text-xs font-bold text-[#6c757d] hover:text-[#4a4a4a] uppercase tracking-widest transition-colors">Hubungi Kami</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
