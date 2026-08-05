"use client";
import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, ShieldAlert, XCircle, Eye } from 'lucide-react';
import Link from 'next/link';

interface Trail {
  status: string;
  catatan: string;
  tanggal: string;
  approver: string;
}

interface TrackingData {
  kodePengajuan: string;
  tipeLayanan: string;
  status: string;
  tanggalPengajuan: string;
  requester: string;
  trails: Trail[];
  ticket: {
    catatanEksekusi: string;
    tanggalSelesai: string;
    executor: string;
    buktiUrl?: string;
  } | null;
}

const mockData: TrackingData = {
  kodePengajuan: 'REQ-2026-ABCX',
  tipeLayanan: 'Akses Email',
  status: 'PENDING_DIREKTUR',
  tanggalPengajuan: '2026-07-22T04:06:12',
  requester: 'John Doe',
  trails: [
    { approver: 'Sekretaris', status: 'APPROVED', catatan: '', tanggal: '2026-07-22T08:10:00' },
    // Only Sekretaris has approved. DG Uker is currently active (CURRENT).
  ],
  ticket: null
};

export default function TrackingPage() {
  const [search, setSearch] = useState('');
  const [validationName, setValidationName] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<TrackingData | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (search.length < 3) {
      setError("Kode Pengajuan wajib diisi dengan benar.");
      return;
    }
    if (!validationName.trim()) {
      setError("Nama Lengkap wajib diisi untuk melacak pengajuan.");
      return;
    }
    
    setSearched(true);
    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions/${search.toUpperCase()}/tracking`);
      if (res.ok) {
        const result = await res.json();
        const reqName = result.requester || "";
        if (reqName.toLowerCase().trim() !== validationName.toLowerCase().trim()) {
          setError('Validasi gagal: Nama lengkap tidak cocok dengan pemilik tiket ini.');
        } else {
          setData(result);
        }
      } else {
        setError('Tiket tidak ditemukan. Pastikan kode pengajuan benar.');
      }
    } catch (err) {
      console.error(err);
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_SEKRETARIS': return 'Menunggu Sekretaris';
      case 'PENDING_DIREKTUR': return 'Menunggu Persetujuan';
      case 'PROSES_IT': return 'Eksekusi IT Support';
      case 'SELESAI': return 'Selesai';
      case 'DITOLAK': return 'Ditolak';
      default: return status;
    }
  };

  const formatText = (text: string, tipeLayananStr?: string, align: 'left' | 'center' | 'right' = 'left') => {
    if (!text) return null;
    const parts = text.split(/(?=\[)/g).filter(p => p.trim() !== '');
    const serviceNames = tipeLayananStr ? tipeLayananStr.split(',').map(s => s.trim()) : [];
    
    return (
      <div className={`flex flex-col gap-4 mt-2 w-full ${align === 'center' ? 'items-center' : align === 'right' ? 'items-end text-right' : 'items-start text-left'}`}>
        {parts.map((part, index) => {
          const match = part.match(/^\[([^\]]+)\](.*)/s);
          if (match) {
            let title = match[1].trim();
            // Override with actual service name for legacy data, unless it's a Remarks section
            if (title.toLowerCase() !== 'remarks tambahan' && serviceNames[index]) {
               title = serviceNames[index];
            }
            
            const borderClass = align === 'right' ? 'border-r-2 pr-3' : 'border-l-2 pl-3';
            const alignmentClass = align === 'right' ? 'items-end text-right' : 'items-start text-left';

            return (
              <div key={index} className={`flex flex-col gap-1 ${borderClass} border-[#D4A017]/40 w-fit max-w-full ${alignmentClass}`}>
                <span className="text-xs font-bold text-[#D4A017] uppercase tracking-widest">{title}</span>
                <span className="text-[12px] text-[#6B7280] leading-relaxed whitespace-pre-wrap">{match[2].trim()}</span>
              </div>
            );
          }
          return <div key={index} className={`text-[12px] text-[#6B7280] whitespace-pre-wrap ${align === 'center' ? 'text-left w-fit max-w-full' : align === 'right' ? 'text-right' : 'text-left'}`}>{part.trim()}</div>;
        })}
      </div>
    );
  };

  const renderSteps = () => {
    if (!data) return null;

    const steps = [];
    let isRejectedOverall = false;
    let currentFound = false;

    // Step 1: Diajukan
    steps.push({
      title: 'Pengajuan Diterima',
      desc: `Sistem menerima pengajuan layanan ${data.tipeLayanan} dari Karyawan.`,
      date: data.tanggalPengajuan,
      status: 'DONE',
      isRejected: false
    });

    const definedSteps = [
      { role: 'Sekretaris', statusMatch: 'PENDING_SEKRETARIS', title: 'Review Sekretaris', pendingDesc: 'Menunggu verifikasi oleh Sekretaris.', approvedDesc: 'Verifikasi telah diselesaikan oleh Sekretaris.' },
      { role: 'DG Uker', statusMatch: 'PENDING_DG_UKER', title: 'Persetujuan DG Uker', pendingDesc: 'Menunggu persetujuan DG Uker.', approvedDesc: 'Persetujuan telah diberikan oleh DG Uker.' },
      { role: 'DE Uker', statusMatch: 'PENDING_DE_UKER', title: 'Persetujuan DE Uker', pendingDesc: 'Menunggu persetujuan DE Uker.', approvedDesc: 'Persetujuan telah diberikan oleh DE Uker.' },
      { role: 'DG SDM', statusMatch: 'PENDING_DG_SDM', title: 'Persetujuan DG SDM', pendingDesc: 'Menunggu persetujuan DG SDM.', approvedDesc: 'Persetujuan telah diberikan oleh DG SDM.' },
      { role: 'Kadiv Operasional TI', statusMatch: 'PENDING_KADIV_OPSTI', title: 'Persetujuan Kadiv Operasional TI', pendingDesc: 'Menunggu persetujuan Kadiv Operasional TI.', approvedDesc: 'Persetujuan telah diberikan oleh Kadiv Operasional TI.' },
      { role: 'DG POT', statusMatch: 'PENDING_DG_POT', title: 'Persetujuan DG POT', pendingDesc: 'Menunggu persetujuan DG POT.', approvedDesc: 'Persetujuan telah diberikan oleh DG POT.' },
    ];

    for (const dStep of definedSteps) {
      const trail = data.trails.find(t => t.approver === dStep.role);
      
      if (trail) {
        if (trail.status === 'REJECTED') {
          steps.push({
            title: dStep.title,
            desc: trail.catatan,
            date: trail.tanggal,
            status: 'REJECTED',
            isRejected: true
          });
          isRejectedOverall = true;
        } else {
          steps.push({
            title: dStep.title,
            desc: dStep.approvedDesc,
            date: trail.tanggal,
            status: 'DONE',
            isRejected: false
          });
        }
      } else {
        if (isRejectedOverall) {
          steps.push({
            title: dStep.title,
            desc: 'Dibatalkan karena penolakan pada tahap sebelumnya.',
            date: null,
            status: 'PENDING',
            isRejected: false
          });
        } else if (data.status === dStep.statusMatch) {
           steps.push({
             title: dStep.title,
             desc: dStep.pendingDesc,
             date: null,
             status: 'CURRENT',
             isRejected: false
           });
           currentFound = true;
        } else if (currentFound) {
           steps.push({
             title: dStep.title,
             desc: 'Menunggu tahapan sebelumnya.',
             date: null,
             status: 'PENDING',
             isRejected: false
           });
        } else {
           steps.push({
             title: dStep.title,
             desc: 'Tidak diwajibkan untuk tipe layanan ini.',
             date: null,
             status: 'DONE',
             isRejected: false
           });
        }
      }
    }

    // Final Step: Eksekusi IT
    if (data.ticket) {
      steps.push({
        title: 'Penyelesaian IT Support',
        desc: data.ticket.catatanEksekusi,
        tipeLayanan: data.tipeLayanan,
        date: data.ticket.tanggalSelesai,
        status: 'DONE',
        isRejected: false,
        hasDetail: true,
        buktiUrl: data.ticket.buktiUrl
      });
    } else if (data.status === 'PROSES_IT') {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: 'Implementasi sistem atau akses sedang diproses oleh tim IT.',
        date: null,
        status: 'CURRENT',
        isRejected: false
      });
    } else if (isRejectedOverall) {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: 'Dibatalkan karena pengajuan ditolak.',
        date: null,
        status: 'PENDING',
        isRejected: false
      });
    } else {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: 'Menunggu tahapan persetujuan selesai.',
        date: null,
        status: 'PENDING',
        isRejected: false
      });
    }

    return steps;
  };

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-t from-[#FBF9F6] to-[#FFFFFF] font-['Inter']">

      <main className="flex-1 flex flex-col items-center pt-12 pb-24 px-4 w-full">
        <div className="flex flex-col items-center gap-3 mb-10 w-full max-w-[428px]">
          <div className="w-12 h-12 bg-[#27272A] rounded-xl flex items-center justify-center shadow-[0_10px_15px_-3px_rgba(0,0,0,0.1)] relative">
            <Search className="w-6 h-6 text-white z-10" />
          </div>
          <h1 className="text-[36px] leading-[40px] font-['Noto_Serif'] text-[#D4A017] text-center mt-2">Lacak Status Pengajuan</h1>
          <p className="text-[14px] leading-[20px] text-[#6B7280] text-center">
            Pantau perkembangan tiket dukungan Anda secara real-time atau tinjau riwayat akses yang telah disetujui sebelumnya.
          </p>
        </div>

        <form onSubmit={handleSearch} className="w-full max-w-[768px] h-auto sm:h-[58px] bg-[#FFFFFF] border border-[#F3F4F6] rounded-3xl sm:rounded-full shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] flex flex-col sm:flex-row items-stretch sm:items-center p-4 sm:p-2 mb-12 gap-3 sm:gap-0">
          <div className="hidden sm:block pl-4 pr-2">
            <Search className="w-5 h-5 text-[#9CA3AF]" />
          </div>
          <div className="flex items-center sm:hidden px-2 py-1 bg-gray-50 rounded-xl border border-gray-100">
            <Search className="w-5 h-5 text-[#9CA3AF] mr-2" />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="REQ-2026-ABCX" 
              className="flex-1 bg-transparent border-none outline-none text-[#374151] tracking-[1.6px] uppercase font-medium placeholder-[#D1D5DB] text-[16px]"
            />
          </div>
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="REQ-2026-ABCX" 
            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-[#374151] tracking-[1.6px] uppercase font-medium placeholder-[#D1D5DB] text-[16px] hidden sm:block"
          />
          <div className="w-px h-6 bg-[#E5E7EB] mx-2 hidden sm:block"></div>
          <input 
            type="text" 
            value={validationName}
            onChange={(e) => setValidationName(e.target.value)}
            placeholder="Nama Lengkap * (harus diisi)" 
            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-[#374151] placeholder-[#D1D5DB] text-[14px] px-2 sm:px-0 bg-gray-50 sm:bg-transparent rounded-xl sm:rounded-none py-3 sm:py-0 border border-gray-100 sm:border-none sm:block"
            required
          />
          <button type="submit" disabled={loading} className="w-full sm:w-[113px] h-[44px] sm:h-[40px] bg-[#D4A017] text-[#FFFFFF] text-[14px] sm:text-[12px] font-bold tracking-[1.2px] rounded-xl sm:rounded-full flex items-center justify-center hover:bg-[#b88500] transition-colors disabled:opacity-70 sm:ml-2">
            {loading ? '...' : 'CARI'}
          </button>
        </form>

        {searched && error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-xl text-center shadow-sm mb-12 max-w-[768px] w-full">
            <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-red-500" />
            <p className="font-bold">{error}</p>
          </div>
        )}

        {searched && data && (
          <div className="w-full max-w-[896px] bg-[#FFFFFF] border border-[#F3F4F6] rounded-[24px] shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-8 border-b border-[#F9FAFB] gap-4">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold text-[#9CA3AF] tracking-[1px] uppercase">KODE PENGAJUAN</span>
                <h2 className="text-[24px] font-bold text-[#1F2937] tracking-[-0.6px]">{data.kodePengajuan}</h2>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                {data && (
                  <button 
                    onClick={() => setShowResultModal(true)}
                    className="h-[34px] px-4 bg-[#D4A017] text-[#FFFFFF] rounded-full flex items-center justify-center text-[10px] font-bold tracking-[1px] uppercase shadow-sm hover:bg-[#b88500] transition-colors"
                  >
                    Detail Pengajuan
                  </button>
                )}
                <div className="h-[34px] bg-[#FEFCE8] border border-[#FEF9C3] rounded-full px-4 flex items-center gap-2">
                  {data.status === 'SELESAI' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#B38612]" />
                  ) : data.status === 'DITOLAK' ? (
                    <XCircle className="w-4 h-4 text-red-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-[#B38612]" />
                  )}
                  <span className="text-[10px] font-bold text-[#B38612] tracking-[0.5px] uppercase">
                    {getStatusText(data.status)}
                  </span>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-gray-50/20">
              <div className="relative w-full max-h-[600px] overflow-y-auto pr-2 rounded-xl scrollbar-thin scrollbar-thumb-gray-200">
                <div className="w-full max-w-[814px] mx-auto relative py-4">
                  <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-px bg-[#E5E7EB] -translate-x-1/2 z-0"></div>
                  <div className="md:hidden absolute left-[39px] top-8 bottom-8 w-px bg-[#E5E7EB] z-0"></div>
                  
                  <div className="flex flex-col gap-12 relative z-10 w-full">
                    {renderSteps()?.map((step, index) => {
                      const isLeft = index % 2 !== 0; // index 0 (Step 1) is Right side
                      const isRejected = step.status === 'REJECTED';
                      
                      return (
                        <div key={index} className="flex flex-row w-full relative">
                          {/* Left Side (Desktop) */}
                          <div className="hidden md:flex w-[347px] justify-end">
                            {isLeft && (
                              <div className={`w-[347px] p-6 rounded-xl flex flex-col items-start text-left border ${isRejected ? 'bg-[#FEF2F2] border-y-[#FECACA] border-r-[#FECACA] border-l-4 border-l-[#DC2626]' : 'bg-[#F9FAFB] border-[#F3F4F6]'}`}>
                                <div className="flex justify-between items-start w-full gap-2">
                                  <h4 className="text-[16px] font-bold text-[#1F2937]">
                                    {step.title} {isRejected && <span className="text-[#DC2626] font-bold">(REJECTED)</span>}
                                  </h4>
                                  {step.date && <span className="text-[12px] text-[#4B5563] shrink-0">{new Date(step.date + 'Z').toLocaleString('id-ID')}</span>}
                                </div>
                                <div className={`w-full mt-3 flex justify-start ${isRejected ? 'text-[14px] text-[#4B5563]' : 'text-[12px] text-[#6B7280]'}`}>
                                  {isRejected ? `"${step.desc}"` : formatText(step.desc, (step as any).tipeLayanan, 'left')}
                                </div>
                              </div>
                            )}
                          </div>

                          {/* Center Icon */}
                          <div className="w-[80px] md:w-[120px] flex justify-center shrink-0 items-start md:items-center pt-4 md:pt-0">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 
                              ${step.status === 'CURRENT' ? 'bg-[#FFFFFF] border-2 border-[#D4A017]' 
                              : step.status === 'PENDING' ? 'bg-gray-100 border-2 border-gray-200'
                              : isRejected ? 'bg-red-500' : 'bg-[#D4A017]'}`}
                            >
                              {step.status === 'CURRENT' ? (
                                <Clock className="w-5 h-5 text-[#D4A017]" />
                              ) : step.status === 'PENDING' ? (
                                <Clock className="w-5 h-5 text-gray-400" />
                              ) : isRejected ? (
                                <XCircle className="w-5 h-5 text-white" />
                              ) : (
                                <CheckCircle2 className="w-5 h-5 text-white" />
                              )}
                            </div>
                          </div>

                          {/* Right Side (Desktop) + Mobile Content */}
                          <div className="flex-1 md:w-[347px] flex justify-start">
                            {(!isLeft || true) /* on mobile, always show on right */ && (
                                <div className={`md:${!isLeft ? 'flex' : 'hidden'} w-full md:w-[347px] p-6 rounded-xl flex-col items-start text-left border ${isRejected ? 'bg-[#FEF2F2] border-y-[#FECACA] border-r-[#FECACA] border-l-4 border-l-[#DC2626]' : 'bg-[#F9FAFB] border-[#F3F4F6]'}`}>
                                <div className="flex justify-between items-start w-full gap-2">
                                  <h4 className="text-[16px] font-bold text-[#1F2937]">
                                    {step.title} {isRejected && <span className="text-[#DC2626] font-bold">(REJECTED)</span>}
                                  </h4>
                                  {step.date && <span className="text-[12px] text-[#4B5563] shrink-0">{new Date(step.date + 'Z').toLocaleString('id-ID')}</span>}
                                </div>
                                <div className={`w-full mt-3 flex justify-start ${isRejected ? 'text-[14px] text-[#4B5563]' : 'text-[12px] text-[#6B7280]'}`}>
                                  {isRejected ? `"${step.desc}"` : formatText(step.desc, (step as any).tipeLayanan, 'left')}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>



      {/* Result Modal */}
      {showResultModal && data && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="relative bg-[#FFFFFF] shadow-[0px_25px_50px_-12px_rgba(0,0,0,0.25)] rounded-[24px] flex flex-col items-center w-full max-w-[448px] p-6 sm:p-[32px] gap-[8px] font-['Inter'] max-h-[90vh] overflow-y-auto">
            
            {data.ticket ? (
              <>
                {/* Background */}
                <div className="w-[64px] h-[64px] bg-[#FEFCE8] rounded-full flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[#D4A017] text-[32px]" style={{ WebkitTextStroke: "1px #D4A017" }}>done</span>
                </div>
                
                {/* Heading 3 */}
                <div className="flex flex-col items-center pt-[16px] w-full shrink-0 mb-4">
                  <h3 className="font-['Noto_Serif'] font-normal text-xl sm:text-[24px] leading-tight sm:leading-[32px] text-center text-[#D4A017]">
                    Penyelesaian Selesai
                  </h3>
                </div>
                
                {/* Container for text */}
                <div className="flex flex-col items-start pb-[24px] w-full shrink-0">
                  <span className="font-bold text-[10px] uppercase text-[#9CA3AF] mb-1 tracking-widest text-left border-b border-gray-100 pb-1 w-full">Catatan Eksekusi</span>
                  <div className="w-full text-left">
                    {formatText(data.ticket.catatanEksekusi, data.tipeLayanan)}
                  </div>
                </div>
                
                {/* Background+Border */}
                <div className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[16px] flex flex-col p-4 sm:p-[24px] gap-3 sm:gap-[16px] shrink-0 box-border">
                  {/* Row 1 */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                    <div className="flex flex-col justify-center">
                      <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Dikerjakan Oleh</span>
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="font-semibold text-sm sm:text-[16px] leading-tight sm:leading-[24px] text-[#1F2937]">{data.ticket.executor}</span>
                    </div>
                  </div>
                  
                  {/* Row 2 */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                    <div className="flex flex-col justify-center">
                      <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Tanggal Selesai</span>
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="font-['Liberation_Mono',monospace] font-bold text-sm sm:text-[16px] leading-tight sm:leading-[24px] tracking-[0.8px] text-[#B38612]">
                        {new Date(data.ticket.tanggalSelesai + 'Z').toLocaleDateString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
                
                {/* Buttons */}
                <div className="flex flex-col items-start pt-4 sm:pt-[24px] gap-3 sm:gap-[12px] w-full shrink-0">
                  <a 
                    href={data.ticket.buktiUrl ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${data.ticket.buktiUrl}` : '#'}
                    target={data.ticket.buktiUrl ? "_blank" : "_self"}
                    rel={data.ticket.buktiUrl ? "noopener noreferrer" : ""}
                    className={`w-full h-11 sm:h-[40px] rounded-full flex items-center justify-center text-[#FFFFFF] font-bold text-xs sm:text-[12px] leading-[16px] tracking-[1.2px] uppercase shadow-[0px_4px_6px_-1px_rgba(0,0,0,0.1),0px_2px_4px_-2px_rgba(0,0,0,0.1)] transition-colors ${data.ticket.buktiUrl ? 'bg-[#D4A017] hover:bg-[#b88500]' : 'bg-[#D1D5DB] cursor-not-allowed'}`}
                    onClick={(e) => {
                      if (!data.ticket?.buktiUrl) e.preventDefault();
                    }}
                  >
                    {data.ticket.buktiUrl ? 'Lihat Bukti' : 'Tidak Ada Bukti'}
                  </a>
                  <button 
                    onClick={() => setShowResultModal(false)}
                    className="w-full h-11 sm:h-[42px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-full flex items-center justify-center text-[#6B7280] font-bold text-xs sm:text-[12px] leading-[16px] tracking-[1.2px] uppercase hover:bg-gray-50 transition-colors box-border"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : data.status === 'DITOLAK' ? (
              <>
                <div className="w-[64px] h-[64px] bg-red-50 rounded-full flex items-center justify-center shrink-0">
                  <XCircle className="w-8 h-8 text-red-500" />
                </div>
                <div className="flex flex-col items-center pt-[16px] w-full shrink-0 mb-4">
                  <h3 className="font-['Noto_Serif'] font-normal text-xl sm:text-[24px] leading-tight sm:leading-[32px] text-center text-red-600">
                    Pengajuan Ditolak
                  </h3>
                </div>
                {(() => {
                  const rejectedTrail = data.trails.find(t => t.status === 'REJECTED');
                  return (
                    <div className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[16px] flex flex-col p-4 sm:p-[24px] gap-3 sm:gap-[16px] shrink-0 box-border">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                        <div className="flex flex-col justify-center">
                          <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Ditolak Oleh</span>
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className="font-semibold text-sm sm:text-[16px] leading-tight sm:leading-[24px] text-[#1F2937]">{rejectedTrail?.approver || '-'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                        <div className="flex flex-col justify-center">
                          <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Alasan Penolakan</span>
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className="font-medium text-sm sm:text-[14px] leading-tight sm:leading-[20px] text-red-600 text-right">{rejectedTrail?.catatan || '-'}</span>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                        <div className="flex flex-col justify-center">
                          <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Tanggal Penolakan</span>
                        </div>
                        <div className="flex flex-col justify-center">
                          <span className="font-['Liberation_Mono',monospace] font-bold text-sm sm:text-[16px] leading-tight sm:leading-[24px] tracking-[0.8px] text-[#B38612]">
                            {rejectedTrail?.tanggal ? new Date(rejectedTrail.tanggal + 'Z').toLocaleDateString('id-ID') : '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })()}
                <div className="flex flex-col items-start pt-4 sm:pt-[24px] gap-3 sm:gap-[12px] w-full shrink-0">
                  <button 
                    onClick={() => setShowResultModal(false)}
                    className="w-full h-11 sm:h-[42px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-full flex items-center justify-center text-[#6B7280] font-bold text-xs sm:text-[12px] leading-[16px] tracking-[1.2px] uppercase hover:bg-gray-50 transition-colors box-border"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : data.status === 'PROSES_IT' ? (
              <>
                <div className="w-[64px] h-[64px] bg-blue-50 rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-8 h-8 text-blue-500" />
                </div>
                <div className="flex flex-col items-center pt-[16px] w-full shrink-0 mb-4">
                  <h3 className="font-['Noto_Serif'] font-normal text-xl sm:text-[24px] leading-tight sm:leading-[32px] text-center text-blue-600">
                    Proses Eksekusi IT
                  </h3>
                </div>
                <div className="w-full text-center pb-[24px] text-[#6B7280] text-sm">
                  Pengajuan Anda sedang dalam tahap eksekusi oleh tim IT Support. Silakan tunggu informasi lebih lanjut.
                </div>
                <div className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[16px] flex flex-col p-4 sm:p-[24px] gap-3 sm:gap-[16px] shrink-0 box-border">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                      <div className="flex flex-col justify-center">
                        <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Status</span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="font-semibold text-sm sm:text-[16px] leading-tight sm:leading-[24px] text-[#1F2937]">Sedang Dikerjakan</span>
                      </div>
                    </div>
                </div>
                <div className="flex flex-col items-start pt-4 sm:pt-[24px] gap-3 sm:gap-[12px] w-full shrink-0">
                  <button 
                    onClick={() => setShowResultModal(false)}
                    className="w-full h-11 sm:h-[42px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-full flex items-center justify-center text-[#6B7280] font-bold text-xs sm:text-[12px] leading-[16px] tracking-[1.2px] uppercase hover:bg-gray-50 transition-colors box-border"
                  >
                    Tutup
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="w-[64px] h-[64px] bg-[#FEFCE8] rounded-full flex items-center justify-center shrink-0">
                  <Clock className="w-8 h-8 text-[#D4A017]" />
                </div>
                <div className="flex flex-col items-center pt-[16px] w-full shrink-0 mb-4">
                  <h3 className="font-['Noto_Serif'] font-normal text-xl sm:text-[24px] leading-tight sm:leading-[32px] text-center text-[#D4A017]">
                    Menunggu Persetujuan
                  </h3>
                </div>
                <div className="w-full text-center pb-[24px] text-[#6B7280] text-sm">
                  Pengajuan Anda sedang dalam tahap persetujuan.
                </div>
                <div className="w-full bg-[#F9FAFB] border border-[#F3F4F6] rounded-[16px] flex flex-col p-4 sm:p-[24px] gap-3 sm:gap-[16px] shrink-0 box-border">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center w-full gap-1 sm:gap-0">
                      <div className="flex flex-col justify-center">
                        <span className="font-bold text-[10px] leading-[15px] tracking-[1px] uppercase text-[#9CA3AF]">Status Saat Ini</span>
                      </div>
                      <div className="flex flex-col justify-center">
                        <span className="font-semibold text-sm sm:text-[14px] leading-tight sm:leading-[20px] text-[#1F2937] text-right">{getStatusText(data.status)}</span>
                      </div>
                    </div>
                </div>
                <div className="flex flex-col items-start pt-4 sm:pt-[24px] gap-3 sm:gap-[12px] w-full shrink-0">
                  <button 
                    onClick={() => setShowResultModal(false)}
                    className="w-full h-11 sm:h-[42px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-full flex items-center justify-center text-[#6B7280] font-bold text-xs sm:text-[12px] leading-[16px] tracking-[1.2px] uppercase hover:bg-gray-50 transition-colors box-border"
                  >
                    Tutup
                  </button>
                </div>
              </>
            )}
            
          </div>
        </div>
      )}
    </div>
  );
}
