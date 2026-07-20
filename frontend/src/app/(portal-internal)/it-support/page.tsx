"use client";
import React, { useState } from 'react';
import Link from 'next/link';

// Dummy Data
const DUMMY_TICKETS = [
  { id: 'REQ-2026-ABCX', requester: 'John Doe', type: 'Baru', date: '20 Jul 2026', status: 'PROSES_IT', urgent: true },
  { id: 'REQ-2026-DEFY', requester: 'Jane Smith', type: 'Perubahan', date: '19 Jul 2026', status: 'PROSES_IT', urgent: false },
  { id: 'REQ-2026-GHIZ', requester: 'Budi Santoso', type: 'Baru', date: '18 Jul 2026', status: 'PROSES_IT', urgent: false },
];

export default function ITSupportPortal() {
  const [activeTicket, setActiveTicket] = useState(DUMMY_TICKETS[0]);
  const [executionNote, setExecutionNote] = useState('');

  return (
    <div className="flex h-screen overflow-hidden bg-surface text-on-surface w-full">
      
      {/* Panel Kiri: Master List */}
      <aside className="w-[30%] min-w-[300px] overflow-y-auto border-r border-outline-variant bg-surface-container-lowest flex flex-col">
        <div className="p-4 border-b border-outline-variant sticky top-0 bg-surface-container-lowest z-10">
          <div className="flex justify-between items-center mb-4">
            <h1 className="font-headline-lg text-xl text-primary font-bold">IT Support Panel</h1>
            <Link href="/login" className="material-symbols-outlined text-outline hover:text-error transition-colors" title="Logout">logout</Link>
          </div>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-sm">search</span>
            <input 
              type="text" 
              placeholder="Cari Tiket..." 
              className="w-full pl-9 pr-3 py-2 bg-surface border border-outline-variant rounded-DEFAULT text-sm focus:border-primary focus:outline-none transition-colors"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
          {DUMMY_TICKETS.map(ticket => (
            <div 
              key={ticket.id}
              onClick={() => setActiveTicket(ticket)}
              className={`p-4 rounded-DEFAULT border cursor-pointer transition-all ${activeTicket.id === ticket.id ? 'border-primary bg-surface-container-low shadow-sm' : 'border-outline-variant bg-surface hover:border-primary'}`}
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-label-md uppercase font-bold text-primary">{ticket.id}</span>
                {ticket.urgent && <span className="bg-error-container text-on-error-container text-xs px-2 py-1 rounded font-bold">URGENT</span>}
              </div>
              <p className="font-title-md text-on-surface mb-1">{ticket.requester}</p>
              <div className="flex justify-between items-center text-xs text-secondary">
                <span>{ticket.type}</span>
                <span>{ticket.date}</span>
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Panel Kanan: Detail & Eksekusi */}
      <main className="flex-1 overflow-y-auto bg-surface relative flex flex-col">
        {activeTicket ? (
          <>
            <div className="p-8 border-b border-outline-variant bg-surface-container-lowest">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-label-md bg-primary-container text-on-primary-container px-3 py-1 rounded-full uppercase tracking-wider">
                  Approved by Direksi
                </span>
                <span className="font-body-sm text-secondary">Menunggu Eksekusi TI</span>
              </div>
              <h2 className="font-display-lg text-3xl text-on-surface mb-1">Tiket: {activeTicket.id}</h2>
              <p className="text-secondary font-body-lg">Pemohon: {activeTicket.requester} | Jenis: {activeTicket.type}</p>
            </div>

            <div className="p-8 flex-1 flex flex-col gap-8">
              
              {/* Ticket Details */}
              <div className="bg-surface-container-lowest p-6 border border-outline-variant rounded-xl shadow-sm">
                <h3 className="font-title-md font-bold text-lg mb-4 flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">description</span> Detail Permintaan
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-secondary uppercase tracking-wider mb-1">Layanan</p>
                    <p className="font-body-lg text-on-surface font-semibold">Email & VPN Access</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary uppercase tracking-wider mb-1">Keterangan Tambahan</p>
                    <p className="font-body-lg text-on-surface">Mohon dibuatkan akun untuk remote worker.</p>
                  </div>
                  <div>
                    <p className="text-sm text-secondary uppercase tracking-wider mb-1">Status Persetujuan</p>
                    <p className="font-body-lg text-primary font-bold">100% Disetujui</p>
                  </div>
                </div>
              </div>

              {/* Work Area / Form Eksekusi */}
              <div className="bg-surface-container-low p-6 rounded-xl border border-outline-variant shadow-sm flex flex-col gap-4">
                <h3 className="font-title-md font-bold text-lg flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">build</span> Form Eksekusi TI
                </h3>
                
                <div className="flex flex-col gap-2">
                  <label className="font-label-md uppercase tracking-wider text-on-surface-variant">Catatan Eksekusi (Wajib)</label>
                  <textarea 
                    className="w-full min-h-[100px] border-2 border-outline-variant rounded-DEFAULT p-3 focus:border-primary focus:outline-none transition-colors bg-surface-container-lowest"
                    placeholder="Contoh: User ID andi.s telah dibuat dengan IP 192.168.1.10. Konfigurasi VPN selesai."
                    value={executionNote}
                    onChange={(e) => setExecutionNote(e.target.value)}
                  ></textarea>
                </div>

                <div className="flex flex-col gap-2">
                  <label className="font-label-md uppercase tracking-wider text-on-surface-variant">Bukti Konfigurasi (Opsional)</label>
                  <div className="border-2 border-dashed border-outline-variant rounded-DEFAULT p-6 flex flex-col items-center justify-center bg-surface-container-lowest hover:bg-surface-container-high hover:border-primary transition-colors cursor-pointer group">
                    <span className="material-symbols-outlined text-3xl text-outline group-hover:text-primary mb-2 transition-colors">cloud_upload</span>
                    <p className="font-body-sm text-on-surface text-center">Tarik file ke sini atau klik untuk mengunggah</p>
                  </div>
                </div>

                <button 
                  disabled={!executionNote.trim()} 
                  className={`mt-4 w-full py-4 rounded-DEFAULT font-label-md uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${executionNote.trim() ? 'bg-primary text-on-primary hover:bg-surface-tint cursor-pointer shadow-md' : 'bg-surface-variant text-outline cursor-not-allowed'}`}
                >
                  <span className="material-symbols-outlined">check_circle</span>
                  Submit Hasil & Selesai
                </button>
              </div>

            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-secondary">
            <p>Pilih tiket dari daftar di sebelah kiri.</p>
          </div>
        )}
      </main>
    </div>
  );
}
