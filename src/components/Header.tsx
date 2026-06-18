import React, { useState, useEffect } from 'react';
import { Shield, TabletSmartphone, Database, LogOut } from 'lucide-react';
import { Role } from './LoginScreen';

interface HeaderProps {
  finishedCount: number;
  totalCount: number;
  role: Role;
  onOpenTablet: () => void;
  onOpenAdmin: () => void;
  onLogout: () => void;
}

export function Header({ finishedCount, totalCount, role, onOpenTablet, onOpenAdmin, onLogout }: HeaderProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="h-24 bg-[#0D1526] border-b-4 border-yellow-500 flex items-center justify-between px-8 shrink-0 shadow-lg relative overflow-hidden">
      {/* Background Header Image */}
      <div 
        className="absolute inset-0 z-0 opacity-20 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1470&auto=format&fit=crop')" }} 
      />
      <div className="absolute inset-0 z-0 bg-gradient-to-r from-[#0D1526] via-[#0D1526]/80 to-[#0D1526]"></div>

      <div className="flex items-center gap-4 relative z-10">
        <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center text-[#0D1526] overflow-hidden">
          <img 
            src="/logo-korem-072.png" 
            alt="Logo Korem 072/Pamungkas" 
            className="w-full h-full object-cover"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.onerror = null;
              target.src = "https://upload.wikimedia.org/wikipedia/commons/4/4e/Lambang_Kodam_Diponegoro.svg"; // Fallback ke logo kodam IV Diponegoro jika logo belum diupload
            }}
          />
        </div>
        <div className="flex flex-col">
          <h1 className="text-3xl font-black tracking-tighter uppercase leading-none drop-shadow-md">Hasil Nilai Garjas</h1>
          <p className="text-sm text-slate-300 font-bold uppercase tracking-widest mt-1">Korem 072/Pamungkas</p>
        </div>
      </div>

      <div className="flex gap-12 items-center relative z-10">
        <div className="text-right">
          <p className="text-xs text-slate-500 font-bold uppercase mb-1">Real-Time Progress</p>
          <div className="flex items-center gap-3">
            <div className="w-48 h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-green-500 transition-all duration-500" 
                style={{ width: `${(finishedCount / totalCount) * 100}%` }}
              ></div>
            </div>
            <p className="text-2xl font-black italic">
              {finishedCount}<span className="text-slate-500 text-base font-normal not-italic">/{totalCount}</span>
            </p>
          </div>
        </div>
        
        <div className="h-12 w-px bg-slate-700"></div>
        
        <div className="text-right">
          <p className="text-xs text-slate-500 font-bold uppercase mb-2">Current Time</p>
          <p className="text-3xl font-black tracking-tight font-mono text-yellow-500">
            {time.toLocaleTimeString('id-ID', { hour12: false })}
          </p>
        </div>

        <div className="text-right flex items-center ml-4 pl-4 border-l border-slate-700 gap-3">
          {role === 'superadmin' && (
            <button 
              onClick={onOpenAdmin}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-600 rounded-lg uppercase font-bold text-xs tracking-widest transition-colors cursor-pointer"
            >
              <Database className="w-4 h-4" /> Data & Komparasi
            </button>
          )}
          {(role === 'admin' || role === 'superadmin') && (
            <button 
              onClick={onOpenTablet}
              className="flex items-center gap-2 px-4 py-2.5 bg-yellow-500/10 text-yellow-500 hover:bg-yellow-500/20 border border-yellow-500/50 rounded-lg uppercase font-bold text-xs tracking-widest transition-colors cursor-pointer"
            >
              <TabletSmartphone className="w-4 h-4" /> Mode Penilai
            </button>
          )}
          <button 
            onClick={onLogout}
            className="flex items-center justify-center p-2 rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer ml-1"
            title="Keluar"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
