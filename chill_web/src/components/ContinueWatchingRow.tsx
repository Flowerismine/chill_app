import React from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { useFilms } from '../context/FilmContext';

const DEFAULT_BACKDROP = 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=1600&auto=format&fit=crop';

export const ContinueWatchingRow: React.FC = () => {
  const { watchHistory, openPlayer } = useFilms();

  if (!watchHistory || watchHistory.length === 0) return null;

  return (
    <div className="relative mb-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-red-500" />
          <span>Lanjutkan Menonton</span>
        </h3>
        <span className="text-xs text-zinc-400 font-medium">{watchHistory.length} Tersimpan</span>
      </div>

      <div className="flex items-center gap-4 sm:gap-5 overflow-x-auto no-scrollbar py-2">
        {watchHistory.map(item => {
          const film = item.film;
          if (!film) return null;

          const imageSrc = film.backdrop_url || film.poster_url || DEFAULT_BACKDROP;

          return (
            <div
              key={item.id}
              onClick={() => openPlayer(film, item.episode, item.last_position_seconds)}
              className="group relative flex-shrink-0 w-60 sm:w-72 rounded-xl overflow-hidden bg-[#181822] border border-white/10 hover:border-red-500/50 transition cursor-pointer shadow-lg"
            >
              {/* Thumbnail */}
              <div className="relative aspect-video w-full overflow-hidden bg-zinc-900">
                <img
                  src={imageSrc}
                  alt={film.title}
                  onError={(e) => {
                    e.currentTarget.src = DEFAULT_BACKDROP;
                  }}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/20 transition">
                  <div className="p-3 rounded-full bg-red-600 text-white shadow-xl transform group-hover:scale-110 transition">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-zinc-800">
                  <div
                    className="h-full bg-red-600 transition-all duration-300"
                    style={{ width: `${Math.max(5, item.progress_percentage)}%` }}
                  />
                </div>
              </div>

              {/* Title & Info */}
              <div className="p-3">
                <p className="text-xs sm:text-sm font-bold text-white truncate">{film.title}</p>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mt-1">
                  <span>{item.episode ? `Ep. ${item.episode.episode_number}` : 'Film Box Office'}</span>
                  <span className="text-red-400 font-semibold">{item.progress_percentage}% selesai</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
