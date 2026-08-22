import React from 'react';
import { Play, Plus, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFilms } from '../context/FilmContext';
import type { Film } from '../types';

interface FilmRowProps {
  title: string;
  films: Film[];
  id?: string;
}

export const FilmRow: React.FC<FilmRowProps> = ({ title, films, id }) => {
  const {} = useFilms();

  if (films.length === 0) return null;

  return (
    <div id={id} className="relative py-4">
      {title && <h2 className="text-lg md:text-xl font-bold text-white mb-4 px-4 md:px-12">{title}</h2>}
      
      <div className="flex overflow-x-auto gap-4 px-4 md:px-12 pb-4 scrollbar-hide snap-x">
        {films.map((film) => (
          <Link
            to={`/${film.is_series ? 'series' : 'movie'}/${film.id}`}
            key={film.id}
            className="flex-none w-[160px] md:w-[240px] relative group cursor-pointer transition-transform duration-300 hover:scale-105 hover:z-10 snap-start"
          >
            <div className="aspect-[2/3] md:aspect-video rounded-md overflow-hidden bg-zinc-800">
              <img
                src={film.poster_url}
                alt={film.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>

            {/* Hover Info */}
            <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 rounded-md">
              <h3 className="text-sm font-bold text-white mb-2 line-clamp-1">{film.title}</h3>
              <div className="flex gap-2">
                <button 
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-zinc-200 transition"
                >
                  <Play className="w-4 h-4 text-black fill-current ml-0.5" />
                </button>
                <button className="w-8 h-8 border-2 border-zinc-400 rounded-full flex items-center justify-center hover:border-white transition">
                  <Plus className="w-4 h-4 text-white" />
                </button>
                <button className="w-8 h-8 border-2 border-zinc-400 rounded-full flex items-center justify-center hover:border-white transition ml-auto">
                  <Info className="w-4 h-4 text-white" />
                </button>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
