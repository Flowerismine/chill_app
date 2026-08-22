import React, { useEffect, useState } from 'react';
import { X, Play, Plus, Check, Tv } from 'lucide-react';
import { useFilms } from '../context/FilmContext';
import type { Episode } from '../types';

export const DetailModal: React.FC = () => {
  const { activeFilmModal, closeFilmModal, openPlayer, toggleMyList, isInMyList, fetchFilmEpisodes, films } = useFilms();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState(false);

  useEffect(() => {
    if (activeFilmModal?.is_series) {
      setIsLoadingEpisodes(true);
      fetchFilmEpisodes(activeFilmModal.id).then((eps) => {
        setEpisodes(eps);
        setIsLoadingEpisodes(false);
      });
    } else {
      setEpisodes([]);
    }
  }, [activeFilmModal, fetchFilmEpisodes]);

  if (!activeFilmModal) return null;

  const inList = isInMyList(activeFilmModal.id);

  // Group episodes by season
  const seasons = Array.from(new Set(episodes.map(e => e.season_number || 1))).sort((a, b) => a - b);
  const currentSeasonEpisodes = episodes.filter(e => (e.season_number || 1) === selectedSeason);

  // Similar films by genre
  const similarFilms = films.filter(f => 
    f.id !== activeFilmModal.id &&
    f.genres?.some(g => activeFilmModal.genres?.some(ag => ag.id === g.id))
  ).slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#121218] border border-white/10 rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* Close Button */}
        <button
          onClick={closeFilmModal}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-black/70 hover:bg-red-600 text-white transition shadow-lg"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Banner Header */}
        <div className="relative aspect-video sm:aspect-[21/9] w-full overflow-hidden">
          <img
            src={activeFilmModal.backdrop_url || activeFilmModal.poster_url}
            alt={activeFilmModal.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121218] via-[#121218]/40 to-transparent" />

          {/* Banner Content */}
          <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between gap-4">
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-4xl font-black text-white drop-shadow-lg mb-2">
                {activeFilmModal.title}
              </h2>
              <div className="flex items-center gap-2.5 text-xs text-zinc-300 flex-wrap">
                <span className="px-2 py-0.5 rounded bg-red-600 text-white font-bold">
                  {activeFilmModal.is_series ? 'SERIAL TV' : 'FILM'}
                </span>
                <span>{activeFilmModal.release_year}</span>
                <span>•</span>
                <span>{Math.floor(activeFilmModal.duration_seconds / 60)} Menit</span>
                <span>•</span>
                <span className="text-zinc-400">
                  {activeFilmModal.genres?.map(g => g.name).join(', ')}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  closeFilmModal();
                  openPlayer(activeFilmModal, currentSeasonEpisodes[0]);
                }}
                className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/30 transition transform hover:scale-105 text-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Putar</span>
              </button>

              <button
                onClick={() => toggleMyList(activeFilmModal.id)}
                className={`p-3 rounded-xl border backdrop-blur-md transition ${
                  inList ? 'bg-red-600/20 border-red-500 text-red-400' : 'bg-black/60 border-white/20 text-white'
                }`}
              >
                {inList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-6 sm:p-8 space-y-8">
          
          {/* Synopsis */}
          <div>
            <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-2">Sinopsis</h3>
            <p className="text-sm sm:text-base text-zinc-200 leading-relaxed">
              {activeFilmModal.description}
            </p>
          </div>

          {/* Series Episodes Tab */}
          {activeFilmModal.is_series && (
            <div className="border-t border-white/10 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Tv className="w-5 h-5 text-red-500" />
                  Daftar Episode
                </h3>

                {seasons.length > 1 && (
                  <select
                    value={selectedSeason}
                    onChange={(e) => setSelectedSeason(Number(e.target.value))}
                    className="bg-[#1c1c26] border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
                  >
                    {seasons.map(s => (
                      <option key={s} value={s}>Season {s}</option>
                    ))}
                  </select>
                )}
              </div>

              {isLoadingEpisodes ? (
                <div className="py-12 text-center text-zinc-500 text-sm animate-pulse">
                  Memuat daftar episode...
                </div>
              ) : currentSeasonEpisodes.length === 0 ? (
                <div className="py-6 text-center text-zinc-500 text-xs">
                  Belum ada episode terdaftar untuk serial ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {currentSeasonEpisodes.map(ep => (
                    <div
                      key={ep.id}
                      onClick={() => {
                        closeFilmModal();
                        openPlayer(activeFilmModal, ep);
                      }}
                      className="group flex items-center gap-4 p-3 rounded-xl bg-[#181822] hover:bg-white/10 border border-white/5 hover:border-red-500/30 transition cursor-pointer"
                    >
                      <span className="text-base font-bold text-zinc-500 group-hover:text-red-500 w-6 text-center">
                        {ep.episode_number}
                      </span>

                      <div className="relative w-28 aspect-video rounded-lg overflow-hidden bg-black flex-shrink-0">
                        <img
                          src={ep.thumbnail_url || activeFilmModal.backdrop_url || activeFilmModal.poster_url}
                          alt={ep.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center group-hover:bg-black/10">
                          <Play className="w-4 h-4 text-white fill-current" />
                        </div>
                      </div>

                      <div className="overflow-hidden flex-grow">
                        <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-red-400 truncate">
                          {ep.title}
                        </h4>
                        <p className="text-[11px] text-zinc-400 mt-0.5">
                          {Math.floor(ep.duration_seconds / 60)} Menit
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Similar Films */}
          {similarFilms.length > 0 && (
            <div className="border-t border-white/10 pt-6">
              <h3 className="text-base font-bold text-white mb-4">Film & Serial Serupa</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {similarFilms.map(sim => (
                  <div
                    key={sim.id}
                    onClick={() => {
                      closeFilmModal();
                      setTimeout(() => useFilms().openFilmModal(sim), 100);
                    }}
                    className="p-2 rounded-xl bg-[#181822] hover:bg-white/10 transition cursor-pointer border border-white/5"
                  >
                    <img
                      src={sim.poster_url}
                      alt={sim.title}
                      className="w-full aspect-[2/3] object-cover rounded-lg mb-2"
                    />
                    <p className="text-xs font-bold text-white truncate">{sim.title}</p>
                    <p className="text-[10px] text-zinc-400">{sim.release_year}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
