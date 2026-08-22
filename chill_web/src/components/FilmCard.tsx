import React from 'react';
import { Play, Plus, Check, Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFilms } from '../context/FilmContext';
import type { Film } from '../types';

const FALLBACK_POSTER = 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80';

interface FilmCardProps {
  film: Film;
}

export const FilmCard: React.FC<FilmCardProps> = ({ film }) => {
  const navigate = useNavigate();
  const { toggleMyList, isInMyList } = useFilms();
  const inList = isInMyList(film.id);

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    e.currentTarget.src = FALLBACK_POSTER;
  };

  const handleCardClick = () => {
    navigate(film.is_series ? `/series/${film.id}` : `/movie/${film.id}`);
  };

  return (
    <div className="group relative flex-none w-40 sm:w-52 md:w-60 cursor-pointer transition-all duration-300 transform hover:scale-105 hover:z-30">
      
      {/* Poster Image */}
      <div
        onClick={handleCardClick}
        className="relative aspect-[2/3] w-full rounded-xl overflow-hidden bg-[#181822] shadow-lg border border-white/5"
      >
        <img
          src={film.poster_url || FALLBACK_POSTER}
          alt={film.title}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />

        {/* Series / VIP Badge */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {film.is_series && (
            <span className="px-2 py-0.5 rounded bg-red-600/90 text-white font-black text-[10px] tracking-wider uppercase shadow">
              SERIES
            </span>
          )}
        </div>

        {/* Dark Vignette Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
          
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              className="w-9 h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition transform hover:scale-110 cursor-pointer"
              title="Putar Sekarang"
            >
              <Play className="w-4 h-4 ml-0.5 fill-white" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleMyList(film.id);
              }}
              className={`w-8 h-8 rounded-full border flex items-center justify-center transition cursor-pointer ${
                inList
                  ? 'border-red-500 bg-red-500/20 text-red-400'
                  : 'border-white/40 bg-black/40 text-white hover:border-white'
              }`}
              title={inList ? 'Hapus dari Daftar Saya' : 'Tambah ke Daftar Saya'}
            >
              {inList ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleCardClick();
              }}
              className="w-8 h-8 rounded-full border border-white/40 bg-black/40 text-white hover:border-white flex items-center justify-center transition ml-auto cursor-pointer"
              title="Detail Sinopsis & Episode"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs font-bold text-white truncate drop-shadow">{film.title}</p>
          <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
            <span>{film.release_year}</span>
            <span>•</span>
            <span className="text-red-400 font-semibold">{film.genres?.[0]?.name || 'Sinema'}</span>
          </div>
        </div>
      </div>

      <p className="text-xs font-semibold text-zinc-300 mt-2 truncate group-hover:text-white transition">
        {film.title}
      </p>
    </div>
  );
};
