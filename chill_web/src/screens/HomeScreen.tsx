import React from 'react';
import { useFilms } from '../context/FilmContext';
import { HeroBillboard } from '../components/HeroBillboard';
import { FilmRow } from '../components/FilmRow';
import { ContinueWatchingRow } from '../components/ContinueWatchingRow';
import { PromoSection } from '../components/PromoSection';

export const HomeScreen: React.FC = () => {
  const { films, genres, myList, isLoading, openAuthModal } = useFilms();
  
  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 bg-[#0b0b0f] flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-zinc-400">Menghubungkan ke Chill Sinematik...</p>
      </div>
    );
  }

  const seriesFilms = films.filter(f => f.is_series);
  const movieFilms = films.filter(f => !f.is_series);
  const myListFilms = myList.map(m => m.film).filter(Boolean) as any[];

  return (
    <>
      <HeroBillboard />

      <div className="relative z-20 -mt-8 sm:-mt-16 space-y-6">
        <ContinueWatchingRow />
        <PromoSection onOpenAuth={() => openAuthModal()} />

        {myListFilms.length > 0 && (
          <FilmRow id="my-list" title="Daftar Tontonan Saya" films={myListFilms} />
        )}

        <FilmRow id="series" title="Serial TV & Drama Pilihan" films={seriesFilms} />
        <FilmRow id="movies" title="Film Bioskop Box Office" films={movieFilms} />

        {genres.slice(0, 4).map(g => {
          const genreFilms = films.filter(f => f.genres?.some(fg => fg.id === g.id));
          if (genreFilms.length === 0) return null;
          return <FilmRow key={g.id} title={`Koleksi ${g.name}`} films={genreFilms} />;
        })}
      </div>
    </>
  );
};
