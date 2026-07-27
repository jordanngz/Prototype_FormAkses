"use client";
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function PublicNavbar() {
  const pathname = usePathname();
  
  return (
    <nav className="bg-[#F6F6F6] w-full top-0 sticky z-50 h-[80px] flex items-center border-b border-[#E5E7EB] justify-between">
      <div className="max-w-[1440px] mx-auto px-6 w-full flex items-center justify-between">
        
        {/* Brand Logo & Title */}
        <Link href="/" className="flex items-center gap-4 hover:opacity-80 transition-opacity mr-auto">
          {/* Replace with actual logo image later, using placeholder or the one user provides */}
          <img src="/lps-logo.png" alt="LPS Logo" className="w-10 h-10 object-contain" />
          <span className="font-bold text-[#374151] text-[20px] font-sans tracking-wide">FORM AKSES TI</span>
        </Link>
        
        {/* Navigation Links */}
        <ul className="hidden md:flex items-center space-x-8 absolute left-1/2 -translate-x-1/2">
          <li>
            <Link 
              href="/" 
              className={`font-semibold text-sm transition-colors ${pathname === '/' ? 'text-[#D99A00]' : 'text-[#4B5563] hover:text-[#374151]'}`}
            >
              Home
            </Link>
          </li>
          <li>
            <Link 
              href="/tracking" 
              className={`font-semibold text-sm transition-colors ${pathname === '/tracking' ? 'text-[#D99A00]' : 'text-[#4B5563] hover:text-[#374151]'}`}
            >
              Track Request
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
