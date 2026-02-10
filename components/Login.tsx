
import React, { useState } from 'react';
import { Wrench, Lock, KeyRound, ShieldCheck, AlertCircle } from 'lucide-react';

interface Props {
  onLogin: (remember: boolean) => void;
  correctPin: string;
  workshopName: string;
}

const Login: React.FC<Props> = ({ onLogin, correctPin, workshopName }) => {
  const [pin, setPin] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin === correctPin) {
      onLogin(remember);
    } else {
      setError(true);
      setPin('');
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4 selection:bg-blue-500/30">
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600 rounded-full blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-900 rounded-full blur-[120px]"></div>
      </div>

      <div className="max-w-md w-full relative">
        <div className="bg-gray-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] shadow-2xl">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg shadow-blue-500/20 mb-4 animate-bounce-slow">
              <Wrench className="text-white" size={32} />
            </div>
            <h1 className="text-2xl font-black text-white tracking-tight">{workshopName}</h1>
            <p className="text-gray-400 text-sm mt-1">Usta Paneline Giriş Yapın</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Giriş PIN Kodu</label>
              <div className="relative group">
                <KeyRound className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${error ? 'text-red-500' : 'text-gray-500 group-focus-within:text-blue-500'}`} size={20} />
                <input 
                  type="password"
                  maxLength={6}
                  placeholder="••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                  className={`w-full bg-black/40 border ${error ? 'border-red-500/50 bg-red-500/5' : 'border-white/10 group-focus-within:border-blue-500/50'} py-4 pl-12 pr-4 rounded-2xl text-white text-2xl tracking-[0.5em] text-center focus:outline-none transition-all placeholder:text-gray-700`}
                  autoFocus
                />
              </div>
              {error && (
                <div className="flex items-center justify-center gap-1 text-red-400 text-xs font-medium animate-in fade-in slide-in-from-top-1">
                  <AlertCircle size={14} />
                  <span>Hatalı PIN kodu, tekrar deneyin.</span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    checked={remember}
                    onChange={() => setRemember(!remember)}
                    className="sr-only peer" 
                  />
                  <div className="w-10 h-5 bg-white/10 rounded-full peer peer-checked:bg-blue-600 transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                </div>
                <span className="text-xs font-bold text-gray-400 group-hover:text-gray-300 transition-colors">Beni Hatırla</span>
              </label>
            </div>

            <button 
              type="submit"
              disabled={pin.length < 4}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-gray-700 disabled:to-gray-800 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-500/10 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group"
            >
              <ShieldCheck size={20} className="group-hover:scale-110 transition-transform" />
              Sisteme Gir
            </button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">OtoServis Pro v1.0 • Güvenli Erişim</p>
          </div>
        </div>

        <div className="mt-6 p-4 bg-white/5 border border-white/5 rounded-2xl flex items-start gap-3">
          <Lock className="text-amber-500 shrink-0" size={16} />
          <p className="text-[10px] text-gray-500 leading-relaxed">
            Varsayılan PIN: <span className="text-amber-500 font-bold">1234</span>. Güvenliğiniz için sisteme girdikten sonra Ayarlar kısmından PIN kodunuzu değiştirmeyi unutmayın.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
