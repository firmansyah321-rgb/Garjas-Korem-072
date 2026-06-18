import React from 'react';
import { motion } from 'motion/react';
import { useTickerText } from '../hooks';
import { Participant } from '../types';

interface TickerTapeProps {
  participants: Participant[];
}

export function TickerTape({ participants }: TickerTapeProps) {
  const text = useTickerText(participants);

  return (
    <footer className="h-12 bg-black flex items-center shrink-0 border-t border-slate-800 overflow-hidden relative">
      <div className="bg-yellow-500 h-full flex items-center px-4 font-black text-black text-sm uppercase italic skew-x-[-15deg] ml-[-10px] z-10 relative shadow-[4px_0_10px_rgba(0,0,0,0.5)]">
        <span className="skew-x-[15deg] pl-2 tracking-widest text-[#0D1526]">Ticker Updates</span>
      </div>
      
      <div className="flex-1 whitespace-nowrap flex items-center px-6 overflow-hidden text-sm sm:text-base font-bold tracking-wide uppercase h-full relative">
        <div className="marquee-container h-full">
          <div className="marquee-content h-full flex items-center">
             <span className="text-slate-400 mr-2">{text}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
