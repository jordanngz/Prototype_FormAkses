"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface TicketItem {
  kodePengajuan: string;
  requester: string;
  tanggalPengajuan: string;
  tipeLayanan: string;
  deskripsi: string;
  nik?: string;
  group?: string;
  jenisPermintaan?: string;
  tanggalMulai?: string;
  tanggalSelesai?: string;
  lampiranNdUrl?: string;
}

export default function ItSupportPortal() {
  const [queue, setQueue] = useState<TicketItem[]>([]);
  const [activeItem, setActiveItem] = useState<TicketItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [executionNotes, setExecutionNotes] = useState<Record<number, string>>({});
  const [approveNote, setApproveNote] = useState("");
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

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

  const handleReject = async () => {
    if (!activeItem) return;
    if (!rejectReason) {
      alert("Alasan penolakan wajib diisi.");
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/approvals/${activeItem.kodePengajuan}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: 'REJECTED', catatan: rejectReason })
      });

      if (!res.ok) {
        alert("Gagal memproses penolakan.");
        return;
      }

      const newQueue = queue.filter(q => q.kodePengajuan !== activeItem.kodePengajuan);
      setQueue(newQueue);
      setSuccessMessage(`Tiket ${activeItem.kodePengajuan} berhasil ditolak.`);
      setShowSuccessModal(true);
      
      if (newQueue.length > 0) setActiveItem(newQueue[0]);
      else setActiveItem(null);
      
      setShowRejectModal(false);
      setRejectReason("");
      setExecutionNotes({});
      setApproveNote("");
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan jaringan.");
    }
  };

  const handleResolve = async () => {
    if (!activeItem) return;
    
    const hasNote = Object.values(executionNotes).some(note => note.trim() !== '');
    if (!hasNote) {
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
          CatatanEksekusi: Object.entries(executionNotes)
            .map(([idx, note]) => {
              const items = activeItem.deskripsi.split('|');
              const itemTitle = items[parseInt(idx)]?.trim() || `Item ${idx}`;
              return `[${itemTitle}]\n${note}`;
            })
            .join('\n\n') + (approveNote ? `\n\n[Remarks Tambahan]\n${approveNote}` : '')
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
      
      setSuccessMessage(`Tiket ${activeItem.kodePengajuan} berhasil diselesaikan!`);
      setShowSuccessModal(true);
      
      // Auto select next ticket
      if (newQueue.length > 0) {
        setActiveItem(newQueue[0]);
      } else {
        setActiveItem(null);
      }
      setExecutionNotes({});
      setApproveNote("");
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
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Pemohon & NIK</p>
                    <p className="font-medium">{activeItem.requester}</p>
                    <p className="text-xs text-secondary/60 mt-0.5">{activeItem.nik || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Tgl Pengajuan</p>
                    <p className="font-medium">{new Date(activeItem.tanggalPengajuan + 'Z').toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Group Pemohon</p>
                    <p className="font-medium uppercase">{activeItem.group || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold mb-1">Jenis Permintaan</p>
                    <p className="font-medium capitalize">{activeItem.jenisPermintaan || '-'}</p>
                  </div>
                </div>
                
                <div className="mt-6 p-4 bg-background rounded-lg border border-outline">
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-4">Deskripsi Kebutuhan</p>
                  <div className="mb-4 space-y-5">
                    {activeItem.tipeLayanan.split(',').map((layanan, idx) => {
                      const deskripsis = activeItem.deskripsi.split('|');
                      const desc = deskripsis[idx] ? deskripsis[idx].trim() : deskripsis[0]?.trim();
                      return (
                        <div key={idx} className="flex flex-col gap-1 border-l-2 border-primary/40 pl-3">
                          <span className="text-xs font-bold text-primary uppercase tracking-widest">{layanan.trim()}</span>
                          <span className="text-sm text-foreground leading-relaxed">{desc}</span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-xs text-muted-foreground uppercase font-bold mb-1 mt-6 border-t border-outline/50 pt-4">Periode Layanan</p>
                  <p className="text-sm font-medium">
                    {activeItem.tanggalMulai ? new Date(activeItem.tanggalMulai).toLocaleDateString('id-ID') : '-'} s.d. {activeItem.tanggalSelesai ? new Date(activeItem.tanggalSelesai).toLocaleDateString('id-ID') : '-'}
                  </p>
                </div>

                {activeItem.lampiranNdUrl && (
                  <div className="mt-4 bg-background border border-outline rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-3xl text-primary">picture_as_pdf</span>
                      <div>
                        <p className="font-bold text-sm">Nota Dinas Lampiran</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button 
                        onClick={() => {
                          setPdfUrl(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${activeItem.lampiranNdUrl}#toolbar=0&navpanes=0&view=FitH`);
                          setShowPdfModal(true);
                        }}
                        className="flex items-center gap-2 px-3 py-1.5 bg-primary/10 text-primary border border-primary/20 rounded-md hover:bg-primary/20 transition-colors text-xs font-bold w-fit"
                      >
                        <span className="material-symbols-outlined text-sm">visibility</span> Preview
                      </button>
                      <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${activeItem.lampiranNdUrl}`} download target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-3 py-1.5 bg-background border border-outline text-muted-foreground rounded-md hover:bg-card hover:text-foreground transition-colors text-xs font-bold w-fit">
                        <span className="material-symbols-outlined text-sm">download</span> Download
                      </a>
                    </div>
                  </div>
                )}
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
                  <p className="text-xs text-muted-foreground mb-3">Tuliskan kredensial awal (jangan tulis password sensitif), IP address, User ID, atau keterangan konfigurasi untuk tiap kebutuhan.</p>
                  
                  <div className="space-y-4">
                    {activeItem.deskripsi.split('|').map((item, idx) => {
                      const cleanedItem = item.trim();
                      if (!cleanedItem) return null;
                      
                      const isWifi = cleanedItem.toUpperCase().includes('WIFI');
                      const isSap = cleanedItem.toUpperCase().includes('SAP');
                      let itemType = 'Akses Lainnya';
                      if (isWifi) itemType = 'WIFI';
                      if (isSap) itemType = 'SAP';

                      return (
                        <div key={idx} className="flex flex-col gap-2 p-4 bg-background border border-outline rounded-lg">
                          <div className="flex items-center gap-2 mb-2 border-b border-outline/50 pb-2">
                            <span className="font-bold text-sm uppercase">{itemType}</span>
                            <span className="text-xs text-muted-foreground ml-auto max-w-[200px] truncate">{cleanedItem}</span>
                          </div>
                          <textarea 
                            className="w-full bg-card border border-outline rounded-md p-3 focus:border-primary outline-none min-h-[80px] font-mono text-sm"
                            placeholder={`Catatan eksekusi untuk ${itemType}...`}
                            value={executionNotes[idx] || ""}
                            onChange={(e) => setExecutionNotes({...executionNotes, [idx]: e.target.value})}
                          ></textarea>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mb-8">
                  <label className="block text-sm font-bold mb-2">Unggah Bukti (Opsional)</label>
                  <div className="border-2 border-dashed border-outline bg-background hover:bg-card hover:border-primary transition-colors rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer text-center">
                    <span className="material-symbols-outlined text-4xl text-muted-foreground mb-2">cloud_upload</span>
                    <p className="font-bold text-sm">Drag & drop file bukti (Screenshot / PDF) di sini</p>
                    <p className="text-xs text-muted-foreground mt-1">atau klik untuk memilih file</p>
                  </div>
                </div>

                <div className="mb-6 p-5 bg-primary/5 border border-primary/20 rounded-xl">
                  <label className="block text-sm font-bold mb-2 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary">rate_review</span>
                    Remarks Tambahan (Opsional)
                  </label>
                  <p className="text-xs text-muted-foreground mb-4">Keterangan umum atau pesan di luar catatan eksekusi teknis.</p>
                  <textarea 
                    className="w-full bg-background border border-outline rounded-lg p-4 focus:border-primary outline-none text-sm min-h-[100px] shadow-inner"
                    placeholder="Tambahkan pesan tambahan atau remarks penyelesaian..."
                    value={approveNote}
                    onChange={(e) => setApproveNote(e.target.value)}
                  ></textarea>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={() => setShowRejectModal(true)}
                    className="w-1/3 py-4 border-2 border-destructive text-destructive font-bold text-lg uppercase tracking-widest rounded-lg hover:bg-destructive hover:text-white shadow-lg transition-all flex justify-center items-center gap-2 bg-background"
                  >
                    Tolak
                  </button>
                  <button 
                    onClick={handleResolve}
                    className="w-2/3 py-4 bg-primary text-white font-bold text-lg uppercase tracking-widest rounded-lg hover:bg-[#b88500] shadow-lg shadow-primary/20 transition-all flex justify-center items-center gap-2"
                  >
                    <span className="material-symbols-outlined">task_alt</span> Submit & Selesai
                  </button>
                </div>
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

      {showPdfModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-6 bg-black/60 backdrop-blur-md">
          <div className="bg-background w-full max-w-4xl h-[95vh] rounded-2xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden border border-outline/50 ring-1 ring-white/10">
            <div className="flex justify-between items-center px-6 py-4 border-b border-outline bg-gradient-to-r from-background to-muted/30">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined">picture_as_pdf</span>
                </div>
                <div>
                  <h3 className="font-heading font-bold text-lg text-foreground">Preview Nota Dinas</h3>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold mt-0.5">Dokumen Terlampir</p>
                </div>
              </div>
              <button 
                onClick={() => setShowPdfModal(false)} 
                className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors"
                title="Tutup Preview"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex-1 w-full bg-[#323639] relative">
              <div className="absolute inset-0 flex flex-col items-center justify-center text-white/50 z-0">
                <span className="material-symbols-outlined text-5xl mb-3 animate-pulse">hourglass_empty</span>
                <p className="text-sm font-medium tracking-wide">Memuat dokumen PDF...</p>
              </div>
              <iframe src={pdfUrl} className="w-full h-full border-none absolute inset-0 z-10 bg-transparent" title="PDF Preview" />
            </div>
          </div>
        </div>
      )}
      
      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-background rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-outline animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-outline bg-destructive/5 flex items-center gap-3">
              <span className="material-symbols-outlined text-destructive text-3xl">warning</span>
              <div>
                <h3 className="font-heading font-bold text-xl text-destructive">Tolak Permintaan</h3>
                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-1">{activeItem?.kodePengajuan}</p>
              </div>
            </div>
            
            <div className="p-6">
              <p className="text-sm mb-4 text-foreground/80">Apakah Anda yakin ingin menolak permintaan ini? Silakan berikan alasan penolakan.</p>
              <textarea 
                className="w-full bg-card border border-outline rounded-lg p-4 focus:border-destructive outline-none text-sm min-h-[120px]"
                placeholder="Tuliskan alasan penolakan di sini..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                autoFocus
              ></textarea>
            </div>
            
            <div className="p-4 bg-muted/30 border-t border-outline flex justify-end gap-3">
              <button 
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason('');
                }}
                className="px-6 py-2.5 text-secondary font-bold text-sm uppercase tracking-widest hover:bg-secondary/10 rounded-lg transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleReject}
                className="px-6 py-2.5 bg-destructive text-white font-bold text-sm uppercase tracking-widest rounded-lg hover:bg-destructive/90 transition-colors shadow-lg shadow-destructive/20"
              >
                Konfirmasi Penolakan
              </button>
            </div>
          </div>
        </div>
      )}
      
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-background rounded-2xl max-w-sm w-full p-6 text-center shadow-2xl border border-outline animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="material-symbols-outlined text-4xl">check_circle</span>
            </div>
            <h3 className="font-heading font-bold text-xl mb-2">Berhasil!</h3>
            <p className="text-muted-foreground text-sm mb-6">{successMessage}</p>
            <button 
              onClick={() => setShowSuccessModal(false)}
              className="w-full py-3 bg-primary text-white font-bold rounded-lg hover:bg-[#b88500] transition-colors uppercase tracking-widest text-sm"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
