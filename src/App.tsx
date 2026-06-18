import React, { useState, useEffect, useRef } from 'react';
import { generateInitialData, simulateCompletion } from './data';
import { Participant, STANDAR_LULUS } from './types';
import { Header } from './components/Header';
import { LiveHighlight } from './components/LiveHighlight';
import { Leaderboard } from './components/Leaderboard';
import { TickerTape } from './components/TickerTape';
import { AssessorTablet } from './components/AssessorTablet';
import { DataAdmin } from './components/DataAdmin';
import { LoginScreen, Role } from './components/LoginScreen';

export default function App() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [role, setRole] = useState<Role | null>(null);
  const [view, setView] = useState<'dashboard' | 'assessor' | 'admin'>('dashboard');
  const [autoSimulate, setAutoSimulate] = useState(true);
  const hasInitialized = useRef(false);

  // Initialize data and start simulation
  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    // 1. Generate 100 empty participants
    let currentData = generateInitialData();
    
    // 2. Pre-fill initial 30 participants instantly to populate board
    const now = Date.now();
    for (let i = 0; i < 30; i++) {
        currentData[i] = simulateCompletion(currentData[i], now - Math.random() * 100000);
    }
    setParticipants([...currentData]);
  }, []);

  // Handle continuous automatic simulation toggle
  useEffect(() => {
    if (!autoSimulate || !role) return;
    
    // 3. Start interval to simulate new completions every 4 seconds
    const timer = setInterval(() => {
      setParticipants((prev) => {
        // Find a participant who hasn't finished yet
        const unfinished = prev.filter(p => p.nilaiAkhir === null);
        if (unfinished.length === 0) {
          clearInterval(timer);
          return prev;
        }

        // Pick one randomly
        const randomIndex = Math.floor(Math.random() * unfinished.length);
        const selected = unfinished[randomIndex];

        // Simulate completion
        const updatedParticipant = simulateCompletion(selected, Date.now());

        // Replace in array
        return prev.map(p => p.id === updatedParticipant.id ? updatedParticipant : p);
      });
    }, 4000);

    return () => clearInterval(timer);
  }, [autoSimulate]);

  const finishedCount = participants.filter(p => p.nilaiAkhir !== null).length;

  const handleManualSave = (id: string, nilaiA: number, nilaiB1: number, nilaiB2: number, nilaiB3: number, nilaiB4: number) => {
    setParticipants(prev => prev.map(p => {
      if (p.id === id) {
        const nilaiB = Math.round((nilaiB1 + nilaiB2 + nilaiB3 + nilaiB4) / 4);
        const nilaiAkhir = Math.round((nilaiA + nilaiB) / 2);
        const status = nilaiAkhir >= STANDAR_LULUS ? 'MS' : 'TMS';
        return {
          ...p,
          nilaiA,
          nilaiB1,
          nilaiB2,
          nilaiB3,
          nilaiB4,
          nilaiB,
          nilaiAkhir,
          status,
          waktuSelesai: Date.now()
        };
      }
      return p;
    }));
  };

  const handleManualSimulate = () => {
    setParticipants((prev) => {
      const unfinished = prev.filter(p => p.nilaiAkhir === null);
      if (unfinished.length === 0) return prev;
      const randomIndex = Math.floor(Math.random() * unfinished.length);
      const selected = unfinished[randomIndex];
      const updatedParticipant = simulateCompletion(selected, Date.now());
      return prev.map(p => p.id === updatedParticipant.id ? updatedParticipant : p);
    });
  };

  if (!role) {
    return <LoginScreen onLogin={setRole} />;
  }

  return (
    <>
      <div className={`flex flex-col h-screen w-screen bg-[#050B18] text-white overflow-hidden font-sans ${(view === 'assessor' || view === 'admin') ? 'hidden' : ''}`}>
        <Header 
          finishedCount={finishedCount} 
          totalCount={participants.length} 
          role={role}
          onLogout={() => {
            setRole(null);
            setView('dashboard');
          }}
          onOpenTablet={() => {
            setView('assessor');
            setAutoSimulate(false);
          }} 
          onOpenAdmin={() => {
            setView('admin');
            setAutoSimulate(false);
          }}
        />
        
        <main className="flex-1 flex flex-row overflow-hidden border-t border-slate-800/50">
          <LiveHighlight participants={participants} />
          <Leaderboard participants={participants} />
        </main>

        <TickerTape participants={participants} />
      </div>

      {view === 'assessor' && (
        <AssessorTablet 
          participants={participants}
          onSave={handleManualSave}
          onAutoSimulate={handleManualSimulate}
          onAddParticipant={(p) => setParticipants(prev => [...prev, p])}
          onBack={() => {
            setView('dashboard');
            setAutoSimulate(true);
          }}
        />
      )}

      {view === 'admin' && (
        <DataAdmin 
          participants={participants}
          onUpdateData={(newData) => setParticipants(newData)}
          onBack={() => {
            setView('dashboard');
            setAutoSimulate(true);
          }}
        />
      )}
    </>
  );
}
