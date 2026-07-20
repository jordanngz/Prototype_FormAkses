"use client";

import React, { useState } from 'react';
import SuccessModal from '@/components/features/public/SuccessModal';

export default function PengajuanPage() {
  const [showModal, setShowModal] = useState(false);
  const [jenisPermintaan, setJenisPermintaan] = useState('baru');
  const [lampiranNd, setLampiranNd] = useState('tidak_ada');
  const [layanan, setLayanan] = useState([{ jenis: '', detail: '' }]);

  const handleAddLayanan = () => {
    setLayanan([...layanan, { jenis: '', detail: '' }]);
  };

  const handleLayananChange = (index: number, field: string, value: string) => {
    const newLayanan = [...layanan];
    newLayanan[index] = { ...newLayanan[index], [field]: value };
    setLayanan(newLayanan);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowModal(true);
  };

  return (
    <main className="w-full max-w-[800px] mx-auto flex flex-col gap-stack-lg pt-16 pb-32 px-margin-mobile md:px-margin-desktop p-0">
      {/* Header Section */}
      <header className="text-center md:text-left border-b border-outline-variant pb-stack-md">
        <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface mb-stack-sm">
          Public Portal Request Form
        </h1>
        <p className="font-body-lg text-body-lg text-secondary max-w-2xl">
          Please provide the details of your technical service request. Ensure all mandatory fields are completed accurately for timely processing.
        </p>
      </header>

      {/* Form Container */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-stack-md">
        
        {/* Section: Personal Information */}
        <section className="bg-surface-container-lowest p-stack-md border border-outline-variant rounded-DEFAULT flex flex-col gap-stack-md">
          <h2 className="font-headline-lg text-headline-lg text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">person</span>
            Pemohon
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-stack-md">
            <div className="flex flex-col gap-2">
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="namaLengkap">
                Nama Lengkap
              </label>
              <input required type="text" id="namaLengkap" name="namaLengkap" placeholder="John Doe" 
                className="bg-surface-container-lowest border border-outline-variant p-3 font-body-lg text-body-lg rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors" 
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="nik">
                NIK
              </label>
              <input required type="text" id="nik" name="nik" placeholder="1234567890" 
                className="bg-surface-container-lowest border border-outline-variant p-3 font-body-lg text-body-lg rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors" 
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider" htmlFor="group">
              Group
            </label>
            <div className="relative">
              <select required id="group" name="group" defaultValue=""
                className="w-full bg-surface-container-lowest border border-outline-variant p-3 font-body-lg text-body-lg rounded-DEFAULT appearance-none focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors cursor-pointer">
                <option disabled value="">Select Group</option>
                <option value="gpot">GPOT</option>
                <option value="gpdt">GPDT</option>
              </select>
              <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                arrow_drop_down
              </span>
            </div>
          </div>
        </section>

        {/* Section: Request Details */}
        <section className="bg-surface-container-lowest p-stack-md border border-outline-variant rounded-DEFAULT flex flex-col gap-stack-md">
          <h2 className="font-headline-lg text-headline-lg text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">description</span>
            Detail Permintaan
          </h2>
          
          {/* Segmented Control: Jenis Permintaan */}
          <div className="flex flex-col gap-2">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
              Jenis Permintaan
            </span>
            <div className="flex p-1 bg-surface-container-low rounded-DEFAULT border border-outline-variant w-full md:w-max">
              <label className="flex-1 text-center cursor-pointer">
                <input type="radio" name="jenisPermintaan" value="baru" className="peer sr-only" 
                  checked={jenisPermintaan === 'baru'} onChange={(e) => setJenisPermintaan(e.target.value)} 
                />
                <div className="px-6 py-2 rounded-DEFAULT font-body-lg text-body-lg text-secondary peer-checked:bg-surface-container-lowest peer-checked:text-primary peer-checked:font-semibold peer-checked:shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all">
                  Baru
                </div>
              </label>
              <label className="flex-1 text-center cursor-pointer">
                <input type="radio" name="jenisPermintaan" value="perubahan" className="peer sr-only" 
                  checked={jenisPermintaan === 'perubahan'} onChange={(e) => setJenisPermintaan(e.target.value)} 
                />
                <div className="px-6 py-2 rounded-DEFAULT font-body-lg text-body-lg text-secondary peer-checked:bg-surface-container-lowest peer-checked:text-primary peer-checked:font-semibold peer-checked:shadow-[0_1px_3px_rgba(0,0,0,0.05)] transition-all">
                  Perubahan
                </div>
              </label>
            </div>
          </div>
          
          {/* Radio: Lampiran ND */}
          <div className="flex flex-col gap-2 border-t border-outline-variant pt-stack-sm">
            <span className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
              Lampiran ND
            </span>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" name="lampiranNd" value="ada" 
                  className="w-4 h-4 text-primary bg-surface-container-lowest border-outline-variant focus:ring-primary accent-primary" 
                  checked={lampiranNd === 'ada'} onChange={(e) => setLampiranNd(e.target.value)} 
                />
                <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">
                  Ada
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer group">
                <input type="radio" name="lampiranNd" value="tidak_ada" 
                  className="w-4 h-4 text-primary bg-surface-container-lowest border-outline-variant focus:ring-primary accent-primary" 
                  checked={lampiranNd === 'tidak_ada'} onChange={(e) => setLampiranNd(e.target.value)} 
                />
                <span className="font-body-lg text-body-lg text-on-surface group-hover:text-primary transition-colors">
                  Tidak Ada
                </span>
              </label>
            </div>
          </div>
          
          {/* File Upload Area */}
          {lampiranNd === 'ada' && (
            <div className="mt-2" id="uploadArea">
              <div className="border-2 border-dashed border-outline-variant rounded-DEFAULT p-8 flex flex-col items-center justify-center bg-surface-container-low hover:bg-surface-container-high hover:border-primary transition-colors cursor-pointer group">
                <span className="material-symbols-outlined text-4xl text-outline group-hover:text-primary mb-2 transition-colors">
                  cloud_upload
                </span>
                <p className="font-body-lg text-body-lg text-on-surface text-center mb-1">Drag & Drop files here or</p>
                <button type="button" className="text-primary font-semibold hover:underline bg-transparent border-none p-0 cursor-pointer">
                  Browse File
                </button>
                <p className="font-label-md text-label-md text-secondary mt-2">Supported formats: PDF, DOCX (Max 5MB)</p>
              </div>
            </div>
          )}
        </section>

        {/* Section: Layanan */}
        <section className="bg-surface-container-lowest p-stack-md border border-outline-variant rounded-DEFAULT flex flex-col gap-stack-md">
          <h2 className="font-headline-lg text-headline-lg text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">circle</span>
            Layanan
          </h2>
          
          <div className="flex flex-col gap-4">
            {layanan.map((item, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-4 items-start">
                <div className="w-full md:w-1/3 flex flex-col gap-2">
                  <label className="sr-only">Jenis Layanan</label>
                  <div className="relative">
                    <select required name="jenisLayanan[]" value={item.jenis} onChange={(e) => handleLayananChange(index, 'jenis', e.target.value)}
                      className="w-full bg-surface-container-lowest border border-outline-variant p-3 font-body-lg text-body-lg rounded-DEFAULT appearance-none focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors cursor-pointer">
                      <option disabled value="">Pilih Layanan</option>
                      <option value="email">Email</option>
                      <option value="wifi">WiFi</option>
                      <option value="sap">SAP</option>
                      <option value="lainnya">Lainnya</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                      arrow_drop_down
                    </span>
                  </div>
                </div>
                <div className="w-full md:w-2/3 flex flex-col gap-2 relative">
                  <label className="sr-only">Detail Layanan</label>
                  <input type="text" name="detailLayanan[]" placeholder="Detail Layanan..." value={item.detail} onChange={(e) => handleLayananChange(index, 'detail', e.target.value)}
                    className="w-full bg-surface-container-lowest border border-outline-variant p-3 font-body-lg text-body-lg rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors pr-10" 
                  />
                </div>
              </div>
            ))}
          </div>

          <button type="button" onClick={handleAddLayanan} 
            className="w-max mt-2 px-4 py-2 text-primary border border-primary rounded-DEFAULT hover:bg-primary-container hover:text-on-primary-container font-label-md text-label-md uppercase tracking-wide flex items-center gap-1 transition-colors">
            <span className="material-symbols-outlined text-sm">add</span>
            Tambah Layanan
          </button>
          
          {/* Date Range Picker */}
          <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-outline-variant">
            <label className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">
              Periode Layanan
            </label>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                  calendar_today
                </span>
                <input type="date" name="tanggalMulai" required
                  className="w-full bg-surface-container-lowest border border-outline-variant py-3 pl-10 pr-3 font-body-lg text-body-lg rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-on-surface" 
                />
              </div>
              <div className="flex items-center justify-center text-secondary">
                <span className="material-symbols-outlined hidden md:block">arrow_forward</span>
                <span className="block md:hidden">sampai</span>
              </div>
              <div className="flex-1 relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none">
                  calendar_today
                </span>
                <input type="date" name="tanggalSelesai" required
                  className="w-full bg-surface-container-lowest border border-outline-variant py-3 pl-10 pr-3 font-body-lg text-body-lg rounded-DEFAULT focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors text-on-surface" 
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom Action */}
        <div className="flex justify-end pt-stack-sm">
          <button type="submit" 
            className="bg-primary text-on-primary px-8 py-3 rounded-DEFAULT font-label-md text-label-md uppercase tracking-wider hover:bg-surface-tint shadow-[0_1px_2px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_12px_rgba(123,88,0,0.2)] transition-all flex items-center gap-2 cursor-pointer">
            Kirim Pengajuan
            <span className="material-symbols-outlined">send</span>
          </button>
        </div>
      </form>

      {/* Success Modal */}
      {showModal && <SuccessModal onClose={() => setShowModal(false)} />}
    </main>
  );
}
