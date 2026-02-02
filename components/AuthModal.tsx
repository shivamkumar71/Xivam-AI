
import React, { useState } from 'react';
import { X, Mail, Github, Chrome, User as UserIcon, Lock, ArrowRight, ShieldCheck, Github as GithubIcon } from 'lucide-react';
import { User } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onSuccess: (user: User) => void;
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose, onSuccess }) => {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionProvider, setConnectionProvider] = useState<'google' | 'github' | 'email' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const simulateConnection = async (provider: 'google' | 'github' | 'email') => {
    setError(null);
    setConnectionProvider(provider);
    setIsConnecting(true);
    
    // Professional delay to simulate OAuth handshake or password hashing
    await new Promise(resolve => setTimeout(resolve, 2000));

    if (provider === 'email' && mode === 'signup' && !name) {
      setError("Please enter your full name.");
      setIsConnecting(false);
      return;
    }

    const userData: User = provider === 'google' 
      ? { name: 'Alex Rivera', email: 'alex.rivera@gmail.com' }
      : provider === 'github'
      ? { name: 'AlexRivera-Dev', email: 'alex@github.com' }
      : { name: name || 'User', email: email || 'user@xivam.ai' };

    onSuccess(userData);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Heavy Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-md sm:backdrop-blur-2xl animate-in fade-in duration-500"
        onClick={onClose}
      />
      
      {/* Modal Container */}
      <div className="relative w-full max-w-md max-h-[95vh] bg-[#131314] border border-[#303134] rounded-[1.5rem] sm:rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] flex flex-col overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-500">
        
        {/* Loading / Connecting Overlay */}
        {isConnecting && (
          <div className="absolute inset-0 z-50 bg-[#131314] flex flex-col items-center justify-center p-6 sm:p-8 animate-in fade-in duration-300">
             <div className="relative mb-6 sm:mb-8">
               <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-blue-500/10 border-t-blue-500 animate-spin" />
               <div className="absolute inset-0 flex items-center justify-center">
                 {connectionProvider === 'google' ? <Chrome className="text-blue-400" size={24} /> : 
                  connectionProvider === 'github' ? <GithubIcon className="text-white" size={24} /> :
                  <ShieldCheck className="text-blue-500" size={24} />}
               </div>
             </div>
             <h3 className="text-lg sm:text-xl font-black text-white uppercase tracking-tight mb-2">Secure Link</h3>
             <p className="text-xs sm:text-sm text-gray-500 text-center max-w-[240px]">
               Authenticating via <span className="text-gray-300 font-bold capitalize">{connectionProvider}</span> gateway...
             </p>
          </div>
        )}

        {/* Modal Header */}
        <div className="p-5 sm:p-8 pb-0 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-600 flex items-center justify-center text-lg sm:text-xl font-black text-white shadow-lg">X</div>
            <div className="flex flex-col">
              <span className="text-xs sm:text-sm font-black text-white uppercase tracking-widest">Xivam Cloud</span>
              <span className="text-[9px] sm:text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em]">Auth Identity</span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#1e1e1f] rounded-full text-gray-500 transition-all hover:rotate-90"><X size={18} /></button>
        </div>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 scrollbar-hide">
          <div className="flex p-1 bg-[#0b0b0b] rounded-xl sm:rounded-2xl border border-[#303134] mb-8 sm:mb-10">
            <button 
              onClick={() => { setMode('signin'); setError(null); }}
              className={`flex-1 py-2.5 sm:py-3 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-lg sm:rounded-xl transition-all ${mode === 'signin' ? 'bg-[#1e1e1f] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => { setMode('signup'); setError(null); }}
              className={`flex-1 py-2.5 sm:py-3 text-[10px] sm:text-xs font-black uppercase tracking-widest rounded-lg sm:rounded-xl transition-all ${mode === 'signup' ? 'bg-[#1e1e1f] text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
            >
              Sign Up
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-2 sm:gap-3">
               <button 
                 onClick={() => simulateConnection('google')}
                 className="flex items-center justify-center gap-2 sm:gap-3 py-3 sm:py-3.5 bg-[#1e1e1f] border border-[#303134] text-[10px] sm:text-xs font-bold text-gray-300 rounded-xl sm:rounded-2xl hover:bg-white hover:text-black hover:border-white transition-all transform active:scale-[0.97]"
               >
                 <Chrome size={14} /> Google
               </button>
               <button 
                 onClick={() => simulateConnection('github')}
                 className="flex items-center justify-center gap-2 sm:gap-3 py-3 sm:py-3.5 bg-[#1e1e1f] border border-[#303134] text-[10px] sm:text-xs font-bold text-gray-300 rounded-xl sm:rounded-2xl hover:bg-[#24292e] hover:text-white hover:border-[#24292e] transition-all transform active:scale-[0.97]"
               >
                 <Github size={14} /> GitHub
               </button>
            </div>

            <div className="relative py-1 sm:py-2">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#303134]"></div></div>
              <div className="relative flex justify-center"><span className="bg-[#131314] px-4 text-[8px] sm:text-[9px] font-black text-gray-600 uppercase tracking-[0.3em]">OR SECURE MAIL</span></div>
            </div>

            <div className="space-y-3 sm:space-y-4">
              {mode === 'signup' && (
                <div className="animate-in slide-in-from-left-2 duration-300">
                  <div className="relative group">
                    <UserIcon size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-blue-500 transition-colors" />
                    <input 
                      type="text"
                      placeholder="Display Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-[#0b0b0b] border border-[#303134] rounded-xl sm:rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-xs sm:text-sm text-white placeholder:text-gray-700 focus:outline-none focus:border-blue-500/50 transition-all"
                    />
                  </div>
                </div>
              )}

              <div className="relative group">
                <Mail size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="email"
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0b0b0b] border border-[#303134] rounded-xl sm:rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-xs sm:text-sm text-white placeholder:text-gray-700 focus:outline-none focus:border-blue-500/50 transition-all"
                />
              </div>

              <div className="relative group">
                <Lock size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="password"
                  placeholder="Secret Key"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0b0b0b] border border-[#303134] rounded-xl sm:rounded-2xl pl-11 pr-4 py-3.5 sm:py-4 text-xs sm:text-sm text-white placeholder:text-gray-700 focus:outline-none focus:border-blue-500/50 transition-all"
                />
              </div>

              {error && (
                <div className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 rounded-xl text-[9px] sm:text-[10px] font-bold text-red-400 flex items-center gap-2 animate-in slide-in-from-top-2">
                   <AlertCircle size={12} /> {error}
                </div>
              )}

              <button 
                onClick={() => simulateConnection('email')}
                className="w-full py-3.5 sm:py-4 bg-blue-600 hover:bg-blue-500 text-white font-black text-[10px] sm:text-xs uppercase tracking-[0.2em] rounded-xl sm:rounded-2xl shadow-xl shadow-blue-500/20 transition-all transform active:scale-[0.97] flex items-center justify-center gap-2 sm:gap-3 group"
              >
                {mode === 'signin' ? 'Verify Profile' : 'Join Studio'}
                <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>

            <p className="text-center text-[9px] sm:text-[10px] text-gray-600 leading-relaxed max-w-[280px] mx-auto uppercase tracking-tighter">
              Secured by Xivam Core Systems & Data Encryption Protocols
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const AlertCircle = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
);

export default AuthModal;
