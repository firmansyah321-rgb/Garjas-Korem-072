import React, { useState, useEffect, useMemo } from 'react';
import { Participant } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Search, X } from 'lucide-react';

interface LeaderboardProps {
  participants: Participant[];
}

const ITEMS_PER_PAGE = 10;
const PAGE_DURATION = 10000; // 10 seconds

export function Leaderboard({ participants }: LeaderboardProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const interactionTimeoutRef = React.useRef<NodeJS.Timeout | null>(null);

  const handleManualPagination = (page: number) => {
    setCurrentPage(page);
    setIsPaused(true);
  };

  // Get ranked participants (only those with scores)
  const rankedParticipants = useMemo(() => {
    let list = [...participants].filter((p) => p.nilaiAkhir !== null);

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => {
        const num = p.id.split('-')[1] || '';
        const name = p.nama.toLowerCase();
        const score = p.nilaiAkhir?.toString() || '';
        return name.includes(q) || num.includes(q) || score.includes(q);
      });
    }

    return list.sort((a, b) => {
      // Sort primarily by Final Score (Descending)
      if (b.nilaiAkhir !== a.nilaiAkhir) {
        return (b.nilaiAkhir || 0) - (a.nilaiAkhir || 0);
      }
      // Secondary sort by completion time (Ascending - earlier is better if same score)
      return (a.waktuSelesai || 0) - (b.waktuSelesai || 0);
    });
  }, [participants, searchQuery]);

  const totalPages = Math.ceil(rankedParticipants.length / ITEMS_PER_PAGE) || 1;

  // Auto-scroll pagination
  useEffect(() => {
    // Pause auto-scroll if search is active or there's only 1 page or if user is interacting
    if (totalPages <= 1 || searchQuery.trim() !== '' || isPaused) return;
    
    const timer = setInterval(() => {
      setCurrentPage((prev) => (prev + 1) % totalPages);
    }, PAGE_DURATION);

    return () => clearInterval(timer);
  }, [totalPages, searchQuery, isPaused]);

  // Reset to first page if current page exceeds total pages after an update or when searching
  useEffect(() => {
    if (searchQuery.trim() !== '') {
      setCurrentPage(0);
    } else if (currentPage >= totalPages) {
      setCurrentPage(Math.max(0, totalPages - 1));
    }
  }, [totalPages, currentPage, searchQuery]);

  const currentData = rankedParticipants.slice(
    currentPage * ITEMS_PER_PAGE,
    (currentPage + 1) * ITEMS_PER_PAGE
  );

  return (
    <section className="flex-1 bg-[#050B18] p-6 flex flex-col h-full overflow-hidden relative">
      <div className="flex justify-between items-end mb-4 px-2 shrink-0">
        <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center">
          Leaderboard 
          <span className="text-slate-600 font-medium ml-3 text-lg">
            {searchQuery ? 'Hasil Pencarian' : `Halaman ${currentPage + 1}/${totalPages}`}
          </span>
        </h2>
        
        <div className="flex items-center gap-6">
          {/* Search Input */}
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-500 group-focus-within:text-yellow-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Cari Nama, No, Nilai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-800/50 border border-slate-700 text-sm rounded-lg focus:ring-1 focus:ring-yellow-500 focus:border-yellow-500 block w-64 pl-9 text-white font-mono h-9 placeholder-slate-500 transition-all outline-none"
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
          
          <div className="flex gap-4 text-[10px] font-bold uppercase pb-1">
            <span className="flex items-center gap-1 text-slate-400"><span className="w-2 h-2 rounded-full bg-green-500"></span> MS</span>
            <span className="flex items-center gap-1 text-slate-400"><span className="w-2 h-2 rounded-full bg-red-500"></span> TMS</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col border border-slate-800 rounded-xl overflow-hidden bg-transparent shrink-0 h-0">
        {/* Table Header */}
        <div className="flex bg-slate-800/50 text-xs sm:text-sm font-black uppercase text-slate-400 tracking-wider shrink-0 border-b border-slate-700">
          <div className="py-3 px-2 w-12 text-center">Rank</div>
          <div className="py-3 px-2 w-48 xl:w-56 truncate">Identitas</div>
          <div className="py-3 px-1 flex-1 text-center" title="Lari 12 Menit">Garjas A (Lari)</div>
          <div className="py-3 px-1 flex-1 text-center" title="Pull Ups">Pull Ups (B1)</div>
          <div className="py-3 px-1 flex-1 text-center" title="Sit Ups">Sit Ups (B2)</div>
          <div className="py-3 px-1 flex-1 text-center" title="Push Ups">Push Ups (B3)</div>
          <div className="py-3 px-1 flex-1 text-center" title="Shuttle Run">Shuttle Run (B4)</div>
          <div className="py-3 px-1 flex-1 text-center" title="Rata-rata Garjas B">Rata-rata Garjas B</div>
          <div className="py-3 px-2 w-16 text-center text-yellow-500">Akhir</div>
          <div className="py-3 px-2 w-12 text-center">ST</div>
        </div>

        {/* Table Body */}
        <div className="flex-1 relative overflow-hidden flex flex-col bg-transparent">
          {rankedParticipants.length === 0 ? (
             <div className="absolute inset-0 flex items-center justify-center text-slate-500 font-black uppercase tracking-widest text-sm">
               {searchQuery ? 'Tidak Ada Data Yang Match' : 'Data Belum Tersedia'}
             </div>
          ) : (
             <div className="absolute inset-0 flex flex-col overflow-hidden divide-y divide-slate-800 pb-2">
               <AnimatePresence mode="popLayout" initial={false}>
                 {currentData.map((p, index) => {
                    // For searching, we show actual global rank among all finished, but maybe recalculate it or just show index based on filtered?
                    // To keep it simple, we just show 1,2,3 for the current filtered list.
                    const displayRank = (currentPage * ITEMS_PER_PAGE) + index + 1;
                    const isTop1 = displayRank === 1 && !searchQuery;
                    const isTMS = p.status === 'TMS';
                    const noPeserta = p.id.includes('-') ? p.id.split('-')[1] : p.id;

                    let rowClass = "flex items-center transition-colors ";
                    if (isTop1) rowClass += "bg-yellow-500/10 ";
                    else if (isTMS) rowClass += "bg-red-500/5 ";
                    else rowClass += "hover:bg-slate-800/20 ";

                    let rankClass = "py-3 px-2 w-12 text-center font-black ";
                    if (isTop1) rankClass += "text-yellow-500";
                    else if (displayRank === 2 && !searchQuery) rankClass += "text-slate-300";
                    else if (displayRank === 3 && !searchQuery) rankClass += "text-amber-600";
                    else rankClass += "text-slate-500";

                    return (
                      <motion.div
                        key={p.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, transition: { duration: 0.1 } }}
                        className={rowClass}
                      >
                         <div className={rankClass}>
                           {displayRank.toString().padStart(2, '0')}
                         </div>
                         <div className="py-3 px-2 w-48 xl:w-56 flex items-center gap-2 min-w-0">
                           <div className="truncate">
                             <div className="flex items-center flex-wrap gap-1.5 mb-1">
                               <span className="text-[10px] sm:text-xs font-bold text-slate-300 font-mono hidden sm:inline-block">#{noPeserta}</span>
                               <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase">{p.pangkat}</span>
                               <span className="text-[10px] px-1 py-0.5 rounded border border-slate-700 font-bold text-slate-400 bg-slate-800/50">{p.jenisKelamin}</span>
                             </div>
                             <p className="text-white font-black uppercase truncate text-sm sm:text-base leading-tight">{p.nama}</p>
                           </div>
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-300 font-medium truncate">
                           {p.nilaiA ?? '-'}
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-400 font-medium truncate">
                           {p.nilaiB1 ?? '-'}
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-400 font-medium truncate">
                           {p.nilaiB2 ?? '-'}
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-400 font-medium truncate">
                           {p.nilaiB3 ?? '-'}
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-400 font-medium truncate">
                           {p.nilaiB4 ?? '-'}
                         </div>
                         <div className="py-3 px-1 flex-1 text-center font-mono text-sm sm:text-base text-slate-300 font-medium truncate">
                           {p.nilaiB ?? '-'}
                         </div>
                         <div className={`py-3 px-2 w-16 text-center font-black font-mono text-xl sm:text-2xl truncate ${isTop1 ? 'text-yellow-400' : (isTMS ? 'text-red-500' : 'text-white')}`}>
                           {p.nilaiAkhir ?? '-'}
                         </div>
                         <div className={`py-3 px-2 w-12 text-center font-black text-sm sm:text-base uppercase truncate ${isTMS ? 'text-red-500' : 'text-green-500'}`}>
                           {p.status ?? '-'}
                         </div>
                      </motion.div>
                    );
                 })}
               </AnimatePresence>
             </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && !searchQuery && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-700 bg-slate-800/30 shrink-0">
             <div className="text-xs font-bold text-slate-500 uppercase tracking-widest">
               Data {currentPage * ITEMS_PER_PAGE + 1} - {Math.min((currentPage + 1) * ITEMS_PER_PAGE, rankedParticipants.length)} dari {rankedParticipants.length}
             </div>
             <div className="flex items-center gap-1.5">
               <button
                 onClick={() => setIsPaused(!isPaused)}
                 className={`px-3 py-1.5 rounded border border-slate-700 font-bold text-xs uppercase cursor-pointer flex gap-1 items-center transition-colors mr-2 ${isPaused ? 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                 title={isPaused ? "Lanjutkan Auto-Scroll" : "Pause Auto-Scroll"}
               >
                 {isPaused ? 'Auto-Scroll: OFF' : 'Auto-Scroll: ON'}
               </button>
               <button 
                 onClick={() => handleManualPagination(Math.max(0, currentPage - 1))}
                 disabled={currentPage === 0}
                 className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs disabled:opacity-30 hover:bg-slate-700 transition-colors uppercase cursor-pointer"
               >
                 Prev
               </button>
               
               <div className="flex gap-1 mx-2">
                 {Array.from({ length: Math.min(totalPages, 5) }).map((_, i) => {
                    let displayIndex = i;
                    if (totalPages > 5 && currentPage > 2) {
                      displayIndex = currentPage - 2 + i;
                      if (displayIndex >= totalPages) {
                        displayIndex = totalPages - 5 + i;
                      }
                    }
                    return (
                      <button
                        key={displayIndex}
                        onClick={() => handleManualPagination(displayIndex)}
                        className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs transition-colors border cursor-pointer ${
                          currentPage === displayIndex 
                            ? 'bg-yellow-500 border-yellow-500 text-[#050B18]' 
                            : 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700'
                        }`}
                      >
                        {displayIndex + 1}
                      </button>
                    )
                 })}
               </div>

               <button 
                 onClick={() => handleManualPagination(Math.min(totalPages - 1, currentPage + 1))}
                 disabled={currentPage === totalPages - 1}
                 className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-bold text-xs disabled:opacity-30 hover:bg-slate-700 transition-colors uppercase cursor-pointer"
               >
                 Next
               </button>
             </div>
          </div>
        )}
      </div>
    </section>
  );
}
