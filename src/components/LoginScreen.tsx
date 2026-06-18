import React, { useState } from 'react';
import { Shield, KeyRound, User, Users, Lock, ChevronRight } from 'lucide-react';

export type Role = 'guest' | 'admin' | 'superadmin';

interface LoginScreenProps {
  onLogin: (role: Role) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<Role>('guest');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (selectedRole === 'guest') {
      onLogin('guest');
    } else if (selectedRole === 'admin') {
      if (password === 'admin123') {
        onLogin('admin');
      } else {
        setError('Password admin salah! (Hint: admin123)');
      }
    } else if (selectedRole === 'superadmin') {
      if (password === 'super123') {
        onLogin('superadmin');
      } else {
        setError('Password superadmin salah! (Hint: super123)');
      }
    }
  };

  return (
    <div className="flex h-screen w-screen bg-[#050B18] items-center justify-center font-sans text-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-900/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-yellow-900/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="bg-[#0D1526] p-10 rounded-3xl border border-slate-800 shadow-2xl w-full max-w-md relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="w-20 h-20 bg-white items-center justify-center text-[#0D1526] mb-4 shadow-[0_0_20px_rgba(255,255,255,0.2)] overflow-hidden rounded-full flex">
            <img 
              src="/logo-korem-072.png" 
              alt="Logo Korem 072/Pamungkas" 
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.onerror = null;
                target.src = "https://upload.wikimedia.org/wikipedia/commons/4/4e/Lambang_Kodam_Diponegoro.svg"; // Fallback
              }}
            />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-center">Akses Sistem</h1>
          <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-2">Hasil Nilai Garjas</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="grid grid-cols-3 gap-3">
            <div 
              onClick={() => { setSelectedRole('guest'); setPassword(''); setError(''); }}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                selectedRole === 'guest' ? 'bg-slate-700 border-slate-400' : 'bg-transparent border-slate-800 hover:bg-slate-800/50'
              }`}
            >
              <Users className={`w-6 h-6 mb-2 ${selectedRole === 'guest' ? 'text-white' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold uppercase ${selectedRole === 'guest' ? 'text-white' : 'text-slate-500'}`}>Guest</span>
            </div>
            <div 
              onClick={() => { setSelectedRole('admin'); setPassword(''); setError(''); }}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                selectedRole === 'admin' ? 'bg-blue-900/30 border-blue-500' : 'bg-transparent border-slate-800 hover:bg-slate-800/50'
              }`}
            >
              <User className={`w-6 h-6 mb-2 ${selectedRole === 'admin' ? 'text-blue-400' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold uppercase ${selectedRole === 'admin' ? 'text-blue-400' : 'text-slate-500'}`}>Penilai</span>
            </div>
            <div 
              onClick={() => { setSelectedRole('superadmin'); setPassword(''); setError(''); }}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 cursor-pointer transition-all ${
                selectedRole === 'superadmin' ? 'bg-yellow-900/30 border-yellow-500' : 'bg-transparent border-slate-800 hover:bg-slate-800/50'
              }`}
            >
              <Lock className={`w-6 h-6 mb-2 ${selectedRole === 'superadmin' ? 'text-yellow-500' : 'text-slate-500'}`} />
              <span className={`text-xs font-bold uppercase ${selectedRole === 'superadmin' ? 'text-yellow-500' : 'text-slate-500'}`}>Superadmin</span>
            </div>
          </div>

          <div className={`transition-all duration-300 overflow-hidden ${selectedRole !== 'guest' ? 'h-[70px] opacity-100' : 'h-0 opacity-0'}`}>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <KeyRound className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="password"
                placeholder={selectedRole === 'admin' ? 'Password (admin123)' : 'Password (super123)'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="bg-slate-900 border-2 border-slate-700 text-sm rounded-xl focus:ring-0 focus:border-yellow-500 block w-full pl-12 p-3.5 text-white font-mono placeholder-slate-600 outline-none transition-colors"
                autoFocus={selectedRole !== 'guest'}
              />
            </div>
          </div>

          {error && <p className="text-red-500 text-xs font-bold text-center -mt-2">{error}</p>}

          <button 
            type="submit"
            className={`flex items-center justify-center gap-2 w-full py-4 rounded-xl font-black uppercase tracking-widest transition-all ${
              selectedRole === 'superadmin' 
                ? 'bg-yellow-500 hover:bg-yellow-400 text-black shadow-[0_0_20px_rgba(234,179,8,0.3)]' 
                : selectedRole === 'admin'
                  ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(37,99,235,0.3)]'
                  : 'bg-white hover:bg-slate-200 text-black shadow-[0_0_20px_rgba(255,255,255,0.2)]'
            }`}
          >
            Masuk Sistem <ChevronRight className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
