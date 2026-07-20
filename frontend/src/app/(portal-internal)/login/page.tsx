"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'it' && password === 'admin') {
      router.push('/it-support');
    } else {
      setError(true);
    }
  };

  return (
    <main className="flex-1 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-surface-container-lowest p-8 border border-outline-variant rounded-xl shadow-lg flex flex-col gap-6">
        
        <div className="text-center">
          <h1 className="font-headline-lg text-primary text-3xl mb-2">Portal Internal</h1>
          <p className="font-body-sm text-secondary">Masuk ke sistem manajemen dan dukungan TI</p>
        </div>

        {error && (
          <div className="bg-error-container border border-[#ffb4ab] text-on-error-container p-3 rounded-DEFAULT flex gap-2 items-center text-sm">
            <span className="material-symbols-outlined text-error text-lg">error</span>
            Username atau password salah. Coba (it / admin).
          </div>
        )}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="font-label-md uppercase tracking-wider text-on-surface-variant">Username</label>
            <input 
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border-2 border-outline-variant rounded-DEFAULT p-3 focus:border-primary focus:outline-none transition-colors"
              placeholder="Masukkan username"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="font-label-md uppercase tracking-wider text-on-surface-variant">Password</label>
            <input 
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border-2 border-outline-variant rounded-DEFAULT p-3 focus:border-primary focus:outline-none transition-colors"
              placeholder="••••••••"
            />
          </div>

          <button type="submit" className="w-full bg-primary text-on-primary py-3 rounded-DEFAULT font-label-md uppercase tracking-wider mt-4 hover:bg-surface-tint shadow-sm transition-colors cursor-pointer">
            Masuk
          </button>
        </form>

        <div className="text-center mt-4 pt-4 border-t border-outline-variant">
          <Link href="/" className="text-secondary hover:text-primary transition-colors text-sm font-label-md uppercase">
            &larr; Kembali ke Portal Publik
          </Link>
        </div>
      </div>
    </main>
  );
}
