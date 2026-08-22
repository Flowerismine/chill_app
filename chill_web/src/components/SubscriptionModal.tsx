import React, { useState } from 'react';
import { X, Crown, CheckCircle2, ShieldCheck, ArrowRight, Smartphone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose }) => {
  const { user, isVip, refreshProfile } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleSubscribe = async () => {
    if (!user) {
      alert('Silakan masuk atau daftar akun terlebih dahulu.');
      return;
    }

    setIsProcessing(true);
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 30);

      await supabase.from('subscriptions').upsert({
        user_id: user.id,
        status: 'active',
        plan_id: 'vip_single',
        expires_at: expiresAt.toISOString(),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id',
      });

      await refreshProfile();
      setSuccessMsg('Selamat! Akun Anda kini aktif sebagai VIP Member (Rp 10.000 / bulan).');
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 2000);
    } catch (err: any) {
      console.error('Subscription error:', err);
      alert('Gagal memproses langganan: ' + (err.message || 'Terjadi kesalahan.'));
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#121218] border border-amber-500/30 rounded-3xl shadow-2xl p-6 sm:p-8 my-auto overflow-hidden">
        
        {/* Glow Accent */}
        <div className="absolute -top-20 -right-20 w-80 h-80 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-full transition z-30 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs font-black uppercase tracking-wider mb-2">
            <Crown className="w-4 h-4" />
            <span>Paket Tunggal Chill VIP</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Langganan Chill VIP
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Akses penuh seluruh film & serial eksklusif di 1 perangkat aktif.
          </p>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="flex items-center gap-2.5 p-3.5 mb-5 rounded-2xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-bold shadow-lg justify-center animate-bounce">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Current VIP Status info */}
        {isVip && (
          <div className="mb-5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs text-center font-bold">
            👑 Anda saat ini memiliki Membership VIP Aktif.
          </div>
        )}

        {/* Single Plan Card */}
        <div className="relative rounded-2xl p-6 bg-gradient-to-b from-[#20202e] to-[#14141e] border-2 border-amber-500/70 shadow-2xl shadow-amber-500/15 mb-6">
          
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-400">1 Pengguna (1 HP)</span>
              <h3 className="text-lg font-black text-white">Chill VIP Member</h3>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-amber-400">Rp 10.000</span>
              <p className="text-[11px] text-zinc-400 font-medium">/ 30 Hari</p>
            </div>
          </div>

          {/* Features List */}
          <div className="pt-4 space-y-3">
            <div className="flex items-center gap-2.5 text-xs text-zinc-200">
              <Smartphone className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="font-semibold">Maksimal 1 Perangkat Login Aktif (Single Device)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Akses Penuh Semua Film & Serial TV (Agent Kim, dll.)</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Kualitas Video Full HD & 4K Sinematik</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Subtitle Indonesia & Audio Jernih</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-zinc-200">
              <CheckCircle2 className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span>Bebas Gangguan Iklan</span>
            </div>
          </div>

        </div>

        {/* Subscribe Action Button */}
        <div>
          <button
            onClick={handleSubscribe}
            disabled={isProcessing}
            className="w-full py-4 bg-gradient-to-r from-amber-500 via-red-600 to-amber-500 hover:opacity-95 text-black font-black text-base rounded-2xl shadow-xl shadow-amber-500/30 transition transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isProcessing ? (
              <span className="w-5 h-5 border-3 border-black/30 border-t-black rounded-full animate-spin" />
            ) : (
              <>
                <span>Aktifkan VIP (Rp 10.000 / Bulan)</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
          <div className="flex items-center justify-center gap-4 mt-3 text-[11px] text-zinc-500">
            <span className="flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Transaksi Terlindungi</span>
            <span>•</span>
            <span>Aktivasi Instan</span>
          </div>
        </div>

      </div>
    </div>
  );
};
