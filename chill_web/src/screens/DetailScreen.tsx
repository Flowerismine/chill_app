import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Check, Star, MonitorPlay, Server, Lock } from 'lucide-react';
import { useFilms } from '../context/FilmContext';
import { useAuth } from '../context/AuthContext';
import { CinemaPlayer } from '../components/CinemaPlayer';
import type { Episode } from '../types';

export const DetailScreen: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toggleMyList, isInMyList, fetchFilmEpisodes, films, openAuthModal } = useFilms();
  
  const activeFilm = films.find(f => f.id === id);
  
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);
  const [activeServer, setActiveServer] = useState(1);
  const [isLoadingEpisodes, setIsLoadingEpisodes] = useState(false);

  useEffect(() => {
    if (activeFilm) {
      if (activeFilm.is_series) {
        setIsLoadingEpisodes(true);
        fetchFilmEpisodes(activeFilm.id).then((eps) => {
          setEpisodes(eps);
          setSelectedEpisode((prev) => {
            if (!prev) return eps.length > 0 ? eps[0] : null;
            const updated = eps.find(e => e.id === prev.id);
            return updated || (eps.length > 0 ? eps[0] : null);
          });
          setIsLoadingEpisodes(false);
        });
      } else {
        setEpisodes([]);
        setSelectedEpisode(null);
      }
    }
  }, [activeFilm?.id, fetchFilmEpisodes]);

  if (!activeFilm) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center text-zinc-500">
        Film tidak ditemukan.
      </div>
    );
  }

  const inList = isInMyList(activeFilm.id);
  
  // URL Video yang diputar: 
  const currentVideoUrl = activeFilm.is_series 
    ? (activeServer === 1 
        ? (selectedEpisode?.web_video_url || selectedEpisode?.video_url) 
        : (selectedEpisode?.video_url || selectedEpisode?.web_video_url))
    : (activeServer === 1 
        ? (activeFilm.web_video_url || activeFilm.video_url) 
        : (activeFilm.video_url || activeFilm.web_video_url));

  return (
    <div className="min-h-screen bg-[#0b0b0f] text-zinc-300 pb-20">
      <div className="max-w-6xl mx-auto pt-24 px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* --- 1. TOP BLOCK: PLAYER --- */}
        <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-zinc-800 relative">
          {!user ? (
            <div className="aspect-video relative group cursor-pointer" onClick={() => openAuthModal('Login untuk menonton video ini')}>
              <img src={activeFilm.backdrop_url || activeFilm.poster_url} className="w-full h-full object-cover opacity-30" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="bg-red-600 p-4 rounded-full mb-4 shadow-[0_0_20px_rgba(220,38,38,0.5)] group-hover:scale-110 transition-transform">
                  <Lock className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white mb-2">Konten Terkunci</h2>
                <p className="text-zinc-400">Silakan login atau daftar untuk mulai menonton tayangan ini secara gratis!</p>
              </div>
            </div>
          ) : currentVideoUrl ? (
            <CinemaPlayer 
              key={currentVideoUrl}
              videoUrl={currentVideoUrl} 
              poster={activeFilm.backdrop_url || activeFilm.poster_url}
              filmId={activeFilm.id}
              episodeId={selectedEpisode?.id}
              autoPlay={true}
              subtitleUrl={activeFilm.title.toLowerCase().includes('agent kim') ? '/subs/agent_kim_ep1_id.vtt' : undefined}
            />
          ) : (
            <div className="aspect-video flex items-center justify-center bg-zinc-900 text-zinc-500">
              {isLoadingEpisodes ? 'Memuat episode...' : 'Video tidak tersedia'}
            </div>
          )}
        </div>

        {/* --- 2. MIDDLE BLOCK: SERVERS & EPISODES --- */}
        <div className="space-y-6">
          {/* Server Selection */}
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-semibold text-zinc-400 flex items-center gap-2">
              <Server className="w-4 h-4" /> PILIH SERVER:
            </span>
            <button 
              onClick={() => setActiveServer(1)}
              className={`px-4 py-2 rounded-md text-sm font-bold transition cursor-pointer ${activeServer === 1 ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
            >
              Server VIP (HD)
            </button>
            <button 
              onClick={() => setActiveServer(2)}
              className={`px-4 py-2 rounded-md text-sm font-bold transition cursor-pointer ${activeServer === 2 ? 'bg-red-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'}`}
            >
              Server 2 (Backup)
            </button>
          </div>

          {/* Episode Grid (Idlix Style) */}
          {activeFilm.is_series && episodes.length > 0 && (
            <div className="bg-zinc-900/50 rounded-xl p-6 border border-zinc-800/50">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <MonitorPlay className="w-5 h-5 text-red-500" /> Daftar Episode
              </h3>
              <div className="flex flex-wrap gap-2">
                {episodes.map((ep, index) => {
                  const isSelected = selectedEpisode?.id === ep.id;
                  return (
                    <button
                      key={ep.id}
                      onClick={() => setSelectedEpisode(ep)}
                      className={`w-12 h-12 flex items-center justify-center rounded-lg font-bold text-sm transition-all duration-200 cursor-pointer ${
                        isSelected 
                          ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)] scale-110 z-10' 
                          : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
                      }`}
                    >
                      {ep.episode_number || index + 1}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* --- 3. BOTTOM BLOCK: METADATA --- */}
        <div className="flex flex-col md:flex-row gap-8 pt-6 border-t border-zinc-800">
          {/* Poster Kiri */}
          <div className="w-full md:w-64 flex-shrink-0">
            <img 
              src={activeFilm.poster_url} 
              alt={activeFilm.title} 
              className="w-full h-auto rounded-xl shadow-lg border border-zinc-800"
            />
            
            <button
              onClick={() => toggleMyList(activeFilm.id)}
              className="w-full mt-4 flex items-center justify-center gap-2 py-3 rounded-lg font-bold text-white transition-all bg-zinc-800 hover:bg-zinc-700 cursor-pointer"
            >
              {inList ? <Check className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
              {inList ? 'Tersimpan di Daftar' : 'Tambahkan ke Daftar'}
            </button>
          </div>

          {/* Detail Kanan */}
          <div className="flex-1 space-y-4">
            <h1 className="text-3xl md:text-4xl font-black text-white">
              {activeFilm.title}
            </h1>
            
            <div className="flex items-center gap-4 text-sm font-medium text-zinc-400">
              <span className="flex items-center gap-1 text-amber-500">
                <Star className="w-4 h-4 fill-current" /> 8.5
              </span>
              <span>{activeFilm.release_year}</span>
              <span className="px-2 py-0.5 border border-zinc-600 rounded text-xs">
                {activeFilm.is_premium_only ? 'VIP' : 'FREE'}
              </span>
              <span>
                {activeFilm.is_series 
                  ? `${episodes.length} Episode`
                  : `${Math.round(activeFilm.duration_seconds / 60)} Menit`
                }
              </span>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {activeFilm.genres?.map(g => (
                <span key={g.id} className="px-3 py-1 bg-red-600/10 text-red-500 rounded-full text-xs font-bold tracking-wide uppercase border border-red-600/20">
                  {g.name}
                </span>
              ))}
            </div>

            <div className="pt-4 space-y-2">
              <h3 className="text-white font-bold">Sinopsis</h3>
              <p className="text-zinc-400 leading-relaxed text-sm md:text-base text-justify">
                {activeFilm.description || 'Tidak ada deskripsi yang tersedia untuk tayangan ini.'}
              </p>
            </div>
            
            {/* Additional Metadata */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm border-t border-zinc-800/50 mt-6 pt-6">
              <div>
                <span className="text-zinc-500 block mb-1">Kategori:</span>
                <span className="text-white font-medium">Series Indonesia Eksklusif</span>
              </div>
              <div>
                <span className="text-zinc-500 block mb-1">Status:</span>
                <span className="text-white font-medium">Tayang Lengkap</span>
              </div>
              <div>
                <span className="text-zinc-500 block mb-1">Kualitas:</span>
                <span className="text-white font-medium bg-amber-500/20 text-amber-500 px-2 py-0.5 rounded text-xs border border-amber-500/30">HD 1080p</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
