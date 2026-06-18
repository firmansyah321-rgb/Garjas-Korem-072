import React, { useState, useEffect } from 'react';
import { Participant, Pangkat } from '../types';
import { ArrowLeft, CheckCircle, Calculator, Zap, Search, X, UserPlus } from 'lucide-react';

interface AssessorTabletProps {
  participants: Participant[];
  onSave: (id: string, nilaiA: number, nilaiB1: number, nilaiB2: number, nilaiB3: number, nilaiB4: number) => void;
  onAutoSimulate: () => void;
  onAddParticipant?: (p: Participant) => void;
  onBack: () => void;
}

export function AssessorTablet({ participants, onSave, onAutoSimulate, onAddParticipant, onBack }: AssessorTabletProps) {
  // Get unfinished participants
  const unfinished = participants.filter(p => p.nilaiAkhir === null);
  
  const [selectedId, setSelectedId] = useState<string | null>(unfinished.length > 0 ? unfinished[0].id : null);
  
  type FieldType = 'A' | 'B1' | 'B2' | 'B3' | 'B4';
  const [activeField, setActiveField] = useState<FieldType>('A');
  const [nilaiA, setNilaiA] = useState<string>('');
  const [nilaiB1, setNilaiB1] = useState<string>('');
  const [nilaiB2, setNilaiB2] = useState<string>('');
  const [nilaiB3, setNilaiB3] = useState<string>('');
  const [nilaiB4, setNilaiB4] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal penambahan peserta manual
  const [showAddModal, setShowAddModal] = useState(false);
  const [newParticipant, setNewParticipant] = useState<Partial<Participant>>({
    id: '',
    nama: '',
    pangkat: '' as Pangkat,
    jenisKelamin: '' as 'L' | 'P',
    satuan: 'Korem 072/Pmk',
    umurKategori: 'K-1',
    nrp: '',
  });

  const handleSaveParticipant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newParticipant.id || !newParticipant.nama || !newParticipant.pangkat) return;
    
    const participantToAdd: Participant = {
      ...(newParticipant as Participant),
      nrp: newParticipant.nrp || '31' + Math.floor(10000000 + Math.random() * 90000000).toString(),
      photoUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${newParticipant.nama?.replace(' ', '')}&backgroundColor=c0aede,b6e3f4,ffdfbf`,
      nilaiA: null, nilaiB1: null, nilaiB2: null, nilaiB3: null, nilaiB4: null, nilaiB: null,
      nilaiAkhir: null, status: null, waktuSelesai: null
    };
    
    if (onAddParticipant) {
      onAddParticipant(participantToAdd);
    }
    setShowAddModal(false);
    setSelectedId(participantToAdd.id);
    setNewParticipant({ id: '', nama: '', pangkat: '' as Pangkat, jenisKelamin: '' as 'L' | 'P', satuan: 'Korem 072/Pmk', umurKategori: 'K-1', nrp: '' });
  };
  
  // Filter unfinished list based on search query
  const filteredUnfinished = unfinished.filter(p => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const num = p.id.split('-')[1];
    return p.nama.toLowerCase().includes(q) || num.includes(q);
  });

  // Ensure selectedId is valid or adjust when filtering
  useEffect(() => {
    if ((!selectedId || !filteredUnfinished.find(p => p.id === selectedId)) && filteredUnfinished.length > 0) {
      setSelectedId(filteredUnfinished[0].id);
    }
  }, [filteredUnfinished, selectedId]);

  const selectedParticipant = participants.find(p => p.id === selectedId);

  const handleKeypad = (num: string) => {
    let current = '';
    if (activeField === 'A') current = nilaiA;
    else if (activeField === 'B1') current = nilaiB1;
    else if (activeField === 'B2') current = nilaiB2;
    else if (activeField === 'B3') current = nilaiB3;
    else if (activeField === 'B4') current = nilaiB4;

    // Allow up to 3 digits
    if (current.length < 3) {
      if (activeField === 'A') setNilaiA(prev => prev + num);
      else if (activeField === 'B1') setNilaiB1(prev => prev + num);
      else if (activeField === 'B2') setNilaiB2(prev => prev + num);
      else if (activeField === 'B3') setNilaiB3(prev => prev + num);
      else if (activeField === 'B4') setNilaiB4(prev => prev + num);
    }
  };

  const handleDel = () => {
    if (activeField === 'A') setNilaiA(prev => prev.slice(0, -1));
    else if (activeField === 'B1') setNilaiB1(prev => prev.slice(0, -1));
    else if (activeField === 'B2') setNilaiB2(prev => prev.slice(0, -1));
    else if (activeField === 'B3') setNilaiB3(prev => prev.slice(0, -1));
    else if (activeField === 'B4') setNilaiB4(prev => prev.slice(0, -1));
  };

  const handleNextField = () => {
    const fields: FieldType[] = ['A', 'B1', 'B2', 'B3', 'B4'];
    const idx = fields.indexOf(activeField);
    setActiveField(fields[(idx + 1) % fields.length]);
  };

  const handleSave = () => {
    const a = parseInt(nilaiA);
    const b1 = parseInt(nilaiB1);
    const b2 = parseInt(nilaiB2);
    const b3 = parseInt(nilaiB3);
    const b4 = parseInt(nilaiB4);
    if (!selectedId || isNaN(a) || isNaN(b1) || isNaN(b2) || isNaN(b3) || isNaN(b4)) return;
    
    // Save to main state
    onSave(selectedId, a, b1, b2, b3, b4);
    
    // Reset view
    setNilaiA('');
    setNilaiB1('');
    setNilaiB2('');
    setNilaiB3('');
    setNilaiB4('');
    setActiveField('A');
    
    // Advance to next available dynamically
    const nextUnfinished = filteredUnfinished.filter(p => p.id !== selectedId);
    if (nextUnfinished.length > 0) {
      setSelectedId(nextUnfinished[0].id);
    } else {
      setSelectedId(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#050B18] z-50 flex flex-col font-sans text-white">
      {/* Header Modal */}
      <div className="h-20 bg-[#0D1526] border-b-4 border-yellow-500 flex items-center justify-between px-8 shrink-0">
         <button onClick={onBack} className="flex items-center gap-2 px-4 py-2 bg-slate-800 rounded-lg text-white font-bold hover:bg-slate-700 transition-colors border border-slate-700 shadow-sm">
           <ArrowLeft className="w-5 h-5" /> KEMBALI
         </button>
         <h1 className="text-2xl font-black tracking-tighter uppercase text-yellow-500 flex items-center gap-3">
            <Calculator className="w-7 h-7" />
            Terminal Penilai (Tablet UI)
         </h1>
         <button onClick={onAutoSimulate} className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 rounded-lg font-bold hover:bg-yellow-500/30 transition-colors">
           <Zap className="w-5 h-5" /> SIMULASI DATA (1 ORANG)
         </button>
      </div>

      <div className="flex-1 flex overflow-hidden">
         {/* Sidebar List Peserta Antre */}
         <div className="w-[30%] bg-[#080E1A] border-r border-slate-800 flex flex-col p-4 overflow-y-auto">
            <h2 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 italic p-2 bg-slate-800/30 rounded flex justify-between items-center">
               <span>Daftar Antrean ({unfinished.length})</span>
               <button 
                 onClick={() => setShowAddModal(true)}
                 className="flex items-center gap-1 px-2 py-1 bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500 hover:text-black rounded transition-colors"
               >
                 <UserPlus className="w-3 h-3" /> Tambah
               </button>
            </h2>
            
            <div className="mb-4 relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-500" />
              </div>
              <input
                type="text"
                placeholder="Cari Nama / Nomor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-slate-800 border border-slate-700 text-sm rounded-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 block w-full pl-9 p-2.5 text-white"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-500 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex flex-col gap-2">
              {filteredUnfinished.length === 0 ? (
                <div className="p-4 text-center text-slate-500 font-bold uppercase text-xs">Kosong</div>
              ) : null}
              {filteredUnfinished.map(p => (
                <div 
                  key={p.id} 
                  onClick={() => {
                    setSelectedId(p.id);
                    setNilaiA('');
                    setNilaiB('');
                    setActiveField('A');
                  }}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-colors flex items-center gap-4 py-3 ${
                    selectedId === p.id ? 'bg-yellow-500/10 border-yellow-500' : 'bg-slate-800/20 border-transparent hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black font-mono text-lg shrink-0 ${
                    selectedId === p.id ? 'bg-yellow-500 text-black shadow-[0_0_10px_rgba(234,179,8,0.3)]' : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}>
                    {p.id.split('-')[1]}
                  </div>
                  <div className="min-w-0">
                    <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedId === p.id ? 'text-yellow-500' : 'text-slate-500'}`}>
                      {p.pangkat} • {p.umurKategori}
                    </p>
                    <p className={`font-black uppercase truncate text-sm leading-tight mt-0.5 ${selectedId === p.id ? 'text-white' : 'text-slate-300'}`}>
                      {p.nama}
                    </p>
                  </div>
                </div>
              ))}
            </div>
         </div>

         {/* Tablet Main Area */}
         <div className="flex-1 p-8 flex flex-col items-center justify-center overflow-y-auto bg-slate-900/50">
            {!selectedParticipant ? (
              <div className="text-slate-500 font-black uppercase tracking-widest flex flex-col items-center text-xl">
                <CheckCircle className="w-24 h-24 mb-6 text-green-500 opacity-50" />
                {searchQuery ? 'Peserta Tidak Ditemukan' : 'Semua Peserta Sudah Selesai Dinilai'}
              </div>
            ) : (
              <div className="w-full max-w-4xl flex gap-10 items-stretch">
                 
                 {/* Identity & Output Area */}
                 <div className="flex-1 flex flex-col gap-8">
                    {/* Big Identity Card */}
                    <div className="bg-[#0D1526] p-8 rounded-[2rem] border border-slate-700 flex items-center gap-8 shadow-2xl">
                       <img src={selectedParticipant.photoUrl} alt="Foto" className="w-28 h-28 rounded-full border-4 border-slate-600 bg-slate-800 shadow-inner" />
                       <div>
                         <p className="text-sm font-bold text-yellow-500 uppercase tracking-widest mb-1 italic">
                           Peserta {selectedParticipant.id.split('-')[1]} • Kategori {selectedParticipant.umurKategori}
                         </p>
                         <p className="text-4xl font-black text-white uppercase leading-none tracking-tight">
                           {selectedParticipant.pangkat} {selectedParticipant.nama}
                         </p>
                       </div>
                    </div>

                    {/* Displays */}
                    <div className="grid grid-cols-5 gap-3 flex-1">
                       <div 
                         onClick={() => setActiveField('A')}
                         className={`col-span-5 p-4 rounded-[1.5rem] border-4 flex justify-between items-center cursor-pointer transition-all ${
                           activeField === 'A' ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_30px_rgba(59,130,246,0.2)]' : 'bg-slate-800/50 border-slate-800 hover:border-slate-600'
                         }`}
                       >
                         <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest pl-4">Nilai A (Lari)</h3>
                         <div className={`text-6xl font-black font-mono pr-4 ${activeField === 'A' ? 'text-blue-400' : 'text-slate-500'}`}>
                           {nilaiA || '-'}
                         </div>
                       </div>

                       {[
                         {f: 'B1', label: 'B1 (Pull Ups)', val: nilaiB1},
                         {f: 'B2', label: 'B2 (Sit Ups)', val: nilaiB2},
                         {f: 'B3', label: 'B3 (Push Ups)', val: nilaiB3},
                         {f: 'B4', label: 'B4 (Shuttle)', val: nilaiB4},
                       ].map(item => (
                         <div 
                           key={item.f}
                           onClick={() => setActiveField(item.f as FieldType)}
                           className={`col-span-1 p-3 rounded-[1rem] border-4 flex flex-col items-center justify-center cursor-pointer transition-all ${
                             activeField === item.f ? 'bg-blue-600/10 border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.2)]' : 'bg-slate-800/50 border-slate-800 hover:border-slate-600'
                           }`}
                         >
                           <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center h-8 flex items-center justify-center">{item.label}</h3>
                           <div className={`text-2xl font-black font-mono ${activeField === item.f ? 'text-blue-400' : 'text-slate-500'}`}>
                             {item.val || '-'}
                           </div>
                         </div>
                       ))}
                       <div className="col-span-1 p-3 rounded-[1rem] border-4 border-slate-800/50 bg-slate-800/30 flex flex-col items-center justify-center opacity-70">
                         <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-widest text-center h-8 flex items-center justify-center">Rata B</h3>
                         <div className="text-2xl font-black font-mono text-slate-600">
                           {(!nilaiB1 || !nilaiB2 || !nilaiB3 || !nilaiB4) ? '-' : Math.round((parseInt(nilaiB1)+parseInt(nilaiB2)+parseInt(nilaiB3)+parseInt(nilaiB4))/4)}
                         </div>
                       </div>
                    </div>

                    <button 
                      onClick={handleSave}
                      disabled={!nilaiA || !nilaiB1 || !nilaiB2 || !nilaiB3 || !nilaiB4}
                      className="w-full py-8 bg-green-500 hover:bg-green-400 disabled:bg-slate-800 disabled:text-slate-600 text-[#0D1526] font-black uppercase tracking-widest text-3xl rounded-[2rem] transition-all shadow-[0_0_40px_rgba(34,197,94,0.3)] disabled:shadow-none"
                    >
                      SIMPAN HASIL
                    </button>
                 </div>

                 {/* Big Touch Keypad */}
                 <div className="w-96 bg-[#0D1526] p-8 rounded-[2rem] border border-slate-700 shrink-0 flex flex-col shadow-2xl">
                    <div className="flex items-center gap-2 text-slate-500 font-black uppercase tracking-widest text-[10px] mb-8 justify-center italic">
                       Quick Entry Keypad (Touch optimized)
                    </div>
                    <div className="grid grid-cols-3 gap-4 flex-1">
                       {[1,2,3,4,5,6,7,8,9].map(num => (
                         <button 
                           key={num} 
                           onClick={() => handleKeypad(num.toString())}
                           className="bg-slate-800/80 hover:bg-blue-600 active:bg-blue-500 active:scale-95 text-white font-black text-4xl rounded-2xl flex items-center justify-center transition-all shadow-md"
                         >
                           {num}
                         </button>
                       ))}
                       <button 
                         onClick={handleNextField} 
                         className="bg-slate-700 hover:bg-slate-600 active:scale-95 text-yellow-500 font-black uppercase text-sm rounded-2xl flex items-center justify-center transition-all shadow-md"
                       >
                         NEXT
                       </button>
                       <button 
                         onClick={() => handleKeypad('0')} 
                         className="bg-slate-800/80 hover:bg-blue-600 active:bg-blue-500 active:scale-95 text-white font-black text-4xl rounded-2xl flex items-center justify-center transition-all shadow-md"
                       >
                         0
                       </button>
                       <button 
                         onClick={handleDel} 
                         className="bg-red-500/10 hover:bg-red-500/20 active:bg-red-500/40 active:scale-95 text-red-500 font-black uppercase text-sm rounded-2xl flex items-center justify-center transition-all shadow-md border border-red-500/20"
                       >
                         DEL
                       </button>
                    </div>
                 </div>

              </div>
            )}
         </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto pt-24 pb-12">
          <div className="bg-[#0D1526] border border-slate-700 rounded-2xl w-full max-w-xl mx-auto my-auto overflow-hidden shadow-2xl relative">
            <div className="flex items-center justify-between p-6 border-b border-slate-700 bg-slate-800/50 sticky top-0 z-10">
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-yellow-500" />
                TAMBAH PESERTA MANUAL (PENILAI)
              </h2>
              <button 
                onClick={() => setShowAddModal(false)} 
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
                    value={newParticipant.id || ''}
                    onChange={e => setNewParticipant({...newParticipant, id: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white font-mono focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    required
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">NRP</label>
                  <input 
                    type="text" 
                    value={newParticipant.nrp || ''}
                    onChange={e => setNewParticipant({...newParticipant, nrp: e.target.value})}
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white font-mono focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500"
                    required
                    placeholder="Contoh: 3123..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Nama Lengkap</label>
                <input 
                  type="text" 
                  value={newParticipant.nama || ''}
                  onChange={e => setNewParticipant({...newParticipant, nama: e.target.value})}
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
                    value={newParticipant.pangkat || ''}
                    onChange={e => setNewParticipant({...newParticipant, pangkat: e.target.value as Pangkat})}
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
                    value={newParticipant.jenisKelamin || ''}
                    onChange={e => setNewParticipant({...newParticipant, jenisKelamin: e.target.value as 'L' | 'P'})}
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

              <div className="pt-4 mt-6 border-t border-slate-700 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold uppercase tracking-wider text-sm transition-colors border border-slate-700"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-3 bg-yellow-500 hover:bg-yellow-400 text-[#0D1526] rounded-xl font-black uppercase tracking-wider text-sm transition-colors shadow-lg"
                >
                  Tambahkan & Mulai Penilaian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
