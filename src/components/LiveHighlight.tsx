import React, { useMemo } from 'react';
import { Participant } from '../types';
import { motion } from 'motion/react';
import { Trophy, ArrowDown } from 'lucide-react';

interface LiveHighlightProps {
  participants: Participant[];
}

export function LiveHighlight({ participants }: LiveHighlightProps) {
  const finished = participants.filter((p) => p.nilaiAkhir !== null);

  const extremes = useMemo(() => {
    if (finished.length === 0) return null;

    const getExtreme = (key: keyof Participant, type: 'max' | 'min') => {
      let extremeVal = type === 'max' ? -Infinity : Infinity;
      let extremeParticipant: Participant | null = null;
      
      for (const p of finished) {
        const val = p[key] as number;
        if (val === null || val === undefined || isNaN(val)) continue;
        
        if (type === 'max' && val > extremeVal) {
          extremeVal = val;
          extremeParticipant = p;
        } else if (type === 'min' && val < extremeVal) {
          extremeVal = val;
          extremeParticipant = p;
        }
      }
      return { participant: extremeParticipant, value: (extremeVal === -Infinity || extremeVal === Infinity) ? 0 : extremeVal };
    };

    return {
      max: {
        A: getExtreme('nilaiA', 'max'),
        B1: getExtreme('nilaiB1', 'max'),
        B2: getExtreme('nilaiB2', 'max'),
        B3: getExtreme('nilaiB3', 'max'),
        B4: getExtreme('nilaiB4', 'max'),
        RataB: getExtreme('nilaiB', 'max'),
        Akhir: getExtreme('nilaiAkhir', 'max'),
      },
      min: {
        A: getExtreme('nilaiA', 'min'),
        B1: getExtreme('nilaiB1', 'min'),
        B2: getExtreme('nilaiB2', 'min'),
        B3: getExtreme('nilaiB3', 'min'),
        B4: getExtreme('nilaiB4', 'min'),
        RataB: getExtreme('nilaiB', 'min'),
        Akhir: getExtreme('nilaiAkhir', 'min'),
      }
    };
  }, [finished]);

  const renderItem = (label: string, data: { participant: Participant | null, value: number } | undefined, type: 'max' | 'min') => {
    if (!data || !data.participant) return null;
    
    const isMax = type === 'max';
    
    return (
      <div className={`p-3 rounded-xl border ${isMax ? 'bg-green-900/10 border-green-500/30' : 'bg-red-900/10 border-red-500/30'} flex flex-col gap-1`}>
        <div className="flex justify-between items-center">
          <span className={`text-xs sm:text-sm font-bold uppercase ${isMax ? 'text-green-400' : 'text-red-400'}`}>
            {label}
          </span>
          <span className={`text-2xl sm:text-3xl font-black font-mono ${isMax ? 'text-green-300' : 'text-red-300'}`}>
            {data.value}
          </span>
        </div>
        <div className="flex items-center gap-2 mt-1">
          <img src={data.participant.photoUrl} alt="Participant" className="w-6 h-6 rounded-full bg-slate-700" />
          <p className="text-sm rounded font-bold text-slate-300 truncate uppercase">
            {data.participant.pangkat} {data.participant.nama}
          </p>
        </div>
      </div>
    );
  };

  return (
    <section className="w-[30%] bg-[#080E1A] p-6 flex flex-col gap-4 shrink-0 relative z-0 h-full overflow-hidden border-l border-slate-800">
      <div className="flex items-center justify-between shrink-0">
        <h2 className="text-base sm:text-lg font-black text-yellow-500 uppercase tracking-widest italic border-l-4 border-yellow-500 pl-3">Live Updates (Total)</h2>
        <div className="w-2 h-2 bg-red-600 rounded-full shadow-[0_0_8px_rgba(220,38,38,0.8)] animate-pulse"></div>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 pb-4 space-y-6 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-slate-800/50 [&::-webkit-scrollbar-thumb]:bg-slate-600 [&::-webkit-scrollbar-thumb]:rounded-full">
        {!extremes ? (
          <div className="flex items-center justify-center text-slate-500 h-full font-bold uppercase tracking-widest text-[10px]">
            Menunggu Data
          </div>
        ) : (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="w-4 h-4 text-green-500" />
                <h3 className="text-xs font-black text-green-500 uppercase tracking-widest">Tertinggi</h3>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                {renderItem('A (Lari)', extremes.max.A, 'max')}
                {renderItem('Pull Ups (B1)', extremes.max.B1, 'max')}
                {renderItem('Sit Ups (B2)', extremes.max.B2, 'max')}
                {renderItem('Push Ups (B3)', extremes.max.B3, 'max')}
                {renderItem('Shuttle Run (B4)', extremes.max.B4, 'max')}
                {renderItem('Rata B', extremes.max.RataB, 'max')}
              </div>
              {renderItem('Nilai Akhir', extremes.max.Akhir, 'max')}
            </motion.div>

            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
              <div className="flex items-center gap-2 mb-2">
                <ArrowDown className="w-4 h-4 text-red-500" />
                <h3 className="text-xs font-black text-red-500 uppercase tracking-widest">Terendah</h3>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-2">
                {renderItem('A (Lari)', extremes.min.A, 'min')}
                {renderItem('Pull Ups (B1)', extremes.min.B1, 'min')}
                {renderItem('Sit Ups (B2)', extremes.min.B2, 'min')}
                {renderItem('Push Ups (B3)', extremes.min.B3, 'min')}
                {renderItem('Shuttle Run (B4)', extremes.min.B4, 'min')}
                {renderItem('Rata B', extremes.min.RataB, 'min')}
              </div>
              {renderItem('Nilai Akhir', extremes.min.Akhir, 'min')}
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
