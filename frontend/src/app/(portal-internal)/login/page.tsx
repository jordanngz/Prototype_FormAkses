"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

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
      } else if (role === 'DirekturGroupUnitKerja' || role === 'DirekturEksekutifUnitKerja' || role === 'DirekturGroupSDM' || role === 'KadivOpsTI' || role === 'DirekturGroupPOT') {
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
    <main className="min-h-screen bg-[#FFF8F3] flex items-center justify-center px-6 py-10">
      <div className="relative flex w-full max-w-[1440px] min-h-[900px] overflow-hidden rounded-[32px] shadow-[0_20px_60px_rgba(0,0,0,0.08)]">
        <section className="relative hidden xl:flex w-[960px] min-h-full bg-cover bg-center bg-[linear-gradient(180deg,rgba(0,0,0,0.15),rgba(0,0,0,0.15)),url('/window.svg')] bg-[#D99A00]/10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.85),transparent_45%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.18),transparent_30%)]" />
          <div className="relative z-10 flex h-full flex-col justify-between p-12">
            <div className="max-w-[496px] rounded-[28px] bg-black/10 p-8 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-[40px] text-white">verified_user</span>
                <h1 className="text-[48px] font-semibold leading-[63px] text-white">LPS Akses TI</h1>
              </div>
              <p className="mt-6 max-w-[448px] text-[18px] leading-6 text-white/90">
                Sistem manajemen otorisasi dan akses teknologi informasi terintegrasi untuk Lembaga Penjamin Simpanan.
              </p>
            </div>
            <div className="mt-auto max-w-[496px] rounded-[28px] bg-white/10 p-8 backdrop-blur-sm">
              <div className="flex flex-col gap-3 text-white/85">
                <p className="text-[18px] font-semibold">Keamanan dan pengalaman terintegrasi.</p>
                <p className="text-[16px] leading-6 text-white/70">
                  LPS Akses TI membantu memastikan kontrol akses yang modern, aman, dan mudah dikelola untuk seluruh unit kerja.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-1 items-center justify-center bg-[#FFF8F3] px-8 py-12">
          <div className="w-full max-w-[432px] flex flex-col gap-8">
            <header className="flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 items-center justify-center rounded-[24px] bg-[#D99A00] text-white shadow-sm">
                  <span className="material-symbols-outlined text-[42px]">account_balance</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[24px] font-extrabold text-[#7D5700]">LPS</span>
                  <span className="text-[12px] font-medium uppercase tracking-[0.18em] text-[#504534]">Management System</span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-[24px] font-semibold leading-[31px] text-[#201B12]">Selamat Datang di LPS Akses TI</h2>
                <p className="text-[16px] leading-[19px] text-[#504534]">Silakan masuk menggunakan akun korporat Anda</p>
              </div>
            </header>

            {error && (
              <div className="rounded-[16px] bg-[#FFE6E0] border border-[#FFB4AB] px-4 py-3 text-sm text-[#7A271A]">
                <span className="material-symbols-outlined align-middle mr-2">error</span>
                Username atau password salah. Pastikan akun terdaftar.
              </div>
            )}

            <form onSubmit={handleLogin} className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[16px] font-medium text-[#504534]">Username / NIK</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#504534]">person</span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan NIK atau Username"
                    className="w-full rounded-[16px] border border-[#D5C4AD] bg-white px-12 py-3 text-[16px] text-[#201B12] outline-none transition focus:border-[#7D5700]"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-[16px] font-medium text-[#504534]">Password</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#504534]">lock</span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-[16px] border border-[#D5C4AD] bg-white px-12 py-3 pr-14 text-[16px] text-[#201B12] outline-none transition focus:border-[#7D5700]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#504534]"
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    <span className="material-symbols-outlined">{showPassword ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-[16px] text-[#504534]">
                <label className="flex items-center gap-2">
                  <input type="checkbox" className="h-4 w-4 rounded-[4px] border border-[#D5C4AD] bg-white text-[#7D5700] focus:ring-2 focus:ring-[#D99A00]" />
                  Remember Me
                </label>

              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-[16px] bg-[#7D5700] px-4 py-3 text-[16px] font-semibold text-white shadow-sm transition hover:bg-[#6f5100] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? 'Memuat...' : 'Masuk Ke Sistem'}
                <span className="material-symbols-outlined text-[20px]">login</span>
              </button>
            </form>

            <div className="border-t border-white/80 pt-8">
              <div className="flex items-center gap-2 text-[16px] text-[#504534]">
                <span className="material-symbols-outlined text-[18px]">shield</span>
                <p>Keamanan data Anda adalah prioritas kami.</p>
              </div>

              <div className="mt-6 flex flex-wrap gap-4 text-[16px] text-[#504534]">
                <Link href="#" className="hover:text-[#7D5700]">
                  Bantuan IT
                </Link>
                <Link href="#" className="hover:text-[#7D5700]">
                  Panduan Pengguna
                </Link>
                <Link href="#" className="hover:text-[#7D5700]">
                  Kebijakan Privasi
                </Link>
              </div>

              <p className="mt-8 text-[16px] text-[#837561]">© 2024 Lembaga Penjamin Simpanan</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
