"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface QueueItem {
  kodePengajuan: string;
  requester: string;
  tanggalPengajuan: string;
  tipeLayanan: string;
  deskripsi: string;
}

export default function SekretarisPortal() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [activeItem, setActiveItem] = useState<QueueItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQueue = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions/queue/secretary`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (res.ok) {
          const data = await res.json();
          setQueue(data);
        }
      } catch (e) {
        console.error("Failed to fetch queue", e);
      } finally {
        setLoading(false);
      }
    };
    fetchQueue();
  }, []);

  const handleAction = async (status: 'APPROVED' | 'REJECTED') => {
    if (!activeItem) return;
    
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/approvals/${activeItem.kodePengajuan}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status, catatan: status === 'REJECTED' ? 'Ditolak Sekretaris' : '' })
      });

      if (res.ok) {
        setQueue(queue.filter(q => q.kodePengajuan !== activeItem.kodePengajuan));
        setActiveItem(null);
        alert(`Pengajuan ${activeItem.kodePengajuan} berhasil di-${status === 'APPROVED' ? 'TERUSKAN' : 'TOLAK'}.`);
      } else {
        alert('Gagal memproses pengajuan.');
      }
    } catch (e) {
      console.error(e);
      alert('Terjadi kesalahan jaringan.');
    }
  };

  return (
    <div className="flex flex-col flex-1 h-screen overflow-hidden">
      {/* Header */}
      <header className="bg-card border-b border-outline px-8 py-5 flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-3xl">admin_panel_settings</span>
          <div>
            <h1 className="font-heading text-2xl font-bold text-foreground">Sekretaris Portal</h1>
            <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">Review Nota Dinas</p>
          </div>
        </div>
        <Link href="/login" className="flex items-center gap-2 px-4 py-2 bg-background border border-outline rounded-md text-sm font-bold text-muted-foreground hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-lg">logout</span> Logout
        </Link>
      </header>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar: Queue List */}
        <div className="w-1/3 bg-background border-r border-outline flex flex-col z-0">
          <div className="p-6 border-b border-outline bg-card">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <span className="material-symbols-outlined text-primary">inbox</span> 
              Antrean Masuk ({queue.length})
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {loading ? (
              <div className="text-center p-8 text-muted-foreground animate-pulse">Memuat antrean...</div>
            ) : queue.length === 0 ? (
              <div className="text-center p-8 text-muted-foreground">Tidak ada antrean saat ini.</div>
            ) : (
              queue.map((item) => (
                <div 
                  key={item.kodePengajuan}
                  onClick={() => setActiveItem(item)}
                  className={`p-5 rounded-lg border cursor-pointer transition-all ${
                    activeItem?.kodePengajuan === item.kodePengajuan 
                      ? 'bg-card border-primary shadow-[0_4px_12px_-2px_rgba(212,154,0,0.15)] scale-[1.02]' 
                      : 'bg-card/50 border-outline hover:border-primary/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-primary bg-primary/10 px-2 py-1 rounded-sm">
                      {item.kodePengajuan}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.tanggalPengajuan).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-lg mt-2">{item.requester}</h3>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-1">{item.tipeLayanan}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Content: Detail View */}
        <div className="w-2/3 bg-card flex flex-col relative z-0">
          {activeItem ? (
            <div className="flex flex-col h-full">
              <div className="p-10 flex-1 overflow-y-auto">
                <div className="flex items-center gap-3 mb-8">
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold uppercase tracking-widest rounded-sm border border-yellow-200">
                    Menunggu Review
                  </span>
                </div>
                
                <h2 className="font-heading text-4xl font-bold mb-8">{activeItem.kodePengajuan}</h2>
                
                <div className="grid grid-cols-2 gap-8 mb-10">
                  <div className="bg-background border border-outline p-6 rounded-lg">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Pemohon</p>
                    <p className="font-bold text-xl">{activeItem.requester}</p>
                  </div>
                  <div className="bg-background border border-outline p-6 rounded-lg">
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Tanggal Pengajuan</p>
                    <p className="font-bold text-xl">
                      {new Date(activeItem.tanggalPengajuan).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>

                <div className="mb-10">
                  <h3 className="font-heading text-2xl font-bold mb-4 border-b border-outline pb-2">Detail Layanan</h3>
                  <div className="bg-background border border-outline p-6 rounded-lg">
                    <p className="text-sm font-bold text-primary uppercase tracking-widest mb-1">{activeItem.tipeLayanan}</p>
                    <p className="text-foreground leading-relaxed">{activeItem.deskripsi}</p>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading text-2xl font-bold mb-4 border-b border-outline pb-2">Dokumen Nota Dinas</h3>
                  <div className="border-2 border-dashed border-outline bg-background/50 rounded-lg p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-background transition-colors">
                    <span className="material-symbols-outlined text-5xl text-muted-foreground mb-2">picture_as_pdf</span>
                    <p className="font-bold">ND_Permintaan_Akses.pdf</p>
                    <p className="text-sm text-muted-foreground">Klik untuk mengunduh / melihat dokumen</p>
                  </div>
                </div>
              </div>

              {/* Action Bar */}
              <div className="p-6 border-t border-outline bg-background flex gap-4">
                <button 
                  onClick={() => handleAction('REJECTED')}
                  className="flex-1 py-4 border-2 border-destructive text-destructive font-bold uppercase tracking-widest rounded-md hover:bg-destructive hover:text-white transition-all flex justify-center items-center gap-2"
                >
                  <span className="material-symbols-outlined">cancel</span> Tolak
                </button>
                <button 
                  onClick={() => handleAction('APPROVED')}
                  className="flex-1 py-4 bg-primary text-white font-bold uppercase tracking-widest rounded-md hover:bg-[#b88500] shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2"
                >
                  Teruskan ke Direktur <span className="material-symbols-outlined">forward</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col h-full items-center justify-center text-muted-foreground">
              <div className="w-24 h-24 bg-background border border-outline rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-4xl text-outline">description</span>
              </div>
              <p className="font-heading text-xl">Tidak ada dokumen terpilih</p>
              <p className="text-sm mt-2">Pilih tiket pengajuan dari antrean di sebelah kiri.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
