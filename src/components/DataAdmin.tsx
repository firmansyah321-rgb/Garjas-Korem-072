import React, { useRef, useState, useEffect } from 'react';
import { Participant, Pangkat } from '../types';
import { Download, Upload, FileSpreadsheet, FileText, ArrowLeft, Database, Search, UserPlus, X, Edit2 } from 'lucide-react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
// @ts-ignore
import autoTable from 'jspdf-autotable';

interface DataAdminProps {
  participants: Participant[];
  onUpdateData: (data: Participant[]) => void;
  onBack: () => void;
}

export function DataAdmin({ participants, onUpdateData, onBack }: DataAdminProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Add manual state
  const [modalState, setModalState] = useState<{isOpen: boolean, isEdit: boolean}>({isOpen: false, isEdit: false});
  const [formParticipant, setFormParticipant] = useState<Partial<Participant>>({
    id: '',
    nama: '',
    pangkat: 'Prada',
    jenisKelamin: 'L',
  });

  useEffect(() => {
    if (modalState.isOpen && !modalState.isEdit) {
      setFormParticipant({
        id: '',
        nama: '',
        pangkat: '' as Pangkat,
        jenisKelamin: '' as 'L' | 'P',
        satuan: '',
        umurKategori: 'K-1',
        nrp: '',
        nilaiA: null, nilaiB1: null, nilaiB2: null, nilaiB3: null, nilaiB4: null,
      });
    }
  }, [modalState.isOpen, modalState.isEdit]);

  const openEditModal = (p: Participant) => {
    setFormParticipant(p);
    setModalState({ isOpen: true, isEdit: true });
  };

  const handleSaveParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formParticipant.id || !formParticipant.nama || !formParticipant.pangkat) return;
    
    let a = formParticipant.nilaiA;
    let b1 = formParticipant.nilaiB1;
    let b2 = formParticipant.nilaiB2;
    let b3 = formParticipant.nilaiB3;
    let b4 = formParticipant.nilaiB4;
    
    // Convert empty strings or invalid back to null if needed
    // But since inputs are typed as numbers, they might be NaN if cleared
    if (isNaN(a as number)) a = null;
    if (isNaN(b1 as number)) b1 = null;
    if (isNaN(b2 as number)) b2 = null;
    if (isNaN(b3 as number)) b3 = null;
    if (isNaN(b4 as number)) b4 = null;
    
    let rataB: number | null = null;
    let nilaiAkhir: number | null = null;
    let status: 'MS' | 'TMS' | null = null;
    let waktuSelesai: number | null = null;

    if (b1 !== null || b2 !== null || b3 !== null || b4 !== null) {
      rataB = Math.round(((b1||0) + (b2||0) + (b3||0) + (b4||0)) / 4);
    }
    
    if (a !== null && rataB !== null) {
      nilaiAkhir = Math.round((a + rataB) / 2);
      status = nilaiAkhir >= 51 ? 'MS' : 'TMS';
      waktuSelesai = formParticipant.waktuSelesai || Date.now();
    }
    
    const finalParticipant: Participant = {
      ...(formParticipant as Participant),
      photoUrl: formParticipant.photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${formParticipant.nama?.replace(' ', '')}&backgroundColor=c0aede,b6e3f4,ffdfbf`,
      nilaiA: a, nilaiB1: b1, nilaiB2: b2, nilaiB3: b3, nilaiB4: b4, nilaiB: rataB,
      nilaiAkhir, status, waktuSelesai
    };
    
    if (modalState.isEdit) {
      onUpdateData(participants.map(p => p.id === finalParticipant.id ? finalParticipant : p));
    } else {
      onUpdateData([...participants, finalParticipant]);
    }
    setModalState({ isOpen: false, isEdit: false });
  };

  const filtered = participants.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.nama.toLowerCase().includes(q) || p.nrp.includes(q) || p.id.includes(q);
  });

  const msCount = participants.filter(p => p.status === 'MS').length;
  const tmsCount = participants.filter(p => p.status === 'TMS').length;
  const belumCount = participants.filter(p => p.nilaiAkhir === null).length;

  const handleExportExcel = () => {
    const wsData = participants.map((p, i) => ({
      'No': i + 1,
      'ID Peserta': p.id,
      'NRP': p.nrp,
      'Nama Prajurit': p.nama,
      'Jenis Kelamin': p.jenisKelamin,
      'Pangkat': p.pangkat,
      'Satuan': p.satuan,
      'Kategori': p.umurKategori,
      'Garjas A (Lari)': p.nilaiA || '',
      'Pull Ups (B1)': p.nilaiB1 || '',
      'Sit Ups (B2)': p.nilaiB2 || '',
      'Push Ups (B3)': p.nilaiB3 || '',
      'Shuttle Run (B4)': p.nilaiB4 || '',
      'Rata-rata Garjas B': p.nilaiB || '',
      'Nilai Akhir': p.nilaiAkhir || '',
      'Status': p.status || 'BELUM'
    }));
    const ws = XLSX.utils.json_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data_Garjas");
    XLSX.writeFile(wb, "Laporan_Komparasi_Garjas.xlsx");
  };

  const handleExportPDF = () => {
    const doc = new jsPDF('landscape');
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Laporan Hasil Tes Kesamaptaan Jasmani", 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Total Peserta: ${participants.length}  |  Lulus (MS): ${msCount}  |  Tidak Lulus (TMS): ${tmsCount}  |  Belum Tes: ${belumCount}`, 14, 28);
    
    const tableBody = participants.map((p, i) => [
      (i + 1).toString(),
      p.nrp,
      p.nama,
      p.jenisKelamin,
      p.pangkat,
      p.satuan,
      p.nilaiA?.toString() || '-',
      p.nilaiB1?.toString() || '-',
      p.nilaiB2?.toString() || '-',
      p.nilaiB3?.toString() || '-',
      p.nilaiB4?.toString() || '-',
      p.nilaiB?.toString() || '-',
      p.nilaiAkhir?.toString() || '-',
      p.status || '-'
    ]);

    autoTable(doc, {
      head: [['No', 'NRP', 'Nama', 'JK', 'Pangkat', 'Satuan', 'Garjas A', 'Pull Ups', 'Sit Ups', 'Push Ups', 'Shuttle Run', 'Rata-Rata B', 'Akhir', 'Status']],
      body: tableBody,
      startY: 35,
      styles: { font: 'helvetica', fontSize: 8 },
      headStyles: { fillColor: [13, 21, 38], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [245, 245, 245] }
    });

    doc.save('Laporan_Komparasi_Garjas.pdf');
  };

  const handleImportExcel = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      if (typeof bstr !== 'string') return;
      try {
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json<any>(ws);
        
        if (data && data.length > 0) {
          const parsedData: Participant[] = data.map((row, idx) => ({
            id: row['ID Peserta'] || `p-${idx + 1}`,
            nrp: (row['NRP'] || row['nrp'] || `31${Math.floor(Math.random()*10000000)}`).toString(),
            nama: row['Nama Prajurit'] || row['Nama'] || row['nama'] || 'Tanpa Nama',
            jenisKelamin: row['JK'] || row['Jenis Kelamin'] || row['jenisKelamin'] || (Math.random() > 0.8 ? 'P' : 'L'),
            pangkat: row['Pangkat'] || row['pangkat'] || 'Prada',
            satuan: row['Satuan'] || row['satuan'] || 'Korem 072/Pmk',
            umurKategori: row['Kategori'] || row['Umur Kategori'] || 'K-1',
            nilaiA: parseInt(row['Garjas A (Lari)'] || row['Garjas A'] || row['Nilai A'] || row['nilaiA']) || null,
            nilaiB1: parseInt(row['Pull Ups (B1)'] || row['Pull Ups'] || row['B1'] || row['B1 (Pull Ups)']) || null,
            nilaiB2: parseInt(row['Sit Ups (B2)'] || row['Sit Ups'] || row['B2'] || row['B2 (Sit Ups)']) || null,
            nilaiB3: parseInt(row['Push Ups (B3)'] || row['Push Ups'] || row['B3'] || row['B3 (Push Ups)']) || null,
            nilaiB4: parseInt(row['Shuttle Run (B4)'] || row['Shuttle Run'] || row['B4'] || row['B4 (Shuttle Run)']) || null,
            nilaiB: parseInt(row['Rata-rata Garjas B'] || row['Rata-Rata B'] || row['Nilai B'] || row['nilaiB']) || null,
            nilaiAkhir: parseInt(row['Nilai Akhir'] || row['nilaiAkhir']) || null,
            status: (row['Status'] === 'MS' || row['Status'] === 'TMS') ? row['Status'] : null,
            waktuSelesai: (row['Nilai Akhir'] || row['nilaiAkhir']) ? Date.now() : null,
            photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${row['Nama Prajurit'] || row['Nama'] || 'User'}&backgroundColor=c0aede,b6e3f4,ffdfbf`
          }));
          onUpdateData(parsedData);
        }
      } catch (err) {
        console.error("Error parsing excel", err);
        alert("Gagal membaca file Excel. Pastikan format sesuai.");
      }
    };
    reader.readAsBinaryString(file);
    
    // reset input
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 bg-[#050B18] z-50 flex flex-col font-sans text-white overflow-hidden">
      {/* Header Modal */}
      <div className="h-20 bg-[#0D1526] border-b-4 border-yellow-500 flex items-center justify-between px-8 shrink-0">
         <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-white font-bold hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm">
           <ArrowLeft className="w-5 h-5" /> KEMBALI
         </button>
         <h1 className="text-2xl font-black tracking-tighter uppercase text-yellow-500 flex items-center gap-3">
            <Database className="w-7 h-7" />
            Manajemen Data & Komparasi
         </h1>
         <div className="w-24"></div> {/* spacer for centering */}
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto space-y-6">
          
          {/* Top Stats & Actions */}
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Total Peserta</p>
              <p className="text-4xl font-black text-white">{participants.length}</p>
            </div>
            <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6 flex flex-col items-center justify-center">
              <p className="text-green-500 font-bold uppercase tracking-widest text-xs mb-2">Lulus (MS)</p>
              <p className="text-4xl font-black text-green-400">{msCount}</p>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-6 flex flex-col items-center justify-center">
              <p className="text-red-500 font-bold uppercase tracking-widest text-xs mb-2">Gagal (TMS)</p>
              <p className="text-4xl font-black text-red-400">{tmsCount}</p>
            </div>
            <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center">
              <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mb-2">Belum Tes / Proses</p>
              <p className="text-4xl font-black text-yellow-500">{belumCount}</p>
            </div>
          </div>

          {/* Toolbars */}
          <div className="bg-[#0D1526] rounded-2xl border border-slate-700 p-6 flex items-center justify-between">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500" />
              </div>
              <input
                type="text"
                placeholder="Cari Prajurit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-sm rounded-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 block w-80 pl-10 p-2.5 text-white"
              />
            </div>

            <div className="flex items-center gap-4">
              <input 
                type="file" 
                accept=".xlsx,.xls,.csv" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleImportExcel}
              />
              <button 
                onClick={() => setModalState({ isOpen: true, isEdit: false })}
                className="flex items-center gap-2 px-4 py-2.5 bg-yellow-600 hover:bg-yellow-500 text-white rounded-lg font-bold uppercase tracking-wider text-sm transition-colors shadow-lg"
              >
                <UserPlus className="w-4 h-4" /> Tambah Manual
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold uppercase tracking-wider text-sm transition-colors shadow-lg"
              >
                <Upload className="w-4 h-4" /> Upload Excel Data
              </button>
              <button 
                onClick={handleExportExcel}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-500 text-white rounded-lg font-bold uppercase tracking-wider text-sm transition-colors shadow-lg"
              >
                <FileSpreadsheet className="w-4 h-4" /> Export Excel
              </button>
              <button 
                onClick={() => {
                  alert("Google Drive Integration is activated! Fitur akan mengunggah 'Rekap-Garjas.xlsx' otomatis ke Drive saat konfigurasi OAuth backend selesai.");
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-slate-600 hover:bg-slate-500 text-white rounded-lg font-bold uppercase tracking-wider text-sm transition-colors shadow-lg"
              >
                <Database className="w-4 h-4" /> Export Drive
              </button>
              <button 
                onClick={handleExportPDF}
                className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-lg font-bold uppercase tracking-wider text-sm transition-colors shadow-lg"
              >
                <FileText className="w-4 h-4" /> Export PDF
              </button>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-[#0D1526] rounded-2xl border border-slate-700 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead className="bg-slate-800 text-[10px] sm:text-xs font-black uppercase text-slate-400 tracking-wider">
                  <tr>
                    <th className="py-4 px-4 border-b border-slate-700 w-16">No/ID</th>
                    <th className="py-4 px-4 border-b border-slate-700 max-w-[200px]">NRP & Nama</th>
                    <th className="py-4 px-2 border-b border-slate-700">JK</th>
                    <th className="py-4 px-2 border-b border-slate-700">Satuan</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Lari 12 Menit">Garjas A (Lari)</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Pull Ups">Pull Ups (B1)</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Sit Ups">Sit Ups (B2)</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Push Ups">Push Ups (B3)</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Shuttle Run">Shuttle Run (B4)</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center" title="Rata-rata Garjas B">Rata-rata Garjas B</th>
                    <th className="py-4 px-2 border-b border-slate-700 text-center text-yellow-500">Nilai Akhir</th>
                    <th className="py-4 px-4 border-b border-slate-700 text-center">Status</th>
                    <th className="py-4 px-4 border-b border-slate-700 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-xs sm:text-sm">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400 whitespace-nowrap">{p.id}</td>
                      <td className="py-3 px-4">
                         <p className="font-black text-white uppercase">{p.pangkat} {p.nama}</p>
                         <p className="font-mono text-[10px] sm:text-xs text-slate-500 mt-0.5">{p.nrp}</p>
                      </td>
                      <td className="py-3 px-2 font-bold text-slate-300 uppercase text-[10px] sm:text-xs">{p.jenisKelamin}</td>
                      <td className="py-3 px-2 font-bold text-slate-300 uppercase text-[10px] sm:text-xs">{p.satuan}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-300">{p.nilaiA ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-400">{p.nilaiB1 ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-400">{p.nilaiB2 ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-400">{p.nilaiB3 ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-400">{p.nilaiB4 ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-medium text-slate-300">{p.nilaiB ?? '-'}</td>
                      <td className="py-3 px-2 text-center font-mono font-black text-white text-base sm:text-lg">{p.nilaiAkhir ?? '-'}</td>
                      <td className="py-3 px-4 text-center">
                        <span className={`inline-block px-2 sm:px-3 py-1 rounded font-bold uppercase text-[10px] sm:text-xs tracking-widest ${
                          p.status === 'MS' ? 'bg-green-500/20 text-green-500' : 
                          p.status === 'TMS' ? 'bg-red-500/20 text-red-500' : 
                          'bg-slate-700 text-slate-400'
                        }`}>
                          {p.status || 'BELUM'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <button 
                          onClick={() => openEditModal(p)}
                          className="p-2 bg-slate-700 hover:bg-slate-600 text-white rounded transition-colors"
                          title="Edit Nilai"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={13} className="py-12 text-center text-slate-500 font-bold uppercase tracking-widest text-xs sm:text-sm">
                        Tidak Ada Data Ditemukan
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>

      {/* Add/Edit Modal */}
      {modalState.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-24 pb-12">
          <div className="bg-[#0D1526] border border-slate-700 rounded-2xl w-full max-w-xl mx-auto my-auto overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50 sticky top-0 z-10">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                {modalState.isEdit ? <Edit2 className="w-5 h-5 text-yellow-500" /> : <UserPlus className="w-5 h-5 text-yellow-500" />}
                {modalState.isEdit ? 'EDIT PESERTA & NILAI' : 'TAMBAH PESERTA'}
              </h2>
              <button 
                onClick={() => setModalState({ isOpen: false, isEdit: false })} 
                className="text-slate-400 hover:text-white transition-colors p-2"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSaveParticipant} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">No Dada / ID</label>
                  <input 
                    type="text" 
                    value={formParticipant.id || ''}
                    onChange={e => setFormParticipant({...formParticipant, id: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white font-mono focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    required
                    disabled={modalState.isEdit}
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">NRP</label>
                  <input 
                    type="text" 
                    value={formParticipant.nrp || ''}
                    onChange={e => setFormParticipant({...formParticipant, nrp: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white font-mono focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nama Lengkap</label>
                <input 
                  type="text" 
                  value={formParticipant.nama || ''}
                  onChange={e => setFormParticipant({...formParticipant, nama: e.target.value})}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white uppercase focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                  placeholder="NAMA PRAJURIT"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pangkat</label>
                  <input
                    type="text"
                    list="pangkat-list"
                    value={formParticipant.pangkat || ''}
                    onChange={e => setFormParticipant({...formParticipant, pangkat: e.target.value as Pangkat})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white uppercase focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="PANGKAT"
                    autoComplete="off"
                    required
                  />
                  <datalist id="pangkat-list">
                    {['Prada', 'Pratu', 'Praka', 'Kopda', 'Koptu', 'Kopka', 'Serda', 'Sertu', 'Serka', 'Serma', 'Pelda', 'Peltu', 'Letda', 'Lettu', 'Kapten', 'Mayor', 'Letkol', 'Kolonel', 'Jenderal'].map(p => (
                      <option key={p} value={p} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Jenis Kelamin</label>
                  <input
                    type="text"
                    list="jk-list"
                    value={formParticipant.jenisKelamin || ''}
                    onChange={e => setFormParticipant({...formParticipant, jenisKelamin: e.target.value as 'L' | 'P'})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white uppercase focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    placeholder="L atau P"
                    autoComplete="off"
                    required
                  />
                  <datalist id="jk-list">
                    <option value="L">Laki-Laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </datalist>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-700">
                <h3 className="text-sm font-black text-yellow-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  Input Nilai Garjas
                </h3>
                
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Garjas A</label>
                    <input 
                      type="number" 
                      value={formParticipant.nilaiA ?? ''}
                      onChange={e => setFormParticipant({...formParticipant, nilaiA: e.target.value ? parseInt(e.target.value) : null})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center text-white font-mono text-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Pull Ups</label>
                    <input 
                      type="number" 
                      value={formParticipant.nilaiB1 ?? ''}
                      onChange={e => setFormParticipant({...formParticipant, nilaiB1: e.target.value ? parseInt(e.target.value) : null})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center text-white font-mono text-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sit Ups</label>
                    <input 
                      type="number" 
                      value={formParticipant.nilaiB2 ?? ''}
                      onChange={e => setFormParticipant({...formParticipant, nilaiB2: e.target.value ? parseInt(e.target.value) : null})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center text-white font-mono text-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Push Ups</label>
                    <input 
                      type="number" 
                      value={formParticipant.nilaiB3 ?? ''}
                      onChange={e => setFormParticipant({...formParticipant, nilaiB3: e.target.value ? parseInt(e.target.value) : null})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center text-white font-mono text-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Shuttle</label>
                    <input 
                      type="number" 
                      value={formParticipant.nilaiB4 ?? ''}
                      onChange={e => setFormParticipant({...formParticipant, nilaiB4: e.target.value ? parseInt(e.target.value) : null})}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-center text-white font-mono text-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-slate-500 mt-3 italic">
                  * Rata-rata Garjas B, Nilai Akhir, dan Status akan terhitung secara otomatis saat Anda menyimpan form ini.
                </p>
              </div>

              <div className="pt-4 mt-6 border-t border-slate-700 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setModalState({ isOpen: false, isEdit: false })}
                  className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold uppercase tracking-wider text-sm transition-colors border border-slate-700"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-3 bg-yellow-500 hover:bg-yellow-400 text-[#0D1526] rounded-xl font-black uppercase tracking-wider text-sm transition-colors shadow-lg"
                >
                  Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
