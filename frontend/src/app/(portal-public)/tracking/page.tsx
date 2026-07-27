"use client";
import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react';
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

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (search.length < 3) {
      setError("Kode Pengajuan wajib diisi dengan benar.");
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
        if (validationName.length > 0 && !reqName.toLowerCase().includes(validationName.toLowerCase().trim())) {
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
      { role: 'Sekretaris', title: 'Review Sekretaris', pendingDesc: 'Menunggu verifikasi oleh Sekretaris.', approvedDesc: 'Verifikasi telah diselesaikan oleh Sekretaris.' },
      { role: 'DG Uker', title: 'Persetujuan DG Uker', pendingDesc: 'Menunggu persetujuan DG Uker.', approvedDesc: 'Persetujuan telah diberikan oleh DG Uker.' },
      { role: 'DG SDM', title: 'Persetujuan DG SDM', pendingDesc: 'Menunggu persetujuan DG SDM.', approvedDesc: 'Persetujuan telah diberikan oleh DG SDM.' },
      { role: 'DG POT', title: 'Persetujuan DG POT', pendingDesc: 'Menunggu persetujuan DG POT.', approvedDesc: 'Persetujuan telah diberikan oleh DG POT.' },
      { role: 'Kadiv Operasional TI', title: 'Persetujuan Kadiv Operasional TI', pendingDesc: 'Menunggu persetujuan Kadiv Operasional TI.', approvedDesc: 'Persetujuan telah diberikan oleh Kadiv Operasional TI.' },
    ];

    for (const dStep of definedSteps) {
      if (isRejectedOverall) break;

      const trail = data.trails.find(t => t.approver === dStep.role);
      
      if (trail) {
        if (trail.status === 'REJECTED') {
          steps.push({
            title: dStep.title,
            desc: `Ditolak: ${trail.catatan}`,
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
        if (!currentFound) {
           steps.push({
             title: dStep.title,
             desc: dStep.pendingDesc,
             date: null,
             status: 'CURRENT',
             isRejected: false
           });
           currentFound = true;
        } else {
           steps.push({
             title: dStep.title,
             desc: 'Menunggu tahapan sebelumnya.',
             date: null,
             status: 'PENDING',
             isRejected: false
           });
        }
      }
    }

    if (!isRejectedOverall) {
      // Final Step: Eksekusi IT
      if (data.ticket) {
        steps.push({
          title: 'Penyelesaian IT Support',
          desc: `Penyelesaian telah dilakukan oleh ${data.ticket.executor}: ${data.ticket.catatanEksekusi}`,
          date: data.ticket.tanggalSelesai,
          status: 'DONE',
          isRejected: false
        });
      } else {
        if (!currentFound) {
          steps.push({
            title: 'Eksekusi IT Support',
            desc: 'Implementasi sistem atau akses sedang diproses oleh tim IT.',
            date: null,
            status: 'CURRENT',
            isRejected: false
          });
        } else {
          steps.push({
            title: 'Eksekusi IT Support',
            desc: 'Menunggu tahapan sebelumnya.',
            date: null,
            status: 'PENDING',
            isRejected: false
          });
        }
      }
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

        <form onSubmit={handleSearch} className="w-full max-w-[768px] h-[58px] bg-[#FFFFFF] border border-[#F3F4F6] rounded-full shadow-[0_4px_6px_-1px_rgba(0,0,0,0.1)] flex items-center p-2 mb-12">
          <div className="pl-4 pr-2">
            <Search className="w-5 h-5 text-[#9CA3AF]" />
          </div>
          <input 
            type="text" 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="REQ-2026-ABCX" 
            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-[#374151] tracking-[1.6px] uppercase font-medium placeholder-[#D1D5DB] text-[16px]"
          />
          <div className="w-px h-6 bg-[#E5E7EB] mx-2 hidden sm:block"></div>
          <input 
            type="text" 
            value={validationName}
            onChange={(e) => setValidationName(e.target.value)}
            placeholder="Nama Lengkap (Opsional)" 
            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-[#374151] placeholder-[#D1D5DB] text-[14px] hidden sm:block"
          />
          <button type="submit" disabled={loading} className="w-[113px] h-[40px] bg-[#D4A017] text-[#FFFFFF] text-[12px] font-bold tracking-[1.2px] rounded-full flex items-center justify-center hover:bg-[#b88500] transition-colors disabled:opacity-70 ml-2">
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
              <div className="h-[34px] bg-[#FEFCE8] border border-[#FEF9C3] rounded-full px-4 flex items-center gap-2 shrink-0">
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

            <div className="p-4 sm:p-6 bg-gray-50/20">
              <div className="relative flex justify-center w-full max-h-[600px] overflow-y-auto pr-2 rounded-xl scrollbar-thin scrollbar-thumb-gray-200">
                <div className="w-full max-w-[814px] relative py-4">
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
                              <div className={`w-[347px] p-6 rounded-xl flex flex-col items-end text-right border ${isRejected ? 'bg-red-50 border-red-200' : 'bg-[#F9FAFB] border-[#F3F4F6]'}`}>
                                <h4 className={`text-[16px] font-bold ${isRejected ? 'text-red-700' : 'text-[#1F2937]'}`}>{step.title}</h4>
                                <p className={`text-[12px] mt-1 ${isRejected ? 'text-red-600 font-medium' : 'text-[#6B7280]'}`}>{step.desc}</p>
                                {step.date && <span className="text-[10px] font-medium text-[#9CA3AF] mt-2">{new Date(step.date + 'Z').toLocaleString('id-ID')}</span>}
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
                              <div className={`md:${!isLeft ? 'flex' : 'hidden'} w-full md:w-[347px] p-6 rounded-xl flex-col items-start text-left border ${isRejected ? 'bg-red-50 border-red-200' : 'bg-[#F9FAFB] border-[#F3F4F6]'}`}>
                                <h4 className={`text-[16px] font-bold ${isRejected ? 'text-red-700' : 'text-[#1F2937]'}`}>{step.title}</h4>
                                <p className={`text-[12px] mt-1 ${isRejected ? 'text-red-600 font-medium' : 'text-[#6B7280]'}`}>{step.desc}</p>
                                {step.date && <span className="text-[10px] font-medium text-[#9CA3AF] mt-2">{new Date(step.date + 'Z').toLocaleString('id-ID')}</span>}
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

      {/* Footer */}
      <footer className="w-full h-[125px] bg-[#F8F9FA] border-t border-[#E2E2E5] flex flex-col justify-center items-center py-12 shrink-0">
        <div className="w-full max-w-[1280px] px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <span className="font-['Noto_Serif'] font-bold text-[18px] text-[#1A1C1E]">LPS</span>
            <span className="font-['Hanken_Grotesk'] font-normal text-[14px] text-[#5D5E61]">© 2024 Lembaga Penjamin Simpanan</span>
          </div>
          <div className="flex gap-8 text-[12px] font-['Hanken_Grotesk'] font-bold text-[#5D5E61] uppercase tracking-[1.2px]">
            <Link href="#" className="hover:text-gray-900 transition-colors">Bantuan IT</Link>
            <Link href="#" className="hover:text-gray-900 transition-colors">Panduan Pengguna</Link>
            <Link href="#" className="hover:text-gray-900 transition-colors">Kebijakan Privasi</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
