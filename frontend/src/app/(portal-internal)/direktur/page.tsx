"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface ApprovalItem {
  kodePengajuan: string;
  requester: string;
  tanggalPengajuan: string;
  tipeLayanan: string;
  deskripsi: string;
  status: string;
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

const STATUS_NAMES: Record<string, string> = {
  'PENDING_SEKRETARIS': 'Sekretaris',
  'PENDING_DG_UKER': 'DG Unit Kerja',
  'PENDING_DE_UKER': 'DE Unit Kerja',
  'PENDING_DG_SDM': 'DG SDM',
  'PENDING_KADIV_OPSTI': 'Kadiv Ops TI',
  'PENDING_DG_POT': 'DG POT',
  'PROSES_IT': 'IT Support'
};

const ROLE_TO_STATUS: Record<string, string> = {
  'DirekturGroupUnitKerja': 'PENDING_DG_UKER',
  'DirekturEksekutifUnitKerja': 'PENDING_DE_UKER',
  'DirekturGroupSDM': 'PENDING_DG_SDM',
  'KadivOpsTI': 'PENDING_KADIV_OPSTI',
  'DirekturGroupPOT': 'PENDING_DG_POT',
  'dg': 'PENDING_DG_UKER',
  'dg_uker': 'PENDING_DG_UKER',
  'DGKhusus': 'PENDING_DG_UKER',
  'de_uker': 'PENDING_DE_UKER',
  'de': 'PENDING_DE_UKER',
  'sekretaris': 'PENDING_SEKRETARIS',
  'sekre': 'PENDING_SEKRETARIS',
  'dg_sdm': 'PENDING_DG_SDM',
  'kadiv_opsti': 'PENDING_KADIV_OPSTI',
  'kadiv_ops_ti': 'PENDING_KADIV_OPSTI',
  'dg_pot': 'PENDING_DG_POT'
};

export default function DirekturPortal() {
  const [queue, setQueue] = useState<ApprovalItem[]>([]);
  const [activeItem, setActiveItem] = useState<ApprovalItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [approveNote, setApproveNote] = useState("");
  const [targetStatus, setTargetStatus] = useState<string>("");
  const [userRole, setUserRole] = useState<string>("");
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [pdfUrl, setPdfUrl] = useState("");
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    let currentRole = "";
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserRole(user.role);
      currentRole = user.role;
    }

    const fetchQueue = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          window.location.href = '/login';
          return;
        }

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/approvals/queue`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!res.ok) {
          console.warn('Failed to fetch director queue:', res.status);
          return;
        }

        const data: ApprovalItem[] = await res.json();
        
        // Find the target status case-insensitively
        const normalizedRole = currentRole.toLowerCase().trim();
        let targetStatus = '';
        for (const [key, value] of Object.entries(ROLE_TO_STATUS)) {
          if (key.toLowerCase() === normalizedRole) {
            targetStatus = value;
            break;
          }
        }
        
        // Fallback for known role prefixes just in case
        if (!targetStatus) {
            if (normalizedRole.includes('de') || normalizedRole.includes('eksekutif')) targetStatus = 'PENDING_DE_UKER';
            else if (normalizedRole.includes('dg') || normalizedRole.includes('groupunitkerja')) targetStatus = 'PENDING_DG_UKER';
            else if (normalizedRole.includes('sdm')) targetStatus = 'PENDING_DG_SDM';
            else if (normalizedRole.includes('ops') || normalizedRole.includes('ti')) targetStatus = 'PENDING_KADIV_OPSTI';
            else if (normalizedRole.includes('pot')) targetStatus = 'PENDING_DG_POT';
            else if (normalizedRole.includes('sekretaris')) targetStatus = 'PENDING_SEKRETARIS';
        }

        const filteredData = targetStatus ? data.filter((item: ApprovalItem) => item.status === targetStatus) : data;
        
        setTargetStatus(targetStatus);
        console.log('Role:', currentRole, 'Target Status:', targetStatus, 'Filtered Data:', filteredData);
        setQueue(filteredData);
      } catch (error) {
        console.warn('Error fetching director queue:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQueue();
  }, []);

  const handleAction = async (status: 'APPROVED' | 'REJECTED') => {
    if (!activeItem) return;
    if (status === 'REJECTED' && !rejectReason) {
      alert('Alasan penolakan wajib diisi.');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/approvals/${activeItem.kodePengajuan}/decision`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, catatan: status === 'REJECTED' ? rejectReason : approveNote }),
      });

      if (!res.ok) {
        const message = await res.text();
        console.warn('Decision API failed:', res.status, message);
        alert('Gagal memproses keputusan. Silakan coba lagi.');
        return;
      }

      setQueue((current) => current.filter((q) => q.kodePengajuan !== activeItem.kodePengajuan));
      setShowRejectModal(false);
      setRejectReason('');
      setApproveNote('');
      setSuccessMessage(status === 'APPROVED' ? 'Pengajuan telah berhasil diteruskan ke Direktur untuk tahap persetujuan selanjutnya.' : 'Pengajuan telah berhasil ditolak dan dikembalikan ke pemohon.');
      setShowSuccessModal(true);
    } catch (error) {
      console.warn('Error submitting decision:', error);
      alert('Terjadi kesalahan jaringan. Silakan coba lagi.');
    }
  };

  if (activeItem) {
    return (
      <div className="flex flex-col min-h-screen bg-background relative pb-40 sm:pb-28">
        <header className="bg-card px-4 sm:px-8 py-4 sm:py-5 flex flex-wrap sm:flex-nowrap justify-between items-center shadow-sm sticky top-0 z-10 border-b border-outline gap-2">
          <button onClick={() => setActiveItem(null)} className="flex items-center gap-1 sm:gap-2 text-muted-foreground hover:text-foreground font-bold text-sm sm:text-base">
            <span className="material-symbols-outlined text-sm sm:text-base">arrow_back</span> Kembali
          </button>
          <div className="text-center flex-1 order-3 w-full sm:w-auto sm:order-none sm:flex-none mt-2 sm:mt-0">
            <h1 className="font-heading text-lg sm:text-xl font-bold">Persetujuan Direksi</h1>
            <p className="text-muted-foreground text-[10px] sm:text-xs font-bold uppercase tracking-widest">{activeItem.kodePengajuan}</p>
          </div>
          <div className="w-auto sm:w-24 text-right"></div> {/* Spacer for centering on desktop */}
        </header>

        <main className="max-w-4xl mx-auto w-full p-4 sm:p-8 mt-4 sm:mt-6">
          <div className="bg-card border border-outline rounded-xl p-5 sm:p-10 shadow-sm mb-8">
            <div className="flex items-center gap-3 mb-8">
              {activeItem.status === targetStatus ? (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-widest rounded-sm border border-blue-200">
                  Menunggu Persetujuan Anda
                </span>
              ) : (
                <span className="px-3 py-1 bg-gray-100 text-gray-800 text-xs font-bold uppercase tracking-widest rounded-sm border border-gray-200">
                  Dokumen sedang tahap approval di unit {STATUS_NAMES[activeItem.status] || activeItem.status}
                </span>
              )}
            </div>
            
            <h2 className="font-heading text-2xl sm:text-4xl font-bold mb-6 sm:mb-8">{activeItem.tipeLayanan}</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-10">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Pemohon & NIK</p>
                <p className="font-bold text-2xl">{activeItem.requester}</p>
                <p className="text-sm text-secondary/60 mt-1">{activeItem.nik || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Tanggal Pengajuan</p>
                <p className="font-bold text-xl">
                  {new Date(activeItem.tanggalPengajuan + 'Z').toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Group Pemohon</p>
                <p className="font-bold text-xl uppercase">{activeItem.group || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">Jenis Permintaan</p>
                <p className="font-bold text-xl capitalize">{activeItem.jenisPermintaan || '-'}</p>
              </div>
            </div>

            <div className="mb-10 flex flex-col gap-4 pt-2">
              <h3 className="font-['Noto_Serif'] text-[20px] leading-[28px] font-bold text-[#1E293B] m-0">Detail Layanan</h3>
              <div className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-[4px] p-6 flex flex-col gap-6">
                {activeItem.tipeLayanan.split(',').map((layanan, idx) => {
                  const deskripsis = activeItem.deskripsi.split('|');
                  const desc = deskripsis[idx] ? deskripsis[idx].trim() : deskripsis[0]?.trim();
                  return (
                    <div key={idx} className="flex flex-col gap-1 border-l-[4px] border-[#BFA56A] pl-4">
                      <span className="font-['Inter'] font-bold text-[10px] leading-[15px] text-[#BFA56A] uppercase tracking-[1px] m-0">{layanan.trim()}</span>
                      <span className="font-['Inter'] text-[14px] leading-[20px] text-[#334155] m-0 whitespace-pre-wrap">{desc}</span>
                    </div>
                  );
                })}
                <div className="flex flex-col gap-1 border-l-[4px] border-[#BFA56A] pl-4">
                  <span className="font-['Inter'] font-bold text-[10px] leading-[15px] text-[#94A3B8] uppercase tracking-[1px] m-0">PERIODE LAYANAN</span>
                  <span className="font-['Inter'] text-[14px] leading-[20px] text-[#334155] m-0">
                    {activeItem.tanggalMulai ? new Date(activeItem.tanggalMulai).toLocaleDateString('id-ID') : '-'} s.d. {activeItem.tanggalSelesai ? new Date(activeItem.tanggalSelesai).toLocaleDateString('id-ID') : '-'}
                  </span>
                </div>
              </div>
            </div>

            {activeItem.remarks && activeItem.remarks.length > 0 && (
              <div className="mb-10 flex flex-col gap-4">
                <h3 className="font-['Noto_Serif'] text-[20px] leading-[28px] font-bold text-[#1E293B] m-0 p-0 flex items-center gap-2">
                  <span className="material-symbols-outlined text-[#FFB473] text-[20px]">history</span>
                  Catatan Sebelumnya
                </h3>
                <div className="flex flex-col gap-3">
                  {activeItem.remarks.map((remark, idx) => {
                    const dateObj = new Date(remark.tanggal + 'Z');
                    const dateStr = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
                    const timeStr = dateObj.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
                    return (
                      <div key={idx} className="bg-[#F8FAFC] border border-[#F1F5F9] rounded-[4px] p-4 flex flex-col gap-1 box-border">
                        <div className="flex justify-between items-start w-full">
                          <p className="font-['Inter'] font-bold text-[#1E293B] text-[14px] leading-[20px] m-0">{remark.nama} ({remark.role})</p>
                          <div className={`px-2 py-[2px] rounded-[4px] border flex items-center ${remark.status === 'APPROVED' ? 'bg-[#ECFDF5] border-[#D1FAE5] text-[#059669]' : 'bg-red-50 border-red-200 text-red-600'}`}>
                            <span className="font-['Inter'] font-bold text-[9px] leading-[14px] uppercase m-0">{remark.status}</span>
                          </div>
                        </div>
                        <p className="font-['Inter'] text-[10px] leading-[15px] text-[#94A3B8] m-0">{`${dateStr}, ${timeStr}`}</p>
                        <p className="font-['Inter'] text-[14px] leading-[20px] text-[#334155] mt-1 m-0 whitespace-pre-wrap">{remark.catatan || <span className="italic text-muted-foreground">Tidak ada catatan.</span>}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeItem.status === targetStatus && (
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
            )}

            <div className="mb-10">
              <h3 className="font-heading text-xl font-bold mb-4 border-b border-outline pb-2">Dokumen Nota Dinas</h3>
              {activeItem.lampiranNdUrl ? (
                <div className="bg-background/50 border border-outline rounded-lg p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="material-symbols-outlined text-3xl sm:text-4xl text-primary">picture_as_pdf</span>
                    <div>
                      <p className="font-bold text-sm sm:text-base break-all">Nota_Dinas_Terlampir</p>
                      <p className="text-xs sm:text-sm text-muted-foreground">Pilih aksi di bawah</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full sm:w-auto">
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
                <div className="border-2 border-dashed border-outline bg-background/50 rounded-lg p-6 flex items-center gap-4 w-fit">
                  <span className="material-symbols-outlined text-4xl text-muted-foreground">description</span>
                  <div>
                    <p className="font-bold">Tidak ada lampiran</p>
                  </div>
                </div>
              )}
            </div>

            {/* Horizontal Approval Trail */}
            <div className="mt-12 pt-10 border-t border-outline">
              <h3 className="font-heading text-xl font-bold mb-6">Jejak Persetujuan</h3>
              <div className="flex items-center justify-between relative overflow-x-auto pb-4">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-outline -z-10"></div>
                
                {['Pengaju', 'Sekre', 'DG Uker', 'DE Uker', 'DG SDM', 'Kadiv OpsTI', 'DG POT', 'IT Support'].map((step, idx) => {
                  const statuses = [
                    'DRAFT', 'PENDING_SEKRETARIS', 'PENDING_DG_UKER', 'PENDING_DE_UKER', 
                    'PENDING_DG_SDM', 'PENDING_KADIV_OPSTI', 'PENDING_DG_POT', 'PROSES_IT', 'DONE'
                  ];
                  
                  const currentIndex = statuses.indexOf(activeItem.status);
                  
                  let state = 'future';
                  if (idx < currentIndex || activeItem.status === 'PROSES_IT') state = 'past';
                  if (idx === currentIndex) state = 'current';

                  return (
                    <div key={step} className="flex flex-col items-center bg-card px-2 min-w-[80px]">
                      {state === 'past' && (
                        <div className="w-8 h-8 rounded-full bg-green-500 text-white flex items-center justify-center mb-2"><span className="material-symbols-outlined text-sm">check</span></div>
                      )}
                      {state === 'current' && (
                        <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center mb-2 animate-pulse ring-4 ring-primary/20"><span className="material-symbols-outlined text-sm">schedule</span></div>
                      )}
                      {state === 'future' && (
                        <div className="w-8 h-8 rounded-full bg-outline flex items-center justify-center mb-2"></div>
                      )}
                      <span className={`text-[10px] font-bold uppercase text-center ${state === 'future' ? 'text-muted-foreground' : ''}`}>{step}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </main>

        {/* Sticky Bottom Bar with Giant Buttons */}
        {activeItem.status === targetStatus && (
          <div className="fixed bottom-0 left-0 w-full p-4 sm:p-6 pt-8 sm:pt-12 z-50 flex justify-center pointer-events-none bg-gradient-to-t from-background via-background/95 to-transparent">
            <div className="max-w-4xl w-full flex flex-col sm:flex-row gap-3 sm:gap-4 pointer-events-auto">
                <button 
                  onClick={() => setShowRejectModal(true)}
                  className="w-full sm:w-1/3 h-12 sm:h-16 border-2 border-destructive text-destructive font-bold text-base sm:text-xl uppercase tracking-widest rounded-lg bg-background hover:bg-destructive hover:text-white transition-all flex justify-center items-center gap-2 shadow-lg"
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
        )}

        {/* Reject Modal */}
        {showRejectModal && (
          <div className="fixed inset-0 bg-[rgba(255,255,255,0.002)] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-[#FFFFFF] rounded-[12px] max-w-[448px] w-full p-[32px] flex flex-col items-center gap-2 relative isolate animate-in fade-in zoom-in-95 duration-200">
              <div className="w-[80px] h-[80px] bg-[#FEF2F2] rounded-full flex justify-center items-center flex-shrink-0">
                <span className="material-symbols-outlined text-[40px] text-[#EF4444]">close</span>
              </div>
              <div className="w-full pt-[16px] flex flex-col items-center">
                <h3 className="font-['Noto_Serif'] font-bold text-[24px] leading-[32px] text-center text-[#0F172A] m-0">Tolak Pengajuan</h3>
              </div>
              <div className="w-full flex flex-col items-center">
                <p className="font-['Inter'] text-[14px] leading-[20px] text-center text-[#64748B] m-0">Silakan berikan alasan penolakan untuk memberikan informasi kepada pemohon.</p>
              </div>
              
              <div className="w-full pt-[16px] flex flex-col items-start gap-2">
                <label className="font-['Inter'] font-bold text-[10px] leading-[15px] uppercase tracking-[0.25px] text-[#475569] m-0">ALASAN PENOLAKAN (WAJIB)</label>
                <div className="w-full bg-[#FFFFFF] border border-[#E2E8F0] rounded-[6px] p-[16px] min-h-[120px] box-border">
                  <textarea 
                    className="w-full h-[80px] bg-transparent outline-none font-['Inter'] text-[14px] leading-[20px] text-[#334155] resize-none"
                    placeholder="Tuliskan alasan penolakan di sini..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  ></textarea>
                </div>
              </div>
              
              <div className="w-full pt-[24px] flex justify-center items-start flex-row gap-[12px]">
                <button onClick={() => setShowRejectModal(false)} className="w-full flex justify-center items-center py-[12px] px-[24px] border border-[#CBD5E1] rounded-[8px] font-['Inter'] font-bold text-[14px] leading-[20px] text-[#475569] hover:bg-gray-50 transition-colors">Batal</button>
                <button onClick={() => handleAction('REJECTED')} className="w-full flex justify-center items-center py-[12px] px-[24px] bg-[#EF4444] rounded-[8px] font-['Inter'] font-bold text-[14px] leading-[20px] text-[#FFFFFF] hover:bg-red-600 transition-colors">Konfirmasi Tolak</button>
              </div>
            </div>
          </div>
        )}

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

        {/* Success Modal */}
        {showSuccessModal && (
          <div className="fixed inset-0 bg-[rgba(255,255,255,0.002)] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] z-[150] flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-[#FFFFFF] rounded-[12px] max-w-[448px] w-full p-[32px] flex flex-col items-center gap-2 relative isolate animate-in fade-in zoom-in-95 duration-200">
              <div className="w-[80px] h-[80px] bg-[#F0FDF4] rounded-full flex justify-center items-center flex-shrink-0">
                <span className="material-symbols-outlined text-[40px] text-[#22C55E]">check</span>
              </div>
              <div className="w-full pt-[16px] flex flex-col items-center">
                <h3 className="font-['Noto_Serif'] font-bold text-[24px] leading-[32px] text-center text-[#0F172A] m-0">Berhasil Diteruskan</h3>
              </div>
              <div className="w-full pb-[24px] flex flex-col items-center">
                <p className="font-['Inter'] text-[16px] leading-[24px] text-center text-[#64748B] m-0">{successMessage}</p>
              </div>
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  setActiveItem(null);
                }}
                className="w-full py-[12px] px-[24px] bg-[#C5A044] text-[#FFFFFF] font-['Inter'] font-bold text-[14px] leading-[20px] rounded-[8px] flex justify-center items-center hover:bg-[#b88500] transition-colors"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="bg-[#FAF9F6] border-b border-[#CAC4D0] py-4 sm:py-0 sm:h-[76px] flex flex-col sm:flex-row items-stretch sm:items-center px-4 sm:px-6 justify-between flex-shrink-0 z-10 gap-4 sm:gap-0">
        <div className="flex justify-between items-center sm:w-auto w-full">
          <div className="flex flex-col items-start sm:mr-8 text-left">
            <h1 className="font-['Public_Sans'] font-bold text-lg sm:text-[20px] leading-tight sm:leading-[28px] text-[#D4AF37] tracking-[-0.5px]">Dashboard Direktur</h1>
            <span className="font-['Public_Sans'] font-semibold text-[10px] leading-[15px] tracking-[1px] text-[#4A4A4A] uppercase">Persetujuan Layanan</span>
          </div>
          
          <Link href="/login" className="sm:hidden flex items-center justify-center p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100">
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </Link>
        </div>
        
        <div className="flex items-center gap-6 sm:ml-8 lg:ml-16 justify-start w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <span className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1 sm:border-0 sm:pb-0 whitespace-nowrap">Persetujuan</span>
          <Link href="/direktur/history" className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#939393] hover:text-[#111827] transition-colors pb-1 sm:pb-0 whitespace-nowrap">Riwayat</Link>
        </div>

        <Link href="/login" className="hidden sm:flex items-center justify-center gap-2 px-4 py-1.5 border border-[#CAC4D0] rounded hover:bg-gray-100 transition-colors text-black">
          <span className="material-symbols-outlined text-[16px]">logout</span>
          <span className="font-['Public_Sans'] font-medium text-[14px]">Logout</span>
        </Link>
      </header>

      <main className="flex-1 p-4 sm:p-8 md:p-12 max-w-7xl mx-auto w-full">
        <h2 className="font-heading text-xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center sm:text-left">Antrean Persetujuan ({queue.length})</h2>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card border border-outline h-48 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : queue.length === 0 ? (
          <div className="text-center py-20 bg-card border border-outline rounded-xl">
            <span className="material-symbols-outlined text-6xl text-muted-foreground mb-4">task</span>
            <p className="text-xl font-bold">Tidak ada pengajuan yang membutuhkan persetujuan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {queue.map((item, index) => (
              <div 
                key={item.kodePengajuan} 
                id={`queue-card-${index}`}
                data-testid="queue-card"
                onClick={() => setActiveItem(item)}
                className="bg-card border border-outline rounded-xl p-6 cursor-pointer hover:border-primary hover:shadow-lg transition-all group relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-1 h-full bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-top"></div>
                
                <div className="flex justify-between items-start mb-4">
                  <span className="bg-primary/10 text-primary text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-sm">
                    {item.kodePengajuan}
                  </span>
                  <span className="text-xs font-bold text-destructive bg-destructive/10 px-2 py-1 rounded-sm flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">error</span> Urgent
                  </span>
                </div>
                
                <h3 className="font-heading font-bold text-xl mb-1 line-clamp-2">{item.tipeLayanan}</h3>
                <p className="text-muted-foreground text-sm mb-6">{item.requester}</p>
                
                <div className="flex justify-between items-center border-t border-outline pt-4">
                  <span className="text-xs text-muted-foreground font-medium">
                    {new Date(item.tanggalPengajuan + 'Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                  </span>
                  
                  {item.status === targetStatus ? (
                    <span className="text-primary font-bold text-sm uppercase tracking-widest flex items-center gap-1 group-hover:underline">
                      Review <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </span>
                  ) : (
                    <span className="text-gray-500 font-bold text-xs uppercase tracking-widest flex items-center gap-1 truncate max-w-[150px]">
                      DI: {STATUS_NAMES[item.status] || item.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
