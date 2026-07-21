"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface TicketItem {
  kodePengajuan: string;
  requester: string;
  tanggalPengajuan: string;
  tipeLayanan: string;
  deskripsi: string;
}

export default function ItSupportPortal() {
  const [queue, setQueue] = useState<TicketItem[]>([]);
  const [activeItem, setActiveItem] = useState<TicketItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [executionNote, setExecutionNote] = useState("");

  useEffect(() => {
    const fetchQueue = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/tickets/queue`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!res.ok) {
          console.error('Failed to fetch IT queue', res.status);
          return;
        }

        const data = await res.json();
        setQueue(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
  }, []);

  const handleResolve = async () => {
    if (!activeItem) return;
    if (!executionNote) {
      alert("Catatan eksekusi wajib diisi!");
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert("Sesi anda telah habis, silakan login kembali.");
      return;
    }

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/tickets/${activeItem.kodePengajuan}/resolve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          CatatanEksekusi: executionNote
        })
      });

      if (!res.ok) {
        alert("Gagal menyimpan hasil eksekusi.");
        return;
      }

      // Optimistic UI update
      const previousQueue = [...queue];
      const newQueue = queue.filter(q => q.kodePengajuan !== activeItem.kodePengajuan);
      setQueue(newQueue);
      
      alert(`Tiket ${activeItem.kodePengajuan} berhasil diselesaikan!`);
      
      // Auto select next ticket
      if (newQueue.length > 0) {
        setActiveItem(newQueue[0]);
      } else {
        setActiveItem(null);
      }
      setExecutionNote("");
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    }
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* Header */}
      <header className="bg-card border-b border-outline px-6 py-4 flex justify-between items-center shadow-sm z-10 shrink-0">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary text-3xl">terminal</span>
          <div>
            <h1 className="font-heading text-xl font-bold text-foreground">IT Support Workspace</h1>
            <p className="text-muted-foreground text-xs font-bold uppercase tracking-widest">Eksekusi Tiket</p>
          </div>
        </div>
        <Link href="/login" className="flex items-center gap-2 px-4 py-2 bg-background border border-outline rounded-md text-sm font-bold text-muted-foreground hover:text-primary transition-colors">
          <span className="material-symbols-outlined text-lg">logout</span> Logout
        </Link>
      </header>

      {/* Split Screen Layout */}
      <div className="flex flex-1 overflow-hidden">
        
        {/* Left Sidebar: Master List */}
        <aside className="w-[30%] bg-card border-r border-outline flex flex-col z-0">
          <div className="p-4 border-b border-outline bg-background/50">
            <h2 className="font-bold flex items-center gap-2 text-sm uppercase tracking-widest text-muted-foreground">
              Antrean Eksekusi ({queue.length})
            </h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center text-muted-foreground animate-pulse">Memuat tiket...</div>
            ) : queue.length === 0 ? (
              <div className="p-10 text-center text-muted-foreground">
                <span className="material-symbols-outlined text-4xl mb-2">done_all</span>
                <p>Semua tiket telah dieksekusi.</p>
              </div>
            ) : (
              <div className="divide-y divide-outline">
                {queue.map((item) => (
                  <div 
                    key={item.kodePengajuan}
                    onClick={() => setActiveItem(item)}
                    className={`p-4 cursor-pointer transition-colors ${
                      activeItem?.kodePengajuan === item.kodePengajuan 
                        ? 'bg-primary/5 border-l-4 border-l-primary' 
                        : 'bg-card hover:bg-background border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-bold font-mono">{item.kodePengajuan}</span>
                      <span className="text-xs text-muted-foreground px-2 py-0.5 bg-background rounded-full border border-outline">
                        Disetujui Direksi
                      </span>
                    </div>
                    <h3 className="font-bold text-sm mb-1">{item.tipeLayanan}</h3>
                    <p className="text-xs text-muted-foreground">{item.requester}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* Right Content: Detail & Execution Work Area */}
        <main className="flex-1 bg-background flex flex-col relative z-0 overflow-y-auto">
          {activeItem ? (
            <div className="p-8 max-w-4xl mx-auto w-full">
              
              {/* Request Summary Info */}
              <div className="bg-card border border-outline rounded-xl p-6 shadow-sm mb-8">
                <div className="flex items-center gap-2 mb-4 text-green-600">
                  <span className="material-symbols-outlined">verified_user</span>
                  <span className="text-xs font-bold uppercase tracking-widest">Approved for Execution</span>
                </div>
                <h2 className="font-heading text-3xl font-bold mb-2">{activeItem.tipeLayanan}</h2>
                <p className="text-muted-foreground mb-6 font-mono text-sm">{activeItem.kodePengajuan}</p>
                
                <div className="grid grid-cols-2 gap-4 border-t border-outline pt-6">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Pemohon</p>
                    <p className="font-medium">{activeItem.requester}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Tgl Pengajuan</p>
                    <p className="font-medium">{new Date(activeItem.tanggalPengajuan).toLocaleString('id-ID')}</p>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-background rounded-lg border border-outline">
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-2">Deskripsi Kebutuhan</p>
                  <p className="text-sm leading-relaxed">{activeItem.deskripsi}</p>
                </div>
              </div>

              {/* Execution Work Area Form */}
              <div className="bg-card border border-primary/30 rounded-xl p-6 shadow-md relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
                <h3 className="font-heading text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">engineering</span>
                  Ruang Eksekusi IT
                </h3>

                <div className="mb-6">
                  <label className="block text-sm font-bold mb-2">Catatan Eksekusi *</label>
                  <p className="text-xs text-muted-foreground mb-3">Tuliskan kredensial awal (jangan tulis password sensitif), IP address, User ID, atau keterangan konfigurasi yang telah dilakukan.</p>
                  <textarea 
                    className="w-full bg-background border border-outline rounded-lg p-4 focus:border-primary outline-none min-h-[150px] font-mono text-sm"
                    placeholder="Contoh: User ID 'johndoe' telah di-create di Active Directory. Assigned IP: 10.0.1.45."
                    value={executionNote}
                    onChange={(e) => setExecutionNote(e.target.value)}
                  ></textarea>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold mb-2">Unggah Bukti (Opsional)</label>
                  <div className="border-2 border-dashed border-outline bg-background hover:bg-card hover:border-primary transition-colors rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer text-center">
                    <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">cloud_upload</span>
                    <p className="font-bold text-sm">Drag & drop file bukti (Screenshot / PDF) di sini</p>
                    <p className="text-xs text-muted-foreground mt-1">atau klik untuk memilih file</p>
                  </div>
                </div>

                <button 
                  onClick={handleResolve}
                  className="w-full py-4 bg-primary text-white font-bold text-lg uppercase tracking-widest rounded-lg hover:bg-[#b88500] shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2"
                >
                  <span className="material-symbols-outlined">task_alt</span> Submit Hasil & Selesai
                </button>
              </div>

            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
              <span className="material-symbols-outlined text-6xl text-outline mb-4">search</span>
              <p className="font-heading text-2xl font-bold text-foreground">Tidak Ada Tiket Terpilih</p>
              <p className="mt-2">Pilih tiket dari master list di sebelah kiri untuk mulai bekerja.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
