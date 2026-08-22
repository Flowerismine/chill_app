import React from 'react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PromoSectionProps {
  onOpenAuth: () => void;
}

export const PromoSection: React.FC<PromoSectionProps> = ({ onOpenAuth }) => {
  const { user } = useAuth();

  if (user) return null;

  return (
    <div className="relative my-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Glow Card */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-red-950/60 via-[#181824] to-[#101018] border border-red-500/30 p-8 sm:p-12 shadow-2xl">
        
        {/* Background glow circle */}
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pengalaman Sinematik Penuh</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-black text-white tracking-tight leading-tight">
              Tonton Semua Film & Serial Favorit Tanpa Batas di Chill
            </h2>

            <p className="text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
              Daftar sekarang untuk sinkronisasi posisi menit tontonan dan daftar tontonan antar HP dan Web secara otomatis.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                <CheckCircle2 className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>Kualitas 4K Ultra HD & Dolby</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                <CheckCircle2 className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>Subtitle Indonesia & Multi Audio</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
                <CheckCircle2 className="w-4 h-4 text-red-500 flex-shrink-0" />
                <span>Bebas Gangguan Iklan</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center lg:items-end justify-center">
            <button
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-extrabold text-base rounded-2xl shadow-xl shadow-red-600/40 transition transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 group"
            >
              <span>Mulai Nonton Gratis</span>
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition" />
            </button>
            <p className="text-[11px] text-zinc-500 mt-2">Bisa dibatalkan kapan saja • Tanpa biaya tersembunyi</p>
          </div>

        </div>

      </div>
    </div>
  );
};
