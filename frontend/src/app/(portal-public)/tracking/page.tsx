"use client";
import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, ShieldAlert, XCircle } from 'lucide-react';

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

export default function TrackingPage() {
  const [search, setSearch] = useState('');
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState<TrackingData | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (search.length < 3) return;
    
    setSearched(true);
    setLoading(true);
    setError('');
    setData(null);

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions/${search.toUpperCase()}/tracking`);
      if (res.ok) {
        const result = await res.json();
        setData(result);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SELESAI': return 'bg-green-100 text-green-700 border-green-200';
      case 'DITOLAK': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING_SEKRETARIS': return 'Menunggu Sekretaris';
      case 'PENDING_DIREKTUR': return 'Menunggu Direktur';
      case 'PROSES_IT': return 'Eksekusi IT Support';
      case 'SELESAI': return 'Selesai';
      case 'DITOLAK': return 'Ditolak';
      default: return status;
    }
  };

  // Build dynamic steps
  const renderSteps = () => {
    if (!data) return null;

    const steps = [];

    // Step 1: Diajukan
    steps.push({
      title: 'Pengajuan Diterima',
      desc: `Sistem menerima pengajuan layanan ${data.tipeLayanan} dari ${data.requester}.`,
      date: data.tanggalPengajuan,
      status: 'DONE',
      isRejected: false
    });

    // Step 2: Review Sekretaris
    const secTrail = data.trails.find(t => t.approver === 'Sekretaris');
    if (secTrail) {
      steps.push({
        title: 'Review Sekretaris',
        desc: secTrail.status === 'REJECTED' ? `Ditolak Sekretaris: ${secTrail.catatan}` : 'Nota Dinas telah diverifikasi oleh Sekretaris.',
        date: secTrail.tanggal,
        status: secTrail.status === 'REJECTED' ? 'REJECTED' : 'DONE',
        isRejected: secTrail.status === 'REJECTED'
      });
    } else if (data.status === 'PENDING_SEKRETARIS') {
      steps.push({
        title: 'Review Sekretaris',
        desc: 'Menunggu verifikasi Nota Dinas oleh Sekretaris.',
        date: null,
        status: 'CURRENT',
        isRejected: false
      });
    } else {
      steps.push({
        title: 'Review Sekretaris',
        desc: 'Menunggu.',
        date: null,
        status: 'PENDING',
        isRejected: false
      });
    }

    // Stop rendering further if rejected here
    if (data.status === 'DITOLAK' && secTrail?.status === 'REJECTED') return steps;

    // Step 3: Persetujuan Direktur
    const dirTrail = data.trails.find(t => t.approver === 'Direktur');
    if (dirTrail) {
      steps.push({
        title: 'Persetujuan Direktur',
        desc: dirTrail.status === 'REJECTED' ? `Ditolak Direktur: ${dirTrail.catatan}` : 'Telah disetujui oleh Direksi.',
        date: dirTrail.tanggal,
        status: dirTrail.status === 'REJECTED' ? 'REJECTED' : 'DONE',
        isRejected: dirTrail.status === 'REJECTED'
      });
    } else if (data.status === 'PENDING_DIREKTUR') {
      steps.push({
        title: 'Persetujuan Direktur',
        desc: 'Menunggu persetujuan final dari Direksi.',
        date: null,
        status: 'CURRENT',
        isRejected: false
      });
    } else if (data.status === 'PENDING_SEKRETARIS') {
      steps.push({
        title: 'Persetujuan Direktur',
        desc: 'Menunggu tahapan sebelumnya.',
        date: null,
        status: 'PENDING',
        isRejected: false
      });
    }

    // Stop rendering further if rejected here
    if (data.status === 'DITOLAK' && dirTrail?.status === 'REJECTED') return steps;

    // Step 4: Eksekusi IT
    if (data.ticket) {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: `Selesai dieksekusi oleh ${data.ticket.executor}: ${data.ticket.catatanEksekusi}`,
        date: data.ticket.tanggalSelesai,
        status: 'DONE',
        isRejected: false
      });
    } else if (data.status === 'PROSES_IT') {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: 'Implementasi sistem atau akses sedang diproses oleh tim IT.',
        date: null,
        status: 'CURRENT',
        isRejected: false
      });
    } else if (data.status !== 'DITOLAK') {
      steps.push({
        title: 'Eksekusi IT Support',
        desc: 'Menunggu tahapan sebelumnya.',
        date: null,
        status: 'PENDING',
        isRejected: false
      });
    }

    return steps;
  };

  return (
    <div className="max-w-3xl mx-auto w-full px-4 sm:px-6">
      
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary rounded-2xl mb-6 shadow-sm">
          <Search className="w-8 h-8 text-secondary-foreground" />
        </div>
        <h1 className="text-4xl font-extrabold mb-4 font-heading text-primary">Lacak Pengajuan</h1>
        <p className="text-muted-foreground">Masukkan kode registrasi Anda untuk melihat status secara real-time.</p>
      </div>

      <form onSubmit={handleSearch} className="relative flex items-center mb-16 shadow-lg rounded-full">
        <Search className="absolute left-6 text-muted-foreground w-6 h-6" />
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Contoh: REQ-2026-XXXX" 
          className="w-full bg-card border-2 border-outline py-5 pl-16 pr-32 rounded-full text-lg focus:outline-none focus:border-primary transition-colors uppercase font-mono tracking-widest"
        />
        <button 
          type="submit"
          disabled={loading}
          className="absolute right-3 top-3 bottom-3 bg-primary text-white px-8 rounded-full font-bold text-sm tracking-widest uppercase hover:bg-[#b88500] transition-colors disabled:bg-secondary disabled:cursor-not-allowed"
        >
          {loading ? '...' : 'CARI'}
        </button>
      </form>

      {searched && error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-6 rounded-xl text-center shadow-sm">
          <ShieldAlert className="w-10 h-10 mx-auto mb-3 text-red-500" />
          <p className="font-bold">{error}</p>
        </div>
      )}

      {searched && data && (
        <div className="bg-card border border-outline rounded-3xl p-8 shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-outline pb-6 mb-8 gap-4">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-widest mb-1 font-bold">Status Tiket</p>
              <h2 className="text-2xl font-bold font-mono tracking-wider">{data.kodePengajuan}</h2>
            </div>
            <div className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest border ${getStatusColor(data.status)} flex items-center gap-2 shadow-sm`}>
              {data.status === 'SELESAI' ? <CheckCircle2 className="w-4 h-4" /> : data.status === 'DITOLAK' ? <XCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
              {getStatusText(data.status)}
            </div>
          </div>

          <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-outline">
            
            {renderSteps()?.map((step, index) => {
              let Icon = CheckCircle2;
              let circleColor = 'bg-primary text-white border-card';
              let boxColor = 'bg-background border-outline';
              let textColor = 'text-foreground';
              
              if (step.status === 'CURRENT') {
                Icon = Clock;
                circleColor = 'bg-primary/20 text-primary border-card animate-pulse ring-4 ring-primary/20';
                boxColor = 'bg-primary/5 border-primary/30 shadow-md';
                textColor = 'text-primary';
              } else if (step.status === 'PENDING') {
                Icon = Clock;
                circleColor = 'bg-secondary text-secondary-foreground border-card';
                boxColor = 'bg-background/50 border-outline/50 opacity-50';
                textColor = 'text-muted-foreground';
              } else if (step.status === 'REJECTED') {
                Icon = XCircle;
                circleColor = 'bg-red-500 text-white border-card ring-4 ring-red-500/20';
                boxColor = 'bg-red-50 border-red-200 shadow-md';
                textColor = 'text-red-700';
              }

              return (
                <div key={index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-4 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 ${circleColor}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className={`w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] border p-5 rounded-xl transition-all ${boxColor}`}>
                    <h3 className={`font-bold ${textColor}`}>{step.title}</h3>
                    <p className={`text-sm mt-1 ${step.status === 'REJECTED' ? 'text-red-600 font-medium' : 'text-muted-foreground'}`}>{step.desc}</p>
                    {step.date && (
                      <span className="text-xs mt-3 block font-mono text-secondary/60">
                        {new Date(step.date).toLocaleString('id-ID')}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
            
          </div>
        </div>
      )}

    </div>
  );
}
