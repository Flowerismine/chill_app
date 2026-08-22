import React, { useState, useEffect } from 'react';
import { Search, LogOut, Crown, X, Film, Tv, Bookmark, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useFilms } from '../context/FilmContext';

interface NavbarProps {
  onOpenAuth: () => void;
  onOpenSubscribe: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAuth, onOpenSubscribe }) => {
  const { user, profile, isVip, signOut } = useAuth();
  const { searchQuery, setSearchQuery, selectedGenre, setSelectedGenre, genres } = useFilms();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isGenreDropdownOpen, setIsGenreDropdownOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-[#0b0b0f]/95 backdrop-blur-md shadow-2xl border-b border-white/5 py-3'
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Left: Logo & Nav Links */}
        <div className="flex items-center gap-8">
          <a href="/" className="flex items-center gap-2 group">
            <div className="flex items-center gap-2.5 cursor-pointer group">
              <img
                src="/logo.png"
                alt="Chill Logo"
                className="w-8 h-8 rounded-lg object-cover shadow-lg border border-red-500/30 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="font-black text-2xl tracking-widest text-red-600 font-['Montserrat',sans-serif] uppercase drop-shadow-[0_2px_12px_rgba(229,9,20,0.6)]">
                CHILL
              </span>
            </div>
          </a>

          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
            <button
              onClick={() => { setSelectedGenre(null); setSearchQuery(''); }}
              className={`transition hover:text-white cursor-pointer ${!selectedGenre && !searchQuery ? 'text-white font-bold border-b-2 border-red-600 pb-1' : ''}`}
            >
              Beranda
            </button>

            {/* Genre Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsGenreDropdownOpen(!isGenreDropdownOpen)}
                className={`flex items-center gap-1.5 transition hover:text-white cursor-pointer ${selectedGenre ? 'text-red-500 font-semibold' : ''}`}
              >
                <span>{selectedGenre ? `Genre: ${genres.find(g => g.id === selectedGenre)?.name || 'Kategori'}` : 'Kategori Genre'}</span>
                <span className="text-xs">▼</span>
              </button>

              {isGenreDropdownOpen && (
                <div className="absolute top-full mt-2 w-48 py-2 bg-[#14141b]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-50">
                  <button
                    onClick={() => { setSelectedGenre(null); setIsGenreDropdownOpen(false); }}
                    className="w-full text-left px-4 py-2 text-xs hover:bg-red-600/20 hover:text-red-400 transition cursor-pointer"
                  >
                    Semua Genre
                  </button>
                  {genres.map(g => (
                    <button
                      key={g.id}
                      onClick={() => { setSelectedGenre(g.id); setIsGenreDropdownOpen(false); }}
                      className={`w-full text-left px-4 py-2 text-xs transition cursor-pointer ${
                        selectedGenre === g.id
                          ? 'bg-red-600 text-white font-bold'
                          : 'text-zinc-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {g.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a href="#series" className="transition hover:text-white flex items-center gap-1">
              <Tv className="w-4 h-4 text-zinc-400" />
              <span>Serial TV</span>
            </a>
            
            <a href="#movies" className="transition hover:text-white flex items-center gap-1">
              <Film className="w-4 h-4 text-zinc-400" />
              <span>Film Bioskop</span>
            </a>

            <a href="#my-list" className="transition hover:text-white flex items-center gap-1">
              <Bookmark className="w-4 h-4 text-zinc-400" />
              <span>Daftar Saya</span>
            </a>
          </div>
        </div>

        {/* Right: Search, VIP Badge, Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          
          {/* Search Box */}
          <div className="relative flex items-center">
            {isSearchOpen ? (
              <div className="flex items-center bg-[#181822] border border-white/20 rounded-full px-3 py-1.5 shadow-inner transition-all duration-300">
                <Search className="w-4 h-4 text-zinc-400 mr-2" />
                <input
                  type="text"
                  placeholder="Cari judul film, serial..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                  className="bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none w-40 sm:w-60"
                />
                <button
                  onClick={() => { setSearchQuery(''); setIsSearchOpen(false); }}
                  className="text-zinc-400 hover:text-white ml-1 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-zinc-300 hover:text-white hover:bg-white/10 rounded-full transition cursor-pointer"
                title="Cari Film"
              >
                <Search className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* VIP Upgrade Button */}
          <button
            onClick={onOpenSubscribe}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold border transition transform hover:scale-105 cursor-pointer shadow-lg ${
              isVip
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-amber-500/10'
                : 'bg-gradient-to-r from-amber-500 to-red-600 text-black border-transparent shadow-amber-500/20'
            }`}
          >
            <Crown className={`w-3.5 h-3.5 ${isVip ? 'text-amber-400' : 'text-black'}`} />
            <span>{isVip ? 'VIP AKTIF' : 'LANGGANAN VIP'}</span>
          </button>

          {/* User Profile / Login */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-full border border-white/20 hover:border-red-500 transition cursor-pointer"
              >
                <img
                  src={profile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                  alt="User Avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>

              {isProfileMenuOpen && (
                <div className="absolute right-0 top-full mt-3 w-64 bg-[#14141b]/98 backdrop-blur-xl border border-white/15 rounded-2xl shadow-2xl p-4 z-50">
                  <div className="flex items-center gap-3 pb-3 border-b border-white/10">
                    <img
                      src={profile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                      alt="User Avatar"
                      className="w-11 h-11 rounded-full object-cover border border-white/20"
                    />
                    <div className="overflow-hidden">
                      <p className="text-sm font-bold text-white truncate">{profile?.full_name || 'Penggemar Film'}</p>
                      <p className="text-xs text-zinc-400 truncate">{profile?.email || user.email}</p>
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    <div className="flex items-center justify-between px-2 py-2 text-xs text-zinc-300">
                      <span>Status Akun:</span>
                      <span className={`font-bold ${isVip ? 'text-amber-400' : 'text-zinc-400'}`}>
                        {isVip ? '👑 VIP Member' : 'Standard'}
                      </span>
                    </div>

                    <button
                      onClick={() => { onOpenSubscribe(); setIsProfileMenuOpen(false); }}
                      className="w-full text-left px-2 py-2 text-xs text-amber-400 hover:bg-white/5 rounded-lg font-semibold flex items-center gap-2 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isVip ? 'Kelola Paket VIP' : 'Upgrade ke VIP'}</span>
                    </button>
                  </div>

                  <button
                    onClick={() => { signOut(); setIsProfileMenuOpen(false); }}
                    className="w-full flex items-center justify-center gap-2 mt-2 px-3 py-2 bg-red-600/10 hover:bg-red-600 text-red-400 hover:text-white rounded-xl text-xs font-semibold transition duration-200 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Keluar (Sign Out)</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded-lg shadow-lg shadow-red-600/30 transition transform hover:scale-105 cursor-pointer"
            >
              Masuk / Daftar
            </button>
          )}

        </div>
      </div>
    </nav>
  );
};
