import React from 'react';
import { Play, Info, Plus, Check, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFilms } from '../context/FilmContext';

export const HeroBillboard: React.FC = () => {
  const navigate = useNavigate();
  const { heroFilm, toggleMyList, isInMyList } = useFilms();

  if (!heroFilm) return null;

  const inList = isInMyList(heroFilm.id);

  const handleHeroClick = () => {
    navigate(heroFilm.is_series ? `/series/${heroFilm.id}` : `/movie/${heroFilm.id}`);
  };

  return (
    <div className="relative w-full h-[75vh] sm:h-[85vh] lg:h-[90vh] overflow-hidden select-none">
      {/* Background Image / Video Backdrop */}
      <div className="absolute inset-0">
        <img
          src={heroFilm.backdrop_url || heroFilm.poster_url}
          alt={heroFilm.title}
          className="w-full h-full object-cover object-top filter brightness-[0.75] scale-105 transition-transform duration-1000"
        />
        {/* Cinematic Vignette and Fades */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0f] via-[#0b0b0f]/60 to-transparent w-full sm:w-2/3" />
        <div className="absolute inset-0 top-fade h-32" />
        <div className="absolute inset-0 bottom-fade" />
      </div>

      {/* Hero Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex flex-col justify-end pb-16 sm:pb-24 z-20">
        
        {/* Badges */}
        <div className="flex items-center gap-2.5 mb-3 flex-wrap">
          <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-600/90 text-white text-[11px] font-extrabold uppercase tracking-wider shadow-lg shadow-red-600/40">
            <Sparkles className="w-3 h-3" />
            Top 1 Unggulan Hari Ini
          </span>
          {heroFilm.is_series && (
            <span className="px-2.5 py-0.5 rounded-full bg-zinc-800/90 border border-zinc-700 text-zinc-300 text-[11px] font-semibold">
              Serial TV
            </span>
          )}
          <span className="px-2 py-0.5 rounded bg-zinc-900/80 border border-white/10 text-zinc-400 text-[11px] font-medium">
            {heroFilm.release_year}
          </span>
          <span className="px-2 py-0.5 rounded bg-zinc-900/80 border border-white/10 text-zinc-400 text-[11px] font-medium">
            HD / 4K Ultra
          </span>
        </div>

        {/* Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight drop-shadow-2xl max-w-3xl leading-[1.08] mb-4">
          {heroFilm.title}
        </h1>

        {/* Synopsis */}
        <p className="text-sm sm:text-base text-zinc-300 max-w-2xl line-clamp-3 leading-relaxed drop-shadow mb-8">
          {heroFilm.description}
        </p>

        {/* Genre Tags */}
        {heroFilm.genres && heroFilm.genres.length > 0 && (
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            {heroFilm.genres.map(g => (
              <span key={g.id} className="text-xs text-zinc-400 font-medium">
                • {g.name}
              </span>
            ))}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
          
          {/* Play Button */}
          <button
            onClick={handleHeroClick}
            className="flex items-center gap-2.5 px-6 sm:px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold rounded-xl shadow-xl shadow-red-600/40 transition transform hover:scale-105 active:scale-95 text-sm sm:text-base cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Putar Sekarang</span>
          </button>

          {/* More Info */}
          <button
            onClick={handleHeroClick}
            className="flex items-center gap-2 px-5 sm:px-7 py-3 bg-zinc-800/80 hover:bg-zinc-700/90 text-white font-bold rounded-xl border border-white/15 backdrop-blur-md transition transform hover:scale-105 text-sm sm:text-base shadow-lg cursor-pointer"
          >
            <Info className="w-5 h-5 text-zinc-300" />
            <span>Selengkapnya</span>
          </button>

          {/* Add to My List */}
          <button
            onClick={() => toggleMyList(heroFilm.id)}
            className={`p-3 rounded-xl border backdrop-blur-md transition transform hover:scale-105 cursor-pointer ${
              inList
                ? 'bg-red-600/20 border-red-500/50 text-red-400'
                : 'bg-zinc-900/70 border-white/15 text-white hover:bg-white/10'
            }`}
            title={inList ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
          >
            {inList ? <Check className="w-5 h-5 text-red-400" /> : <Plus className="w-5 h-5" />}
          </button>

        </div>

      </div>
    </div>
  );
};
