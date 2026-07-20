"use client";

import React, { useState } from 'react';
import Link from 'next/link';

export default function SuccessModal({ onClose }: { onClose?: () => void }) {
  const [toastVisible, setToastVisible] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText("REQ-2026-ABCX").then(() => {
      setToastVisible(true);
      setTimeout(() => {
        setToastVisible(false);
      }, 2000);
    });
  };

  return (
    <div className="fixed inset-0 bg-inverse-surface/80 backdrop-blur-sm z-50 transition-opacity duration-300 flex items-center justify-center">
      <div className="relative bg-surface-container-lowest w-full max-w-md mx-margin-mobile md:mx-auto border border-outline-variant shadow-lg p-12 rounded-xl flex flex-col items-center text-center transform transition-transform duration-300 scale-100 opacity-100">
        
        {/* Success Icon */}
        <div className="mb-stack-md">
          <div className="w-16 h-16 rounded-full border-2 border-primary flex items-center justify-center bg-surface-container-lowest">
            <span className="material-symbols-outlined text-primary text-3xl font-bold">done</span>
          </div>
        </div>
        
        {/* Headline */}
        <h2 className="font-headline-lg text-headline-lg text-on-surface mb-stack-sm tracking-tight">
          Pengajuan Berhasil Dikirim!
        </h2>
        
        {/* Subtext */}
        <p className="font-body-lg text-body-lg text-on-surface-variant mb-stack-lg px-2">
          Permintaan dukungan TI Anda telah dicatat. Harap simpan kode referensi di bawah ini untuk pelacakan.
        </p>
        
        {/* Reference Code Card */}
        <div className="w-full bg-surface-container-low py-stack-md px-gutter border border-outline-variant rounded-lg mb-stack-lg flex flex-col items-center">
          <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-widest mb-2 block">
            Kode Referensi
          </span>
          <span className="font-display-lg text-display-lg text-primary font-bold tracking-tight text-3xl">
            REQ-2026-ABCX
          </span>
        </div>
        
        {/* Actions */}
        <div className="w-full flex flex-col gap-4">
          <button 
            onClick={copyToClipboard}
            className="w-full bg-primary text-on-primary font-title-md text-title-md py-3 px-6 rounded-DEFAULT flex items-center justify-center gap-2 hover:bg-surface-tint transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer shadow-sm"
          >
            <span className="material-symbols-outlined text-lg">content_copy</span>
            Salin Kode
          </button>
          
          <Link 
            href="/"
            className="w-full bg-transparent text-on-surface font-title-md text-title-md py-3 px-6 border border-outline rounded-DEFAULT hover:bg-surface-container-low transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer"
          >
            Kembali ke Beranda
          </Link>
        </div>
        
        {/* Toast Notification */}
        <div className={`absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-inverse-surface text-inverse-on-surface font-label-md text-label-md py-2 px-4 rounded shadow-md transition-opacity duration-300 pointer-events-none ${toastVisible ? 'opacity-100' : 'opacity-0'}`}>
          Kode disalin!
        </div>
      </div>
    </div>
  );
}
