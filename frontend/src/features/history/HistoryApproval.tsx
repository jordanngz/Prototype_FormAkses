"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';

interface HistoryItem {
  kodePengajuan: string;
  kategoriPemohon: string;
  tanggal: string;
  layanan: string;
  pemohon: string;
  nik: string;
  group: string;
  jenisPermintaan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  status: string;
  posisi: string;
  deskripsi: string;
}

interface HistoryApprovalProps {
  role: 'Sekretaris' | 'AppSupport' | 'DIREKTUR';
  title: string;
  subtitle: string;
  approvalLink: string;
}

export default function HistoryApproval({ role, title, subtitle, approvalLink }: HistoryApprovalProps) {
  const [data, setData] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [loadingTracking, setLoadingTracking] = useState(false);

  useEffect(() => {
    if (selectedItem) {
      fetchTracking(selectedItem.kodePengajuan);
    } else {
      setTrackingData(null);
    }
  }, [selectedItem]);

  const fetchTracking = async (kode: string) => {
    setLoadingTracking(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions/${kode}/tracking`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        setTrackingData(json);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingTracking(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on new search
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1); // Reset page on new filter
  }, [filterStatus]);

  useEffect(() => {
    fetchHistory();
  }, [page, pageSize, debouncedSearch, filterStatus]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login';
        return;
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions/history?search=${debouncedSearch}&filter=${filterStatus}&page=${page}&pageSize=${pageSize}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (res.ok) {
        const json = await res.json();
        setData(json.data || []);
        setTotalPages(json.totalPages || 1);
        setTotalItems(json.totalItems || 0);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === 'SELESAI') return <div className="w-[25px] h-[25px] rounded-full bg-[#15803D] flex items-center justify-center text-white"><span className="material-symbols-outlined text-[16px]">check</span></div>;
    if (status === 'DITOLAK') return <div className="w-[25px] h-[25px] rounded-full bg-[#EE404C] flex items-center justify-center text-white"><span className="material-symbols-outlined text-[16px]">close</span></div>;
    return <div className="w-[25px] h-[25px] rounded-full bg-[#C5A02B] flex items-center justify-center text-white"><span className="material-symbols-outlined text-[16px]">hourglass_empty</span></div>;
  };

  const getBadge = (status: string) => {
    if (status === 'SELESAI') return <span className="bg-[#F0FDF4] text-[#15803D] px-3 py-1 rounded-full text-sm font-semibold border border-[#BBF7D0]">Disetujui</span>;
    if (status === 'DITOLAK') return <span className="bg-[#FEF2F2] text-[#DC2626] px-3 py-1 rounded-full text-sm font-semibold border border-[#FEE2E2]">Ditolak</span>;
    return <span className="bg-[#FFFBEB] text-[#B45309] px-3 py-1 rounded-full text-sm font-semibold border border-[#FEF3C7]">Diproses</span>;
  };

  const formatText = (text: string) => {
    if (!text) return '-';
    // Split the text before every '[' to create separate lines
    const parts = text.split(/(?=\[)/g).filter(p => p.trim() !== '');
    
    if (parts.length <= 1) {
      return <span className="whitespace-pre-wrap">{text}</span>;
    }
    
    return (
      <div className="flex flex-col gap-2">
        {parts.map((part, index) => {
          // Optionally bold the bracketed part for better readability
          const match = part.match(/^(\[[^\]]+\])([\s\S]*)/);
          if (match) {
            return (
              <div key={index} className="flex flex-col">
                <span className="font-semibold text-current opacity-90">{match[1]}</span>
                <span className="whitespace-pre-wrap pl-2 border-l-2 border-current border-opacity-20 mt-1">{match[2].trim()}</span>
              </div>
            );
          }
          return <div key={index} className="whitespace-pre-wrap">{part.trim()}</div>;
        })}
      </div>
    );
  };

  const selectFilter = (status: string) => {
    setFilterStatus(status);
    setShowFilterMenu(false);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F9FAFB]" onClick={() => showFilterMenu && setShowFilterMenu(false)}>
      {/* Header */}
      <header className="bg-[#FAF9F6] border-b border-[#CAC4D0] py-4 sm:py-0 sm:h-[76px] flex flex-col sm:flex-row items-stretch sm:items-center px-4 sm:px-6 justify-between flex-shrink-0 gap-4 sm:gap-0">
        <div className="flex justify-between items-center sm:w-auto w-full">
          <div className="flex flex-col items-start sm:mr-8 text-left">
            <h1 className="font-['Public_Sans'] font-bold text-lg sm:text-[20px] leading-tight sm:leading-[28px] text-[#D4AF37] tracking-[-0.5px]">{title}</h1>
            <span className="font-['Public_Sans'] font-semibold text-[10px] leading-[15px] tracking-[1px] text-[#4A4A4A] uppercase">{subtitle}</span>
          </div>
          
          <Link href="/login" className="sm:hidden flex items-center justify-center p-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors border border-red-100">
            <span className="material-symbols-outlined text-[20px]">logout</span>
          </Link>
        </div>
        
        <div className="flex items-center gap-6 sm:ml-8 lg:ml-16 justify-start w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          <Link href={approvalLink} className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#939393] hover:text-[#111827] transition-colors pb-1 sm:pb-0 whitespace-nowrap">Persetujuan</Link>
          <span className="font-['Public_Sans'] font-bold text-base sm:text-[20px] text-[#D4AF37] border-b-2 border-[#D4AF37] pb-1 sm:border-0 sm:pb-0 whitespace-nowrap">Riwayat</span>
        </div>

        <Link href="/login" className="hidden sm:flex items-center justify-center gap-2 px-4 py-1.5 border border-[#CAC4D0] rounded hover:bg-gray-100 transition-colors text-black">
          <span className="material-symbols-outlined text-[16px]">logout</span>
          <span className="font-['Public_Sans'] font-medium text-[14px]">Logout</span>
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-4 sm:p-8 max-w-[1440px] mx-auto w-full overflow-hidden">
        <h1 className="font-['Noto_Serif'] font-bold text-2xl sm:text-[30px] leading-tight sm:leading-[36px] text-[#111827] mb-6 sm:mb-8 text-center sm:text-left">Riwayat Pengajuan</h1>

        {/* Filters and Search */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center bg-white p-4 border border-[#E5E7EB] border-b-0 rounded-t-lg gap-4 sm:gap-0">
          <div className="relative w-full max-w-[600px]">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-[18px]">search</span>
            <input 
              type="text" 
              placeholder="Cari request..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-[#D1D5DB] rounded-md text-sm outline-none focus:border-[#D4AF37]"
            />
          </div>
          <div className="relative sm:ml-4 w-full sm:w-auto" onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 border border-[#D1D5DB] bg-white rounded-[6px] text-[#374151] font-medium text-[14px] leading-[20px] hover:bg-gray-50 h-[38px] min-w-[91.78px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/50"
            >
              <span className="material-symbols-outlined text-[16px]">filter_list</span>
              {filterStatus === "All" ? "Filter" : filterStatus}
            </button>
            
            {showFilterMenu && (
              <div className="absolute right-0 left-0 sm:left-auto mt-2 w-full sm:w-48 bg-white border border-[#E5E7EB] rounded-md shadow-lg z-50 py-1 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
                <button 
                  onClick={() => selectFilter("All")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${filterStatus === "All" ? "bg-gray-50 text-[#D4AF37] font-semibold" : "text-[#374151]"}`}
                >
                  Semua Status {filterStatus === "All" && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
                <button 
                  onClick={() => selectFilter("Disetujui")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${filterStatus === "Disetujui" ? "bg-[#F0FDF4] text-[#15803D] font-semibold" : "text-[#374151]"}`}
                >
                  Disetujui {filterStatus === "Disetujui" && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
                <button 
                  onClick={() => selectFilter("Diproses")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${filterStatus === "Diproses" ? "bg-[#FFFBEB] text-[#B45309] font-semibold" : "text-[#374151]"}`}
                >
                  Diproses {filterStatus === "Diproses" && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
                <button 
                  onClick={() => selectFilter("Ditolak")}
                  className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 transition-colors flex items-center justify-between ${filterStatus === "Ditolak" ? "bg-[#FEF2F2] text-[#DC2626] font-semibold" : "text-[#374151]"}`}
                >
                  Ditolak {filterStatus === "Ditolak" && <span className="material-symbols-outlined text-[16px]">check</span>}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Data Table */}
        <div className="flex-1 flex flex-col bg-white border border-[#E5E7EB] rounded-b-lg overflow-hidden">
          <div className="flex-1 overflow-auto">
            <table className="w-full min-w-[1000px] text-left border-collapse">
              <thead className="bg-[#F9FAFB] sticky top-0 z-10 border-b border-[#E5E7EB]">
                <tr>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase w-20 text-center">Status</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase">Tanggal</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase">Pemohon & NIK</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase">Group</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase">Layanan</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase">Posisi / Status</th>
                  <th className="px-6 py-4 text-[#6B7280] font-semibold text-xs tracking-wider uppercase text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4F6]">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-[#6B7280] animate-pulse">Memuat data riwayat...</td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-[#6B7280]">Tidak ada data riwayat.</td>
                  </tr>
                ) : (
                  data.map((item, index) => (
                    <tr key={item.kodePengajuan} className={`hover:bg-gray-50 ${index % 2 !== 0 ? 'bg-[#FAFAFA]' : ''}`}>
                      <td className="px-6 py-4 text-sm text-center">
                        <div className="flex justify-center">
                          {getStatusIcon(item.status)}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#374151]">
                        {new Date(item.tanggal + 'Z').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm text-[#374151]">
                        <div className="font-medium capitalize">{item.pemohon}</div>
                        <div className="text-xs text-[#6B7280]">{item.nik || '-'}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-[#374151] uppercase">{item.group || '-'}</td>
                      <td className="px-6 py-4 text-sm text-[#374151]">{item.layanan}</td>
                      <td className="px-6 py-4 text-sm text-[#374151] capitalize">{item.posisi}</td>
                      <td className="px-6 py-4 text-sm text-center">
                        <button 
                          onClick={() => setSelectedItem(item)}
                          className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#E5E7EB] hover:bg-gray-100 text-[#9CA3AF] transition-colors"
                        >
                          <span className="material-symbols-outlined text-[18px]">visibility</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row justify-between items-center p-4 sm:p-6 border-t border-[#E5E7EB] bg-white mt-auto flex-shrink-0 gap-4 sm:gap-0">
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <span className="text-sm text-[#9CA3AF] mr-2">Tampilkan:</span>
              {[10, 20, 50].map((size) => (
                <button 
                  key={size}
                  onClick={() => setPageSize(size)}
                  className={`w-8 h-8 flex items-center justify-center rounded text-sm font-medium transition-colors ${pageSize === size ? 'bg-[#D4AF37] text-white' : 'text-[#6B7280] hover:bg-gray-100'}`}
                >
                  {size}
                </button>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto justify-center">
              <span className="text-sm text-[#9CA3AF] mb-2 sm:mb-0 sm:mr-4">Showing {(page - 1) * pageSize + 1} to {Math.min(page * pageSize, totalItems)} of {totalItems}</span>
              <div className="flex items-center gap-1 sm:gap-2">
                <button 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="w-8 h-8 flex items-center justify-center rounded border border-[#E5E7EB] text-[#9CA3AF] disabled:opacity-50 hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                
                {Array.from({ length: totalPages }).map((_, i) => (
                  <button 
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`hidden sm:flex w-8 h-8 items-center justify-center rounded text-sm font-medium transition-colors ${page === i + 1 ? 'bg-[#D4AF37] text-white' : 'text-[#6B7280] hover:bg-gray-100'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                
                <span className="sm:hidden text-sm font-medium text-[#374151] px-2">{page} / {totalPages}</span>

                <button 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="w-8 h-8 flex items-center justify-center rounded border border-[#E5E7EB] text-[#9CA3AF] disabled:opacity-50 hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="bg-white rounded-lg shadow-2xl w-full max-w-[768px] max-h-[90vh] flex flex-col border border-[#E5E7EB]">
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 px-6 bg-[#F9FAFB] border-b border-[#E5E7EB] flex-shrink-0 gap-3 sm:gap-0">
              <div className="flex items-center gap-3">
                {getStatusIcon(selectedItem.status)}
                <h2 className="font-['Noto_Serif'] font-bold text-xl sm:text-2xl text-[#111827]">
                  {selectedItem.status === 'SELESAI' ? 'Disetujui' : selectedItem.status === 'DITOLAK' ? 'Ditolak' : 'Diproses'}
                </h2>
              </div>
              <div className="self-start sm:self-auto">{getBadge(selectedItem.status)}</div>
            </div>

            {/* Modal Body */}
            <div className="p-4 sm:p-8 flex flex-col gap-6 sm:gap-8 overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-y-8 sm:gap-x-12">
                <div>
                  <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Reference Code</p>
                  <p className="text-lg font-medium text-[#111827]">{selectedItem.kodePengajuan}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Pemohon & NIK</p>
                  <p className="text-lg font-medium text-[#111827] capitalize">{selectedItem.pemohon} ({selectedItem.nik || '-'})</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Group Pemohon</p>
                  <p className="text-lg font-medium text-[#111827] uppercase">{selectedItem.group || '-'}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Jenis Permintaan</p>
                  <p className="text-lg font-medium text-[#111827] capitalize">{selectedItem.jenisPermintaan || '-'}</p>
                </div>
              </div>

              <div className="w-full">
                <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Layanan yang diajukan</p>
                <p className="font-['Noto_Serif'] font-bold text-xl text-[#C5A02B]">{selectedItem.layanan}</p>
              </div>

              <div className="w-full">
                <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Periode Layanan</p>
                <p className="text-lg font-medium text-[#111827]">
                  {selectedItem.tanggalMulai ? new Date(selectedItem.tanggalMulai).toLocaleDateString('id-ID') : '-'} s.d. {selectedItem.tanggalSelesai ? new Date(selectedItem.tanggalSelesai).toLocaleDateString('id-ID') : '-'}
                </p>
              </div>

              <div className="w-full">
                <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-1">Deskripsi / Kebutuhan Custom</p>
                <div className="bg-[#F9FAFB] p-4 rounded-md border border-[#E5E7EB] mt-1 max-h-[150px] overflow-y-auto">
                  <div className="text-base text-[#374151] leading-relaxed">
                    {formatText(selectedItem.deskripsi)}
                  </div>
                </div>
              </div>

              {loadingTracking ? (
                <div className="w-full text-center py-4 text-[#6B7280] animate-pulse">Memuat catatan approval...</div>
              ) : trackingData?.trails?.length > 0 || trackingData?.ticket ? (
                <div className="w-full">
                  <p className="text-xs font-semibold tracking-[1.2px] uppercase text-[#6B7280] mb-3">Catatan Approval & Eksekusi (Remarks)</p>
                  <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-2">
                    {trackingData.trails?.map((t: any, i: number) => (
                      <div key={i} className="bg-[#F9FAFB] p-4 rounded-md border border-[#E5E7EB] flex flex-col gap-1">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-semibold text-[#111827]">{t.approver} <span className="text-[#6B7280] font-normal">({t.status})</span></p>
                          <p className="text-xs text-[#9CA3AF]">{new Date(t.tanggal + 'Z').toLocaleString('id-ID')}</p>
                        </div>
                        <p className="text-sm text-[#374151] italic mt-1">"{t.catatan || 'Tanpa catatan'}"</p>
                      </div>
                    ))}
                    
                    {trackingData.ticket && (
                      <>
                        {trackingData.trails?.length > 0 && (
                          <div className="flex items-center gap-4 my-2">
                            <div className="h-px bg-[#E5E7EB] flex-1"></div>
                            <span className="text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">Hasil Eksekusi</span>
                            <div className="h-px bg-[#E5E7EB] flex-1"></div>
                          </div>
                        )}
                        <div className="bg-[#F0FDF4] p-5 rounded-md border-l-4 border-l-[#15803D] border-[#BBF7D0] flex flex-col gap-3 shadow-sm">
                          <div className="flex justify-between items-start">
                            <p className="text-sm font-semibold text-[#15803D] flex items-center gap-2">
                              <span className="material-symbols-outlined text-[18px]">engineering</span>
                              {trackingData.ticket.executor} 
                              <span className="bg-[#15803D] text-white text-[10px] px-2 py-0.5 rounded-full font-medium ml-2">DONE</span>
                            </p>
                            <p className="text-xs font-medium text-[#15803D]/70">{trackingData.ticket.tanggalSelesai ? new Date(trackingData.ticket.tanggalSelesai + 'Z').toLocaleString('id-ID') : '-'}</p>
                          </div>
                          <div className="text-base text-[#15803D] italic mt-1">
                            {formatText(trackingData.ticket.catatanEksekusi || 'Selesai tanpa catatan')}
                          </div>
                          {trackingData.ticket.buktiUrl && (
                            <a 
                              href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}${trackingData.ticket.buktiUrl}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/20 rounded-md hover:bg-[#15803D]/20 transition-colors text-xs font-bold w-fit"
                            >
                              <span className="material-symbols-outlined text-sm">visibility</span> Lihat Bukti Eksekusi
                            </a>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="bg-[#F9FAFB] p-4 sm:p-5 px-6 sm:px-8 flex justify-end border-t border-[#F3F4F6] flex-shrink-0">
              <button 
                onClick={() => setSelectedItem(null)}
                className="w-full sm:w-auto bg-[#C5A02B] text-white px-10 py-3 rounded-md font-semibold hover:bg-[#A38221] transition-colors shadow-sm"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
