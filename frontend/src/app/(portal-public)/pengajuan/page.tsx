"use client";
import React, { useState } from 'react';

export default function PengajuanForm() {
  const [lampiranNd, setLampiranNd] = useState('tidak_ada');
  const [jenisPermintaan, setJenisPermintaan] = useState('baru');
  const [layanan, setLayanan] = useState([{ id: 1, jenis: '', detail: '' }]);
  const [showModal, setShowModal] = useState(false);

  const handleAddLayanan = () => {
    setLayanan([...layanan, { id: Date.now(), jenis: '', detail: '' }]);
  };

  const handleRemoveLayanan = (id: number) => {
    setLayanan(layanan.filter((item) => item.id !== id));
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [returnedKode, setReturnedKode] = useState('REQ-2026-LPS-912');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const payload = {
        tipeLayanan: layanan.map(l => {
          const selectElement = document.querySelector(`select[name="jenisLayanan_${l.id}"]`) as HTMLSelectElement;
          return selectElement ? selectElement.value : 'Layanan';
        }).join(', '),
        deskripsi: layanan.map(l => l.detail).join(' | ') || 'Permintaan akses baru'
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setReturnedKode(data.kodePengajuan);
        setShowModal(true);
      } else {
        alert('Gagal mengirim pengajuan, silakan coba lagi.');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan jaringan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="bg-secondary text-on-secondary py-20 px-6">
        <div className="max-w-container-max mx-auto text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 font-heading">Public Portal Request Form</h1>
          <p className="text-on-secondary/70 text-lg max-w-2xl leading-relaxed">
            Silakan lengkapi rincian permintaan layanan teknis Anda. Pastikan semua bidang wajib diisi dengan akurat untuk pemrosesan yang tepat waktu.
          </p>
        </div>
      </div>

      <div className="w-full max-w-container-max mx-auto px-6 -mt-10 pb-32">
        <form onSubmit={handleSubmit} className="flex flex-col gap-8">
          
          {/* Section: Pemohon */}
          <section className="bg-surface p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-outline pb-4">
              <span className="material-symbols-outlined text-primary text-3xl">person</span>
              <h2 className="text-2xl font-bold font-heading">Pemohon</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label htmlFor="namaLengkap" className="text-xs font-bold uppercase tracking-widest text-secondary/50">Nama Lengkap</label>
                <input 
                  type="text" 
                  id="namaLengkap" 
                  name="namaLengkap" 
                  required 
                  placeholder="Contoh: John Doe" 
                  className="bg-white border border-outline p-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-secondary/30" 
                />
              </div>
              
              <div className="flex flex-col gap-2">
                <label htmlFor="nik" className="text-xs font-bold uppercase tracking-widest text-secondary/50">NIK</label>
                <input 
                  type="text" 
                  id="nik" 
                  name="nik" 
                  required 
                  placeholder="16 digit NIK" 
                  className="bg-white border border-outline p-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all placeholder:text-secondary/30" 
                />
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <label htmlFor="group" className="text-xs font-bold uppercase tracking-widest text-secondary/50">Group</label>
              <div className="relative">
                <select 
                  id="group" 
                  name="group" 
                  defaultValue=""
                  className="w-full bg-white border border-outline p-4 rounded-md appearance-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                >
                  <option value="" disabled>Pilih Group</option>
                  <option value="gpot">GPOT</option>
                  <option value="gpdt">GPDT</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-secondary/40 pointer-events-none">expand_more</span>
              </div>
            </div>
          </section>

          {/* Section: Detail Permintaan */}
          <section className="bg-surface p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-outline pb-4">
              <span className="material-symbols-outlined text-primary text-3xl">description</span>
              <h2 className="text-2xl font-bold font-heading">Detail Permintaan</h2>
            </div>
            
            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-secondary/50">Jenis Permintaan</span>
              <div className="flex bg-background p-1 rounded-md border border-outline w-full md:w-max">
                <label className="flex-1 md:flex-none cursor-pointer">
                  <input 
                    type="radio" 
                    name="jenisPermintaan" 
                    value="baru" 
                    checked={jenisPermintaan === 'baru'}
                    onChange={(e) => setJenisPermintaan(e.target.value)}
                    className="peer sr-only" 
                  />
                  <div className="px-8 py-2.5 rounded-md font-semibold text-secondary/60 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm transition-all text-center">
                    Baru
                  </div>
                </label>
                <label className="flex-1 md:flex-none cursor-pointer">
                  <input 
                    type="radio" 
                    name="jenisPermintaan" 
                    value="perubahan" 
                    checked={jenisPermintaan === 'perubahan'}
                    onChange={(e) => setJenisPermintaan(e.target.value)}
                    className="peer sr-only" 
                  />
                  <div className="px-8 py-2.5 rounded-md font-semibold text-secondary/60 peer-checked:bg-white peer-checked:text-primary peer-checked:shadow-sm transition-all text-center">
                    Perubahan
                  </div>
                </label>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-widest text-secondary/50">Lampiran ND</span>
              <div className="flex gap-8">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input 
                      type="radio" 
                      name="lampiranNd" 
                      value="ada" 
                      checked={lampiranNd === 'ada'}
                      onChange={(e) => setLampiranNd(e.target.value)}
                      className="peer sr-only" 
                    />
                    <div className="w-5 h-5 border-2 border-outline rounded-full peer-checked:border-primary peer-checked:border-[6px] transition-all"></div>
                  </div>
                  <span className="font-medium group-hover:text-primary transition-colors">Ada</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className="relative flex items-center">
                    <input 
                      type="radio" 
                      name="lampiranNd" 
                      value="tidak_ada" 
                      checked={lampiranNd === 'tidak_ada'}
                      onChange={(e) => setLampiranNd(e.target.value)}
                      className="peer sr-only" 
                    />
                    <div className="w-5 h-5 border-2 border-outline rounded-full peer-checked:border-primary peer-checked:border-[6px] transition-all"></div>
                  </div>
                  <span className="font-medium group-hover:text-primary transition-colors">Tidak Ada</span>
                </label>
              </div>
            </div>

            {lampiranNd === 'ada' && (
              <div>
                <div className="border-2 border-dashed border-outline rounded-lg p-10 flex flex-col items-center justify-center bg-background/50 hover:bg-background hover:border-primary transition-all cursor-pointer group">
                  <span className="material-symbols-outlined text-5xl text-secondary/20 group-hover:text-primary mb-3 transition-colors">cloud_upload</span>
                  <p className="text-secondary font-medium mb-1">Drag & Drop berkas di sini atau</p>
                  <button type="button" className="text-primary font-bold hover:underline">Pilih Berkas</button>
                  <p className="text-xs text-secondary/50 mt-3">Format yang didukung: PDF, DOCX (Maks 5MB)</p>
                </div>
              </div>
            )}
          </section>

          {/* Section: Layanan */}
          <section className="bg-surface p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-6">
            <div className="flex items-center gap-3 border-b border-outline pb-4">
              <span className="material-symbols-outlined text-primary text-3xl">settings_input_component</span>
              <h2 className="text-2xl font-bold font-heading">Layanan</h2>
            </div>
            
            <div className="flex flex-col gap-4">
              {layanan.map((item, index) => (
                <div key={item.id} className={`flex flex-col md:flex-row gap-4 items-start ${index > 0 ? 'pt-4 border-t border-outline/50' : ''}`}>
                  <div className="w-full md:w-1/3 relative">
                    <select 
                      name={`jenisLayanan_${item.id}`} 
                      defaultValue=""
                      className="w-full bg-white border border-outline p-4 rounded-md appearance-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                    >
                      <option value="" disabled>Pilih Layanan</option>
                      <option value="email">Email</option>
                      <option value="wifi">WiFi</option>
                      <option value="sap">SAP</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-secondary/40 pointer-events-none">expand_more</span>
                  </div>
                  
                  <div className="w-full md:w-2/3 flex gap-2">
                    <input 
                      type="text" 
                      name={`detailLayanan_${item.id}`} 
                      placeholder="Deskripsi detail layanan..." 
                      className="w-full bg-white border border-outline p-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                    />
                    {index > 0 && (
                      <button 
                        type="button" 
                        onClick={() => handleRemoveLayanan(item.id)}
                        className="p-4 text-secondary/30 hover:text-red-500 transition-colors"
                      >
                        <span className="material-symbols-outlined">delete</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            <button 
              type="button" 
              onClick={handleAddLayanan}
              className="w-max px-6 py-2.5 text-primary border-2 border-primary rounded-md hover:bg-primary hover:text-white font-bold text-sm uppercase tracking-widest flex items-center gap-2 transition-all"
            >
              <span className="material-symbols-outlined text-lg">add_circle</span>
              Tambah Layanan
            </button>
            
            <div className="mt-4 pt-6 border-t border-outline flex flex-col gap-4">
              <label className="text-xs font-bold uppercase tracking-widest text-secondary/50">Periode Layanan</label>
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="w-full relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary/30 pointer-events-none">calendar_month</span>
                  <input 
                    type="date" 
                    name="tanggalMulai" 
                    className="w-full bg-white border border-outline py-4 pl-12 pr-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                  />
                </div>
                <span className="material-symbols-outlined text-secondary/20 hidden md:block">arrow_forward</span>
                <div className="w-full relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary/30 pointer-events-none">calendar_month</span>
                  <input 
                    type="date" 
                    name="tanggalSelesai" 
                    className="w-full bg-white border border-outline py-4 pl-12 pr-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all" 
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Final Submission */}
          <div className="flex justify-center md:justify-end pt-4">
            <button 
              type="submit" 
              disabled={isSubmitting}
              className={`w-full md:w-auto text-white px-12 py-5 rounded-md font-bold text-sm uppercase tracking-[0.2em] shadow-lg shadow-primary/20 transition-all flex items-center justify-center gap-3 ${isSubmitting ? 'bg-secondary cursor-not-allowed' : 'bg-primary hover:bg-[#b88500] hover:shadow-primary/40'}`}
            >
              {isSubmitting ? 'Mengirim...' : 'Kirim Pengajuan'}
              {!isSubmitting && <span className="material-symbols-outlined">send</span>}
            </button>
          </div>
        </form>
      </div>

      {/* Success Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-secondary/80 backdrop-blur-sm">
          <div className="bg-surface max-w-md w-full rounded-xl shadow-2xl p-10 flex flex-col items-center text-center gap-6 border border-outline">
            <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center">
              <span className="material-symbols-outlined text-5xl text-primary">verified</span>
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-bold font-heading">Pengajuan Terkirim</h2>
              <p className="text-secondary/60 leading-relaxed">Berhasil mengirimkan data. Simpan kode di bawah untuk melacak status permintaan Anda.</p>
            </div>
            <div className="w-full bg-background p-8 rounded-lg border border-outline flex flex-col items-center gap-3">
              <span className="text-[10px] font-black uppercase tracking-[0.3em] text-secondary/40">Registration ID</span>
              <span className="text-3xl font-heading font-bold text-secondary">{returnedKode}</span>
            </div>
            <button 
              onClick={() => setShowModal(false)}
              className="text-primary font-bold hover:underline"
            >
              Tutup Jendela
            </button>
          </div>
        </div>
      )}
    </>
  );
}
