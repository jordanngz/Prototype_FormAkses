"use client";
import React, { useState } from 'react';

const getNowDateTimeLocal = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19);

export default function PengajuanForm() {
  const [lampiranNd, setLampiranNd] = useState('tidak_ada');
  const [jenisPermintaan, setJenisPermintaan] = useState('baru');
  const [groupValue, setGroupValue] = useState('');
  const [isCustomGroup, setIsCustomGroup] = useState(false);
  const [layanan, setLayanan] = useState([{ id: 1, jenis: '', detail: '' }]);
  const [showModal, setShowModal] = useState(false);
  const [tanggalMulai, setTanggalMulai] = useState(() => getNowDateTimeLocal());
  const [tanggalSelesai, setTanggalSelesai] = useState(() => getNowDateTimeLocal());
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(returnedKode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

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
      const form = e.target as HTMLFormElement;
      const formData = new FormData(form);
      const now = getNowDateTimeLocal();
      
      const payload = new FormData();
      
      const tipeLayanan = layanan.map(l => {
        const selectElement = document.querySelector(`select[name="jenisLayanan_${l.id}"]`) as HTMLSelectElement;
        return selectElement ? selectElement.value : 'Layanan';
      }).join(', ');
      const deskripsi = layanan.map(l => {
        const inputElement = document.querySelector(`input[name="detailLayanan_${l.id}"]`) as HTMLInputElement;
        return inputElement ? inputElement.value : l.detail;
      }).join(' | ') || 'Permintaan akses baru';
      
      payload.append('TipeLayanan', tipeLayanan);
      payload.append('Deskripsi', deskripsi);
      payload.append('NamaPemohon', formData.get('namaLengkap') as string);
      payload.append('Nik', formData.get('nik') as string);
      payload.append('Group', formData.get('group') as string);
      payload.append('JenisPermintaan', formData.get('jenisPermintaan') as string);
      const tglMulai = formData.get('tanggalMulai') as string;
      const tglSelesai = formData.get('tanggalSelesai') as string;
      if (tglMulai) payload.append('TanggalMulai', tglMulai);
      if (tglSelesai) payload.append('TanggalSelesai', tglSelesai);
      
      if (lampiranNd === 'ada') {
        const fileInput = document.getElementById('file-upload') as HTMLInputElement;
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
          payload.append('LampiranNd', fileInput.files[0]);
        }
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/submissions`, {
        method: 'POST',
        body: payload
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
      <div className="bg-secondary text-on-secondary py-12 md:py-20 px-4 sm:px-6">
        <div className="max-w-container-max mx-auto text-center md:text-left">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 font-heading">Portal Publik Formulir Akses</h1>
          <p className="text-on-secondary/70 text-base sm:text-lg max-w-2xl leading-relaxed mx-auto md:mx-0">
            Silakan lengkapi rincian permintaan layanan teknis Anda. Pastikan semua bidang wajib diisi dengan akurat untuk pemrosesan yang tepat waktu.
          </p>
        </div>
      </div>

      <div className="w-full max-w-container-max mx-auto px-4 sm:px-6 -mt-6 sm:-mt-10 pb-20 sm:pb-32 relative z-10">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 sm:gap-8">
          
          {/* Section: Pemohon */}
          <section className="bg-surface p-5 sm:p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-5 sm:gap-6">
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
              <label htmlFor="groupSelect" className="text-xs font-bold uppercase tracking-widest text-secondary/50">Group / Instansi</label>
              <div className="relative">
                <select 
                  id="groupSelect" 
                  value={isCustomGroup ? 'lainnya' : groupValue}
                  onChange={(e) => {
                    if (e.target.value === 'lainnya') {
                      setIsCustomGroup(true);
                      setGroupValue('');
                    } else {
                      setIsCustomGroup(false);
                      setGroupValue(e.target.value);
                    }
                  }}
                  className="w-full bg-white border border-outline p-4 rounded-md appearance-none focus:border-primary focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                >
                  <option value="" disabled>Pilih Group / Instansi</option>
                  <option value="gpot">GPOT</option>
                  <option value="gpdt">GPDT</option>
                  <option value="lainnya">Lainnya (Custom)</option>
                </select>
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-secondary/40 pointer-events-none">expand_more</span>
              </div>
              
              {isCustomGroup && (
                <input 
                  type="text" 
                  name="group" 
                  required
                  placeholder="Ketik nama Group / Instansi..." 
                  className="w-full bg-white border border-outline p-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all mt-2 animate-in fade-in slide-in-from-top-2" 
                />
              )}
              {!isCustomGroup && (
                <input type="hidden" name="group" value={groupValue} />
              )}
            </div>
          </section>

          {/* Section: Detail Permintaan */}
          <section className="bg-surface p-5 sm:p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-5 sm:gap-6">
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
                <label htmlFor="file-upload" className="border-2 border-dashed border-outline rounded-lg p-10 flex flex-col items-center justify-center bg-background/50 hover:bg-background hover:border-primary transition-all cursor-pointer group">
                  <span className="material-symbols-outlined text-5xl text-secondary/20 group-hover:text-primary mb-3 transition-colors">cloud_upload</span>
                  <p className="text-secondary font-medium mb-1">Drag & Drop berkas di sini atau</p>
                  <span className="text-primary font-bold hover:underline">Pilih Berkas</span>
                  <p className="text-xs text-secondary/50 mt-3">Format yang didukung: PDF, DOCX (Maks 5MB)</p>
                  <input id="file-upload" name="lampiranNdFile" type="file" accept=".pdf,.docx" className="hidden" onChange={(e) => {
                    const fileName = e.target.files?.[0]?.name;
                    if (fileName) {
                      const p = e.target.parentElement?.querySelector('p.text-secondary.font-medium');
                      if (p) p.textContent = `Terpilih: ${fileName}`;
                    }
                  }} />
                </label>
              </div>
            )}
          </section>

          {/* Section: Layanan */}
          <section className="bg-surface p-5 sm:p-8 rounded-lg border border-outline shadow-[0_4px_20px_-2px_rgba(0,0,0,0.05)] flex flex-col gap-5 sm:gap-6">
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
                  
                  <div className="w-full md:w-2/3 flex flex-col sm:flex-row gap-2">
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
                        className="p-4 text-secondary/30 hover:text-red-500 transition-colors bg-red-50 sm:bg-transparent rounded-md flex justify-center items-center gap-2"
                      >
                        <span className="material-symbols-outlined">delete</span>
                        <span className="sm:hidden font-semibold">Hapus</span>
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
              <label className="text-xs font-bold uppercase tracking-widest text-secondary/50">Periode Layanan (Opsional)</label>
              <div className="flex flex-col md:flex-row gap-4 items-center">
                <div className="w-full relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary/30 pointer-events-none">calendar_month</span>
                  <input 
                    type="date" 
                    name="tanggalMulai"
                    className="w-full bg-white border border-outline py-4 pl-12 pr-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all text-secondary/80" 
                  />
                </div>
                <span className="material-symbols-outlined text-secondary/20 hidden md:block">arrow_forward</span>
                <div className="w-full relative">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-secondary/30 pointer-events-none">calendar_month</span>
                  <input 
                    type="date" 
                    name="tanggalSelesai" 
                    className="w-full bg-white border border-outline py-4 pl-12 pr-4 rounded-md focus:border-primary focus:ring-1 focus:ring-primary transition-all text-secondary/80" 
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
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50 backdrop-blur-sm">
          <div className="bg-white max-w-[788px] w-full rounded-lg shadow-[0px_4px_4px_rgba(0,0,0,0.25)] p-6 sm:p-8 flex flex-col items-center text-center gap-6 sm:gap-10 max-h-[90vh] overflow-y-auto">
            <div className="flex flex-col items-center gap-4 sm:gap-5 w-full sm:w-[350px]">
              <div className="w-[100px] h-[100px] sm:w-[134px] sm:h-[138px] border-2 border-[#D49A00] rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] sm:text-[60px] text-[#D49A00]">check</span>
              </div>
              <div className="flex flex-col gap-2">
                <h2 className="text-xl sm:text-[28px] font-semibold text-[#191C1E] leading-tight sm:leading-[36px]">Berhasil</h2>
              </div>
            </div>
            
            <p className="text-lg sm:text-[24px] leading-relaxed sm:leading-[26px] text-[#45464F] max-w-[510px]">
              Permintaan dukungan TI Anda telah dicatat. Harap simpan kode referensi di bawah ini untuk pelacakan.
            </p>

            <div className="w-full bg-[#F0F2F6] border border-[#C6C5CF] rounded-[4px] py-4 sm:py-6 px-4 sm:px-8 flex flex-col items-center gap-1">
              <span className="text-sm sm:text-[20px] font-medium text-[#45464F] tracking-[1.2px] uppercase leading-tight sm:leading-[16px] mb-1 sm:mb-2">KODE REFERENSI</span>
              <span className="text-xl sm:text-[30px] font-semibold font-mono tracking-tight text-[#191C1E] leading-none sm:leading-[21px] mt-1 break-all">{returnedKode}</span>
            </div>

            <div className="w-full flex flex-col gap-2">
              <button 
                onClick={handleCopy}
                className="w-full bg-[#D49A00] text-white py-3 px-6 rounded-[4px] flex items-center justify-center gap-2 hover:bg-[#b88500] transition-colors h-[50px]"
              >
                <span className="material-symbols-outlined text-[16px]">{copied ? 'check' : 'content_copy'}</span>
                <span className="text-[16px] font-normal leading-[26px]">{copied ? 'Disalin!' : 'Salin Kode'}</span>
              </button>
              <button 
                onClick={() => setShowModal(false)}
                className="w-full bg-transparent border border-[#767680] text-[#191C1E] py-3 px-6 rounded-[4px] text-[16px] font-normal leading-[26px] hover:bg-gray-50 transition-colors h-[52px]"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
