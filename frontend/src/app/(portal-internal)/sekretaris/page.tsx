"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface QueueItem {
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
  remarks?: {
    nama: string;
    role: string;
    status: string;
    catatan: string;
    tanggal: string;
  }[];
}

export default function SekretarisPortal() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [activeItem, setActiveItem] = useState<QueueItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [approveNote, setApproveNote] = useState("");
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredQueue = queue.filter(item => 
    item.kodePengajuan.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.requester.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.tipeLayanan.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
        body: JSON.stringify({ status, catatan: status === 'REJECTED' ? rejectReason : approveNote })
      });

      if (res.ok) {
        setQueue(queue.filter(q => q.kodePengajuan !== activeItem.kodePengajuan));
        setActiveItem(null);
        setShowRejectModal(false);
        setRejectReason('');
        setApproveNote('');
        setSuccessMessage(`Pengajuan ${activeItem.kodePengajuan} berhasil di-${status === 'APPROVED' ? 'SETUJUI' : 'TOLAK'}.`);
        setShowSuccessModal(true);
      } else {
        alert('Gagal memproses pengajuan.');
      }
    } catch (e) {
      console.error(e);
      alert('Terjadi kesalahan jaringan.');
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-background">
      {/* Header */}
      <header className="bg-[#FAF9F6] border-b border-[#CAC4D0] py-4 sm:py-0 sm:h-[76px] flex flex-col sm:flex-row items-stretch sm:items-center px-4 sm:px-6 justify-between flex-shrink-0 z-10 gap-4 sm:gap-0">
        <div className="flex justify-between items-center sm:w-auto w-full">
          <div className="flex flex-col items-start sm:mr-8 text-left">
            <h1 className="font-['Public_Sans'] font-bold text-lg sm:text-[20px] leading-tight sm:leading-[28px] text-[#D4AF37] tracking-[-0.5px]">Sekretaris Portal</h1>
            <span className="font-['Public_Sans'] font-semibold text-[10px] leading-[15px] tracking-[1px] text-[#4A4A4A] uppercase">Review Form Pengajuan</span>
          </div>
          
          <Link href="/login" className="sm:hidden flex items-center justify-center p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100">
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </Link>
        </div>
        
        <div className="flex items-center gap-6 sm:ml-8 lg:ml-16 justify-start w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1 sm:border-0 sm:pb-0 whitespace-nowrap">Persetujuan</span>
          <Link href="/sekretaris/history" className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#939393] hover:text-[#111827] transition-colors pb-1 sm:pb-0 whitespace-nowrap">Riwayat</Link>
        </div>

        <Link href="/login" className="hidden sm:flex items-center justify-center gap-2 px-4 py-1.5 border border-[#CAC4D0] rounded hover:bg-gray-100 transition-colors text-black">
          <span className="material-symbols-outlined text-[16px]">logout</span>
          <span className="font-['Public_Sans'] font-medium text-[14px]">Logout</span>
        </Link>
      </header>

      <div className="flex flex-col md:flex-row flex-1 overflow-hidden relative min-h-0">
        
        {/* Left Sidebar: Queue List */}
        <div className={`w-full md:w-[300px] flex-shrink-0 bg-[#FDFCFB] border-b md:border-b-0 md:border-r border-[#F3F4F6] flex-col z-0 md:h-auto overflow-hidden ${activeItem ? 'hidden md:flex' : 'flex h-full'}`}>
          <div className="flex flex-col items-start p-4 gap-4 w-full h-[106px] border-b border-[#F3F4F6]">
            <div className="flex flex-row items-center gap-2 w-full">
              <span className="material-symbols-outlined text-[#D4AF37] text-[20px]">inbox</span>
              <h2 className="font-['Inter'] font-bold text-[14px] leading-[20px] text-[#1F2937]">Antrean Masuk ({queue.length})</h2>
            </div>
            
            <div className="w-full h-[38px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-[4px] flex items-center px-3 relative">
              <span className="material-symbols-outlined text-[#9CA3AF] text-[16px] absolute left-3">search</span>
              <input 
                type="text" 
                placeholder="Cari request..." 
                className="w-full bg-transparent outline-none pl-7 font-['Inter'] text-[14px] text-[#1F2937] placeholder:text-[#6B7280]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto w-full p-4 flex flex-col gap-3 bg-gray-50/50">
            {loading ? (
              <div className="text-center p-8 text-[#6B7280] animate-pulse font-['Inter'] text-[14px]">Memuat antrean...</div>
            ) : filteredQueue.length === 0 ? (
              <div className="text-center p-8 text-[#6B7280] font-['Inter'] text-[14px]">
                {searchQuery ? 'Pencarian tidak ditemukan.' : 'Tidak ada antrean saat ini.'}
              </div>
            ) : (
              filteredQueue.map((item, index) => {
                const isActive = activeItem?.kodePengajuan === item.kodePengajuan;
                return (
                  <div 
                    key={item.kodePengajuan}
                    id={`queue-item-${index}`}
                    data-testid="queue-item"
                    onClick={() => setActiveItem(item)}
                    className={`flex flex-col items-start p-4 w-full cursor-pointer transition-all rounded-xl border ${
                      isActive 
                        ? 'bg-primary/5 border-primary shadow-sm' 
                        : 'bg-card border-outline hover:border-primary/50 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex flex-row justify-between items-start w-full mb-2">
                      <span className={`font-['Inter'] font-bold text-[10px] leading-[15px] uppercase tracking-[0.5px] ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                        {item.kodePengajuan}
                      </span>
                      <span className={`font-['Inter'] font-bold text-[10px] leading-[15px] uppercase ${isActive ? 'text-primary' : 'text-muted-foreground'}`}>
                        {new Date(item.tanggalPengajuan + 'Z').toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="w-full mb-1">
                      <h3 className="font-['Inter'] font-bold text-sm text-foreground truncate">{item.requester}</h3>
                    </div>
                    <div className="w-full">
                      <p className="font-['Inter'] font-normal text-xs text-muted-foreground line-clamp-2">{item.tipeLayanan}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex flex-col justify-center items-center py-[18.5px] px-[16px] w-full h-[57px] bg-[#F9FAFB] border-t border-[#F3F4F6] shrink-0">
            <span className="font-['Inter'] font-bold text-[9px] leading-[14px] text-[#9CA3AF] tracking-[0.9px] uppercase text-center">
              MENAMPILKAN {filteredQueue.length} REQUEST
            </span>
          </div>
        </div>

        {/* Right Content: Detail View */}
        <div className={`flex-1 bg-[#F9FAFB] flex-col relative z-0 min-w-0 min-h-0 ${activeItem ? 'flex' : 'hidden md:flex'} p-4 md:p-6 lg:p-8`}>
          {activeItem ? (
            <div className="flex-1 flex flex-col bg-card rounded-2xl shadow-[0_4px_24px_-4px_rgba(0,0,0,0.05)] border border-outline overflow-hidden relative min-h-0">
              <div className="flex-1 flex flex-col overflow-y-auto relative min-h-0">
                <div className="md:hidden flex items-center p-4 border-b border-outline bg-background sticky top-0 z-20 shadow-sm">
                  <button onClick={() => setActiveItem(null)} className="flex items-center gap-2 font-bold text-muted-foreground hover:text-foreground">
                    <span className="material-symbols-outlined">arrow_back</span>
                    Kembali ke Antrean
                  </button>
                </div>
                <div className="p-5 sm:p-8 md:p-10 flex-1 pb-56 sm:pb-64">
                  <div className="flex items-center gap-3 mb-6 sm:mb-8">
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-bold uppercase tracking-widest rounded-sm border border-yellow-200">
                      Menunggu Review
                    </span>
                  </div>
                  
                  <h2 className="font-heading text-2xl sm:text-4xl font-bold mb-6 sm:mb-8">{activeItem.kodePengajuan}</h2>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 mb-8 sm:mb-10">
                    <div className="bg-background border border-outline p-6 rounded-lg">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Pemohon & NIK</p>
                      <p className="font-bold text-xl">{activeItem.requester}</p>
                      <p className="text-sm text-secondary/60 mt-1">{activeItem.nik || '-'}</p>
                    </div>
                    <div className="bg-background border border-outline p-6 rounded-lg">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Tanggal Pengajuan</p>
                      <p className="font-bold text-xl">
                        {new Date(activeItem.tanggalPengajuan + 'Z').toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </p>
                    </div>
                    <div className="bg-background border border-outline p-6 rounded-lg">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Group Pemohon</p>
                      <p className="font-bold text-xl uppercase">{activeItem.group || '-'}</p>
                    </div>
                    <div className="bg-background border border-outline p-6 rounded-lg">
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Jenis Permintaan</p>
                      <p className="font-bold text-xl capitalize">{activeItem.jenisPermintaan || '-'}</p>
                    </div>
                  </div>

                  <div className="mb-10">
                    <h3 className="font-heading text-2xl font-bold mb-4 border-b border-outline pb-2">Detail Layanan</h3>
                    <div className="bg-background border border-outline p-6 rounded-lg">
                      <div className="mb-4 space-y-5">
                        {activeItem.tipeLayanan.split(',').map((layanan, idx) => {
                          const deskripsis = activeItem.deskripsi.split('|');
                          const desc = deskripsis[idx] ? deskripsis[idx].trim() : deskripsis[0]?.trim();
                          return (
                            <div key={idx} className="flex flex-col gap-1 border-l-2 border-primary/40 pl-3">
                              <span className="text-sm font-bold text-primary uppercase tracking-widest">{layanan.trim()}</span>
                              <span className="text-sm text-foreground leading-relaxed">{desc}</span>
                            </div>
                          );
                        })}
                      </div>
                      <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1 mt-6 border-t border-outline/50 pt-4">Periode Layanan</p>
                      <p className="text-sm font-medium">
                        {activeItem.tanggalMulai ? new Date(activeItem.tanggalMulai).toLocaleDateString('id-ID') : '-'} s.d. {activeItem.tanggalSelesai ? new Date(activeItem.tanggalSelesai).toLocaleDateString('id-ID') : '-'}
                      </p>
                    </div>
                  </div>

                  {activeItem.remarks && activeItem.remarks.length > 0 && (
                    <div className="mb-10">
                      <h3 className="font-heading text-xl font-bold mb-4 border-b border-outline pb-2 flex items-center gap-2">
                        <span className="material-symbols-outlined text-primary">history</span>
                        Catatan Sebelumnya
                      </h3>
                      <div className="space-y-4">
                        {activeItem.remarks.map((remark, idx) => (
                          <div key={idx} className="bg-background border border-outline rounded-lg p-4">
                            <div className="flex justify-between items-start mb-2">
                              <div>
                                <p className="font-bold">{remark.nama} <span className="text-muted-foreground font-normal">({remark.role})</span></p>
                                <p className="text-xs text-muted-foreground">{new Date(remark.tanggal + 'Z').toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                              </div>
                              <span className={`px-2 py-1 text-xs font-bold rounded-sm uppercase tracking-widest ${remark.status === 'APPROVED' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                {remark.status}
                              </span>
                            </div>
                            <p className="text-sm mt-2 whitespace-pre-wrap">{remark.catatan || <span className="italic text-muted-foreground">Tidak ada catatan.</span>}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mb-10">
                    <h3 className="font-heading text-xl font-bold mb-4 border-b border-outline pb-2 flex items-center gap-2">
                      <span className="material-symbols-outlined text-primary">rate_review</span>
                      Catatan Persetujuan
                    </h3>
                    <div className="bg-primary/5 border border-primary/20 rounded-xl p-6">
                      <label className="block text-sm font-bold mb-2">Remarks / Pesan Tambahan (Opsional)</label>
                      <p className="text-xs text-muted-foreground mb-4">Tambahkan pesan yang akan diteruskan ke pihak selanjutnya jika disetujui.</p>
                      <textarea 
                        className="w-full bg-background border border-outline rounded-lg p-4 focus:border-primary outline-none min-h-[100px] text-sm shadow-inner"
                        placeholder="Tuliskan pesan atau catatan tambahan di sini..."
                        value={approveNote}
                        onChange={(e) => setApproveNote(e.target.value)}
                      ></textarea>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-heading text-xl sm:text-2xl font-bold mb-4 border-b border-outline pb-2">Dokumen Nota Dinas</h3>
                    {activeItem.lampiranNdUrl ? (
                      <div className="bg-background/50 border border-outline rounded-lg p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-4xl sm:text-5xl text-primary">picture_as_pdf</span>
                          <p className="font-bold break-all text-sm sm:text-base">Nota_Dinas_Terlampir</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
                          <button 
                            onClick={() => {
                              setPdfUrl(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${activeItem.lampiranNdUrl}#toolbar=0&navpanes=0&view=FitH`);
                              setShowPdfModal(true);
                            }}
                            className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90 font-bold transition-colors w-full sm:w-auto text-sm"
                          >
                            <span className="material-symbols-outlined text-sm">visibility</span> Preview
                          </button>
                          <a href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${activeItem.lampiranNdUrl}`} download target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 px-4 py-2 bg-background border border-primary text-primary rounded-md hover:bg-primary/5 font-bold transition-colors w-full sm:w-auto text-sm">
                            <span className="material-symbols-outlined text-sm">download</span> Download
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="border-2 border-dashed border-outline bg-background/50 rounded-lg p-10 flex flex-col items-center justify-center">
                        <span className="material-symbols-outlined text-5xl text-muted-foreground mb-2">description</span>
                        <p className="font-bold">Tidak ada lampiran</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Explicit Spacer to ensure scroll clearance above fixed bottom bar */}
                  <div className="h-40 sm:h-48 w-full flex-shrink-0"></div>
                </div>
              </div>

              {/* Sticky Bottom Bar with Giant Buttons */}
              <div className="absolute bottom-0 left-0 w-full p-5 sm:p-8 pt-10 z-50 flex justify-center pointer-events-none bg-gradient-to-t from-card via-card/90 to-transparent">
                <div className="max-w-4xl w-full flex flex-col sm:flex-row gap-3 sm:gap-4 pointer-events-auto">
                    <button 
                      onClick={() => setShowRejectModal(true)}
                      className="w-full sm:w-1/3 h-12 sm:h-16 border-2 border-destructive text-destructive font-bold text-base sm:text-xl uppercase tracking-widest rounded-lg bg-card hover:bg-destructive hover:text-white transition-all flex justify-center items-center gap-2 shadow-lg"
                    >
                      Tolak
                    </button>
                    <button 
                      onClick={() => handleAction('APPROVED')}
                      className="w-full sm:w-2/3 h-14 sm:h-16 bg-primary text-white font-bold text-base sm:text-xl uppercase tracking-widest rounded-lg hover:bg-[#b88500] shadow-xl shadow-primary/25 transition-all flex justify-center items-center gap-2"
                    >
                      Setujui Permintaan <span className="material-symbols-outlined">check_circle</span>
                    </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col h-full items-center justify-center text-muted-foreground bg-card rounded-2xl border border-outline shadow-sm">
              <div className="w-24 h-24 bg-background border border-outline rounded-full flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-4xl text-outline">description</span>
              </div>
              <p className="font-heading text-xl">Tidak ada dokumen terpilih</p>
              <p className="text-sm mt-2">Pilih tiket pengajuan dari antrean di sebelah kiri.</p>
            </div>
          )}
        </div>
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
                  <h3 className="font-heading font-bold text-lg text-foreground">Preview form pengajuan</h3>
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

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-background rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-outline animate-in zoom-in-95 duration-200">
            <h3 className="font-heading font-bold text-xl mb-2 text-destructive flex items-center gap-2">
              <span className="material-symbols-outlined">warning</span>
              Tolak Pengajuan
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              Anda yakin ingin menolak pengajuan <strong>{activeItem?.kodePengajuan}</strong>? Silakan masukkan alasan penolakan di bawah ini.
            </p>
            <textarea 
              className="w-full bg-background border border-outline rounded-lg p-4 focus:border-destructive outline-none min-h-[120px] text-sm mb-6 shadow-inner"
              placeholder="Masukkan alasan penolakan..."
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            ></textarea>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button 
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-3 bg-background border border-outline text-foreground font-bold rounded-lg hover:bg-muted transition-colors uppercase tracking-widest text-sm"
              >
                Batal
              </button>
              <button 
                onClick={() => handleAction('REJECTED')}
                disabled={!rejectReason.trim()}
                className="flex-1 py-3 bg-destructive text-white font-bold rounded-lg hover:bg-destructive/90 transition-colors uppercase tracking-widest text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Konfirmasi Tolak
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
