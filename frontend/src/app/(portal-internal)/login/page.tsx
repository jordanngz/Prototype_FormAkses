"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  React.useEffect(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(false);
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        throw new Error('Login failed');
      }

      const data = await response.json();

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      const role = data.user.role;
      if (role === 'Sekretaris') {
        router.push('/sekretaris');
      } else if (role === 'DirekturGroupUnitKerja' || role === 'DirekturEksekutifUnitKerja' || role === 'DirekturGroupSDM' || role === 'KadivOpsTI' || role === 'DirekturGroupPOT' || role === 'dg' || role === 'DGKhusus') {
        router.push('/direktur');
      } else if (role === 'AppSupport') {
        router.push('/it-support');
      } else {
        router.push('/');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex font-sans text-gray-800 bg-[#F9FAFB] lg:bg-white relative">
      {/* Mobile Background */}
      <div className="absolute inset-0 z-0 lg:hidden pointer-events-none">
        <Image src="/LPS-login.png" alt="Bg" fill className="object-cover opacity-[0.03]" />
      </div>

      {/* Left Pane - Background Image */}
      <section className="relative hidden lg:flex w-1/2 min-h-screen ">
        <div className=" " />
        <Image 
          src="/LPS-login.png" 
          alt="LPS Building" 
          fill 
          className="object-cover object-center" 
          priority
        />

        <div className="absolute bottom-8 left-8 z-20 text-white/70 text-xs font-medium tracking-wide">
          © 2024 Lembaga Penjamin Simpanan • V 4.2.1-SECURE
        </div>
      </section>

      {/* Right Pane - Login Form */}
      <section className="flex-1 flex flex-col justify-center items-center px-4 sm:px-8 md:px-16 lg:px-24 xl:px-32 relative py-8 lg:py-0 z-10">
        <div className="w-full max-w-[460px] bg-white p-6 sm:p-10 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] lg:shadow-none lg:p-0 lg:bg-transparent border border-gray-100 lg:border-none">
          {/* Header */}
          <div className="flex items-center gap-3 mb-10">
             <Image src="/lps-logo.png" alt="LPS" width={40} height={40} className="w-10 h-10 object-contain drop-shadow-sm" />
             <span className="text-gray-500 font-semibold tracking-[0.05em] text-sm uppercase">Management System</span>
          </div>

          <div className="mb-10">
            <h1 className="text-[32px] leading-tight font-bold text-gray-800 mb-2 font-serif text-[#2C3E50]">Selamat Datang di Portal Admin</h1>
            <p className="text-gray-500 text-[15px]">Silakan masuk menggunakan akun administratif Anda</p>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 mb-6 text-sm text-red-700 flex items-center">
              <span className="material-symbols-outlined align-middle mr-2 text-red-500">error</span>
              Username atau password salah. Silakan coba lagi.
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">Username / NIK</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center">
                  <span className="material-symbols-outlined text-[20px]">person</span>
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan NIK atau Username"
                  className="w-full bg-[#FAF8F5] border border-gray-200 rounded-lg py-3.5 pl-12 pr-4 text-[15px] text-gray-800 focus:outline-none focus:border-[#96742B] focus:ring-1 focus:ring-[#96742B] transition-colors placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-gray-700 uppercase tracking-wider">Password</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 flex items-center">
                  <span className="material-symbols-outlined text-[20px]">lock</span>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-[#FAF8F5] border border-gray-200 rounded-lg py-3.5 pl-12 pr-12 text-[15px] text-gray-800 focus:outline-none focus:border-[#96742B] focus:ring-1 focus:ring-[#96742B] transition-colors placeholder:text-gray-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none flex items-center"
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  <span className="material-symbols-outlined text-[20px]">{showPassword ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2.5 cursor-pointer group">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded border-gray-300 text-[#8C6B28] focus:ring-[#8C6B28] transition-colors cursor-pointer" 
                />
                <span className="text-[14px] text-gray-500 group-hover:text-gray-700 transition-colors">Ingat Saya</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#8A6A27] hover:bg-[#725720] text-white font-semibold rounded-lg py-3.5 px-4 flex items-center justify-center gap-2 transition-colors duration-200 mt-2 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed text-[15px] tracking-wide"
            >
              {loading ? 'Memuat...' : 'MASUK KE DASHBOARD'}
              <span className="material-symbols-outlined text-[20px]">login</span>
            </button>
          </form>

          <hr className="my-10 border-gray-100" />

          <div className="flex flex-col sm:flex-row items-center gap-3 text-gray-400 text-[12px] mb-8 text-center sm:text-left">
            <span className="material-symbols-outlined text-[18px]">gpp_good</span>
            <span>Sistem terenkripsi end-to-end dengan protokol keamanan perbankan.</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-0 text-[13px] text-gray-500 font-medium">
            <Link href="#" className="hover:text-gray-800 transition-colors">Bantuan IT</Link>
            <Link href="#" className="hover:text-gray-800 transition-colors">Panduan Pengguna</Link>
            <Link href="#" className="hover:text-gray-800 transition-colors">Kebijakan Privasi</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

