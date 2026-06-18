import React, { useEffect, useState } from 'react';
import { Participant } from './types';

export function useTickerText(participants: Participant[]) {
  const [text, setText] = useState('');

  useEffect(() => {
    const finished = participants.filter((p) => p.nilaiAkhir !== null);

    if (finished.length === 0) {
      setText('BELUM ADA DATA PESERTA YANG SELESAI');
      return;
    }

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
      return `${extremeParticipant?.nama || '-'} (${extremeVal === -Infinity || extremeVal === Infinity ? 0 : extremeVal})`;
    };

    const maxA = getExtreme('nilaiA', 'max');
    const minA = getExtreme('nilaiA', 'min');
    const maxB1 = getExtreme('nilaiB1', 'max');
    const minB1 = getExtreme('nilaiB1', 'min');
    const maxB2 = getExtreme('nilaiB2', 'max');
    const minB2 = getExtreme('nilaiB2', 'min');
    const maxB3 = getExtreme('nilaiB3', 'max');
    const minB3 = getExtreme('nilaiB3', 'min');
    const maxB4 = getExtreme('nilaiB4', 'max');
    const minB4 = getExtreme('nilaiB4', 'min');
    const maxB = getExtreme('nilaiB', 'max');
    const minB = getExtreme('nilaiB', 'min');
    const maxAkhir = getExtreme('nilaiAkhir', 'max');
    const minAkhir = getExtreme('nilaiAkhir', 'min');

    const terTinggi = `TERTINGGI: Garjas A (${maxA}) - Pull Ups (${maxB1}) - Sit Ups (${maxB2}) - Push Ups (${maxB3}) - Shuttle Run (${maxB4}) - Rata B (${maxB}) - Akhir (${maxAkhir})`;
    const terRendah = `TERENDAH: Garjas A (${minA}) - Pull Ups (${minB1}) - Sit Ups (${minB2}) - Push Ups (${minB3}) - Shuttle Run (${minB4}) - Rata B (${minB}) - Akhir (${minAkhir})`;

    const newText = `${terTinggi}  •  ${terRendah}`;
    setText(newText + '  •  ' + newText + '  •  ' + newText); 
  }, [participants]);

  return text;
}
