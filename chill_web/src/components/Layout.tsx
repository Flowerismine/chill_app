import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { AuthModal } from '../components/AuthModal';
import { SubscriptionModal } from '../components/SubscriptionModal';
import { useFilms } from '../context/FilmContext';

export const Layout: React.FC = () => {
  const { isAuthModalOpen, authNoticeMsg, openAuthModal, closeAuthModal } = useFilms();
  const [isSubscribeOpen, setIsSubscribeOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-white flex flex-col justify-between">
      <div>
        <Navbar
          onOpenAuth={() => openAuthModal()}
          onOpenSubscribe={() => setIsSubscribeOpen(true)}
        />
        
        {/* Konten Route akan dirender di sini */}
        <Outlet />
      </div>

      <AuthModal isOpen={isAuthModalOpen} noticeMsg={authNoticeMsg} onClose={closeAuthModal} />
      <SubscriptionModal isOpen={isSubscribeOpen} onClose={() => setIsSubscribeOpen(false)} />

      <footer className="mt-20 border-t border-white/10 py-12 bg-[#07070a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-zinc-500 space-y-4">
          <img src="/logo.png" alt="Chill" className="h-8 w-auto mx-auto opacity-80 object-contain" />
          <div className="flex items-center justify-center gap-6 text-zinc-400 font-medium">
            <a href="/#series" className="hover:text-white transition">Serial TV</a>
            <a href="/#movies" className="hover:text-white transition">Film Bioskop</a>
            <button onClick={() => setIsSubscribeOpen(true)} className="hover:text-amber-400 transition cursor-pointer">Langganan VIP</button>
            <button onClick={() => openAuthModal()} className="hover:text-white transition cursor-pointer">Masuk Akun</button>
          </div>
          <p>© 2026 Chill Streaming Platform. Hak cipta dilindungi. Pengalaman Sinematik Layar Penuh.</p>
        </div>
      </footer>
    </div>
  );
};
