import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Film, Genre, Episode, WatchHistoryItem, MyListItem } from '../types';

export const SHOWCASE_GENRES: Genre[] = [
  { id: '11111111-1111-1111-1111-111111111101', name: 'Aksi' },
  { id: '11111111-1111-1111-1111-111111111102', name: 'Petualangan' },
  { id: '11111111-1111-1111-1111-111111111103', name: 'Sci-Fi' },
  { id: '11111111-1111-1111-1111-111111111104', name: 'Drama' },
  { id: '11111111-1111-1111-1111-111111111105', name: 'Komedi' },
  { id: '11111111-1111-1111-1111-111111111106', name: 'Animasi' },
  { id: '11111111-1111-1111-1111-111111111107', name: 'Horor' },
  { id: '11111111-1111-1111-1111-111111111108', name: 'Thriller' },
];

export const SHOWCASE_FILMS: Film[] = [
  {
    id: '22222222-2222-2222-2222-222222222207',
    title: 'Agent Kim: Reactivated',
    description: 'Setelah bertahun-tahun menghilang dari radar intelijen, Agen Kim kembali diaktifkan dalam misi penyamaran berbahaya untuk membongkar sindikat konspirasi rahasia berteknologi tinggi.',
    poster_url: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop',
    backdrop_url: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://pixeldrain.com/api/file/tATSAxrc',
    web_video_url: 'https://pixeldrain.com/api/file/LchdK5Z2',
    release_year: 2026,
    duration_seconds: 3600,
    is_series: true,
    genres: [{ id: '11111111-1111-1111-1111-111111111101', name: 'Aksi' }, { id: '11111111-1111-1111-1111-111111111102', name: 'Petualangan' }],
  },
  {
    id: 'dcbf5367-81d7-4e3f-947c-adbe004fcebf',
    title: 'Check Out Sekarang, Pay Later (Caper)',
    description: 'Drama komedi romantis tentang lika-liku gaya hidup modern, promo belanja online, dan petualangan cinta tak terduga di ibu kota.',
    poster_url: 'https://lh3.googleusercontent.com/d/1FAEQDLt0dOJEZk8KE_IhvgH6AFoasNT1',
    backdrop_url: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://chill-stream.kuliahizin.workers.dev/Check_Out_Sekarang_Pay_Later_2026.mp4',
    web_video_url: 'https://chill-stream.kuliahizin.workers.dev/Check_Out_Sekarang_Pay_Later_2026.mp4',
    release_year: 2026,
    duration_seconds: 5400,
    is_series: false,
    genres: [{ id: '11111111-1111-1111-1111-111111111105', name: 'Komedi' }, { id: '11111111-1111-1111-1111-111111111106', name: 'Romantis' }],
  },
  {
    id: '22222222-2222-2222-2222-222222222201',
    title: 'Big Buck Bunny',
    description: 'Kisah animasi legendaris tentang seekor kelinci raksasa berhati lembut yang membalas keisilan tiga hewan pengganggu hutan dengan cara cerdas dan lucu.',
    poster_url: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?q=80&w=800&auto=format&fit=crop',
    backdrop_url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    web_video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    release_year: 2022,
    duration_seconds: 596,
    is_series: false,
    genres: [{ id: '11111111-1111-1111-1111-111111111105', name: 'Komedi' }, { id: '11111111-1111-1111-1111-111111111102', name: 'Petualangan' }],
  },
  {
    id: '22222222-2222-2222-2222-222222222208',
    title: 'The Apartment Job',
    description: 'Sekelompok spesialis pencurian profesional merencanakan aksi terbesar mereka di sebuah apartemen penthouse mewah berpengamanan tinggi.',
    poster_url: 'https://image.tmdb.org/t/p/w780/k9kr6D791PFWasa9GLL8UTZokkw.jpg',
    backdrop_url: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://pixeldrain.com/api/file/fTkqCG2s',
    web_video_url: 'https://pixeldrain.com/api/file/fTkqCG2s',
    release_year: 2024,
    duration_seconds: 3600,
    is_series: true,
    genres: [{ id: '11111111-1111-1111-1111-111111111101', name: 'Aksi' }, { id: '11111111-1111-1111-1111-111111111104', name: 'Drama' }],
  },
  {
    id: '22222222-2222-2222-2222-222222222203',
    title: 'Tears of Steel',
    description: 'Di masa depan pasca-kehancuran di mana robot menguasai dunia, sekelompok ilmuwan dan pejuang mencoba mengubah masa lalu di menara Oude Kerk.',
    poster_url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?q=80&w=800&auto=format&fit=crop',
    backdrop_url: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    web_video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    release_year: 2024,
    duration_seconds: 734,
    is_series: false,
    genres: [{ id: '11111111-1111-1111-1111-111111111103', name: 'Sci-Fi' }, { id: '11111111-1111-1111-1111-111111111101', name: 'Aksi' }],
  },
  {
    id: '22222222-2222-2222-2222-222222222205',
    title: 'Cyber Odyssey: Season 1',
    description: 'Serial epik fiksi ilmiah tentang perjalanan melintasi galaksi untuk mencari planet baru yang dapat dihuni oleh umat manusia.',
    poster_url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=800&auto=format&fit=crop',
    backdrop_url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1600&auto=format&fit=crop',
    video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    web_video_url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    release_year: 2025,
    duration_seconds: 2400,
    is_series: true,
    genres: [{ id: '11111111-1111-1111-1111-111111111103', name: 'Sci-Fi' }, { id: '11111111-1111-1111-1111-111111111101', name: 'Aksi' }],
  },
];

export const SHOWCASE_EPISODES: Record<string, Episode[]> = {
  '22222222-2222-2222-2222-222222222207': [
    { id: 'ep1', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 1: Reaktivasi Protokol', episode_number: 1, season_number: 1, video_url: 'https://pixeldrain.com/api/file/tATSAxrc', web_video_url: 'https://pixeldrain.com/api/file/LchdK5Z2', duration_seconds: 3600 },
    { id: 'ep2', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 2: Jejak Cyber', episode_number: 2, season_number: 1, video_url: 'https://pixeldrain.com/api/file/yKUDySkk', web_video_url: 'https://pixeldrain.com/api/file/o4sQ7TBB', duration_seconds: 3600 },
    { id: 'ep3', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 3: Penyamaran Berbahaya', episode_number: 3, season_number: 1, video_url: 'https://pixeldrain.com/api/file/fg2Z4REv', web_video_url: 'https://pixeldrain.com/api/file/itp1PtjA', duration_seconds: 3600 },
    { id: 'ep4', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 4: Titik Temu Rahasia', episode_number: 4, season_number: 1, video_url: 'https://pixeldrain.com/api/file/1cbUxfaK', web_video_url: 'https://pixeldrain.com/api/file/uoA5Dx4j', duration_seconds: 3600 },
    { id: 'ep5', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 5: Jebakan Intelijen', episode_number: 5, season_number: 1, video_url: 'https://pixeldrain.com/api/file/GBcjMyLB', web_video_url: 'https://pixeldrain.com/api/file/iwtjGXxC', duration_seconds: 3600 },
    { id: 'ep6', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 6: Konflik Internal', episode_number: 6, season_number: 1, video_url: 'https://pixeldrain.com/api/file/xv838jJH', web_video_url: 'https://pixeldrain.com/api/file/Vhrq4fmr', duration_seconds: 3600 },
    { id: 'ep7', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 7: Kode Yang Hilang', episode_number: 7, season_number: 1, video_url: 'https://pixeldrain.com/api/file/bgy8EVgJ', web_video_url: 'https://pixeldrain.com/api/file/JQAoyPYw', duration_seconds: 3600 },
    { id: 'ep8', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 8: Pengepungan Markas', episode_number: 8, season_number: 1, video_url: 'https://pixeldrain.com/api/file/VpmkzacS', web_video_url: 'https://pixeldrain.com/api/file/RTTXwbCJ', duration_seconds: 3600 },
    { id: 'ep9', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 9: Konfrontasi Final', episode_number: 9, season_number: 1, video_url: 'https://pixeldrain.com/api/file/nCugi8rk', web_video_url: 'https://pixeldrain.com/api/file/6pzyCEPe', duration_seconds: 3600 },
    { id: 'ep10', film_id: '22222222-2222-2222-2222-222222222207', title: 'Episode 10: Kebenaran Terungkap', episode_number: 10, season_number: 1, video_url: 'https://pixeldrain.com/api/file/MXMj6oQq', web_video_url: 'https://pixeldrain.com/api/file/m4Da1b9R', duration_seconds: 3600 },
  ],
};

interface FilmContextType {
  films: Film[];
  genres: Genre[];
  heroFilm: Film | null;
  watchHistory: WatchHistoryItem[];
  myList: MyListItem[];
  isLoading: boolean;
  searchQuery: string;
  selectedGenre: string | null;
  activeFilmModal: Film | null;
  activePlayerFilm: { film: Film; episode?: Episode; startSeconds?: number } | null;
  isAuthModalOpen: boolean;
  authNoticeMsg: string;
  setSearchQuery: (q: string) => void;
  setSelectedGenre: (g: string | null) => void;
  openFilmModal: (film: Film) => void;
  closeFilmModal: () => void;
  openPlayer: (film: Film, episode?: Episode, startSeconds?: number) => void;
  closePlayer: () => void;
  openAuthModal: (notice?: string) => void;
  closeAuthModal: () => void;
  toggleMyList: (filmId: string) => Promise<boolean>;
  isInMyList: (filmId: string) => boolean;
  saveProgress: (filmId: string, episodeId: string | undefined, currentSeconds: number, totalSeconds: number) => Promise<void>;
  fetchFilmEpisodes: (filmId: string) => Promise<Episode[]>;
  refreshAllData: () => Promise<void>;
}

const FilmContext = createContext<FilmContextType | undefined>(undefined);

export const FilmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [films, setFilms] = useState<Film[]>(SHOWCASE_FILMS);
  const [genres, setGenres] = useState<Genre[]>(SHOWCASE_GENRES);
  const [heroFilm, setHeroFilm] = useState<Film | null>(SHOWCASE_FILMS[0]);
  const [watchHistory, setWatchHistory] = useState<WatchHistoryItem[]>([]);
  const [myList, setMyList] = useState<MyListItem[]>([]);
  const [isLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  
  // Modals & Player State
  const [activeFilmModal, setActiveFilmModal] = useState<Film | null>(null);
  const [activePlayerFilm, setActivePlayerFilm] = useState<{ film: Film; episode?: Episode; startSeconds?: number } | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authNoticeMsg, setAuthNoticeMsg] = useState('');

  const fetchInitialData = useCallback(async () => {
    try {
      // 1. Fetch Genres
      const { data: genresData } = await supabase.from('genres').select('*').order('name');
      if (genresData && genresData.length > 0) {
        setGenres(genresData);
      } else {
        setGenres(SHOWCASE_GENRES);
      }

      // 2. Fetch Films
      const { data: filmsData } = await supabase
        .from('films')
        .select('*')
        .order('release_year', { ascending: false });

      if (filmsData && filmsData.length > 0) {
        const formattedFilms: Film[] = filmsData.map((f: any) => ({
          id: f.id,
          title: f.title,
          description: f.description,
          poster_url: f.poster_url,
          backdrop_url: f.backdrop_url || f.poster_url,
          video_url: f.video_url,
          web_video_url: f.web_video_url,
          release_year: f.release_year,
          duration_seconds: f.duration_seconds || 3600,
          is_series: f.is_series,
          is_premium_only: f.is_premium_only,
          genres: SHOWCASE_GENRES.slice(0, 2),
        }));

        setFilms(formattedFilms);
        const hero = formattedFilms.find(f => f.title.toLowerCase().includes('agent kim')) || formattedFilms[0];
        setHeroFilm(hero || SHOWCASE_FILMS[0]);
      } else {
        setFilms(SHOWCASE_FILMS);
        setHeroFilm(SHOWCASE_FILMS[0]);
      }

      // 3. User History & My List
      if (user) {
        const { data: historyData } = await supabase
          .from('watch_history')
          .select('*, films(*)')
          .eq('user_id', user.id)
          .order('updated_at', { ascending: false });

        if (historyData && historyData.length > 0) {
          setWatchHistory(historyData.map((h: any) => ({
            id: h.id,
            user_id: h.user_id,
            film_id: h.film_id,
            episode_id: h.episode_id,
            progress_percentage: h.progress_percentage,
            last_position_seconds: h.last_position_seconds,
            updated_at: h.updated_at,
            film: h.films || SHOWCASE_FILMS.find(f => f.id === h.film_id),
          })));
        }

        const { data: myListData } = await supabase
          .from('my_list')
          .select('*, films(*)')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (myListData && myListData.length > 0) {
          setMyList(myListData.map((m: any) => ({
            id: m.id,
            user_id: m.user_id,
            film_id: m.film_id,
            created_at: m.created_at,
            film: m.films || SHOWCASE_FILMS.find(f => f.id === m.film_id),
          })));
        }
      }
    } catch (err) {
      console.warn('Supabase query fallback to showcase catalog:', err);
      setFilms(SHOWCASE_FILMS);
      setHeroFilm(SHOWCASE_FILMS[0]);
    }
  }, [user]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const openAuthModal = (notice?: string) => {
    setAuthNoticeMsg(notice || 'Silakan masuk atau daftar akun terlebih dahulu untuk mulai menonton!');
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setAuthNoticeMsg('');
  };

  const toggleMyList = async (filmId: string): Promise<boolean> => {
    if (!user) {
      openAuthModal('Daftar atau masuk akun untuk menyimpan film ke Daftar Saya!');
      return false;
    }

    const existing = myList.find(m => m.film_id === filmId);
    if (existing) {
      await supabase.from('my_list').delete().eq('user_id', user.id).eq('film_id', filmId);
      setMyList(prev => prev.filter(m => m.film_id !== filmId));
      return false;
    } else {
      const film = films.find(f => f.id === filmId);
      const newItem: MyListItem = {
        id: 'local-' + Date.now(),
        user_id: user.id,
        film_id: filmId,
        created_at: new Date().toISOString(),
        film,
      };
      await supabase.from('my_list').insert({ user_id: user.id, film_id: filmId });
      setMyList(prev => [newItem, ...prev]);
      return true;
    }
  };

  const isInMyList = (filmId: string) => {
    return myList.some(m => m.film_id === filmId);
  };

  const saveProgress = async (
    filmId: string,
    episodeId: string | undefined,
    currentSeconds: number,
    totalSeconds: number
  ) => {
    if (totalSeconds <= 0) return;
    const progress = Math.min(100, Math.round((currentSeconds / totalSeconds) * 100));

    if (user) {
      await supabase.from('watch_history').upsert({
        user_id: user.id,
        film_id: filmId,
        episode_id: episodeId || null,
        progress_percentage: progress,
        last_position_seconds: Math.floor(currentSeconds),
        updated_at: new Date().toISOString(),
      }, {
        onConflict: 'user_id,film_id',
      });
    }

    const film = films.find(f => f.id === filmId);
    setWatchHistory(prev => {
      const filtered = prev.filter(p => p.film_id !== filmId);
      return [
        {
          id: 'hist-' + Date.now(),
          user_id: user?.id || 'guest',
          film_id: filmId,
          episode_id: episodeId,
          progress_percentage: progress,
          last_position_seconds: Math.floor(currentSeconds),
          updated_at: new Date().toISOString(),
          film,
        },
        ...filtered,
      ];
    });
  };

  const fetchFilmEpisodes = async (filmId: string): Promise<Episode[]> => {
    try {
      const { data } = await supabase
        .from('episodes')
        .select('*')
        .eq('film_id', filmId)
        .order('season_number', { ascending: true })
        .order('episode_number', { ascending: true });

      if (data && data.length > 0) {
        return data.map((e: any) => ({
          id: e.id,
          film_id: e.film_id,
          title: e.title,
          episode_number: e.episode_number,
          season_number: e.season_number,
          video_url: e.video_url,
          web_video_url: e.web_video_url,
          duration_seconds: e.duration_seconds,
          thumbnail_url: e.thumbnail_url,
        }));
      }
    } catch (e) {
      console.warn('Using showcase episodes fallback:', e);
    }

    return SHOWCASE_EPISODES[filmId] || [
      { id: 'default-ep1', film_id: filmId, title: 'Episode 1: Awal Petualangan', episode_number: 1, season_number: 1, video_url: 'https://assets.mixkit.co/videos/preview/mixkit-set-of-plateaus-seen-from-the-sky-in-a-sunset-26070-large.mp4', duration_seconds: 3600 },
    ];
  };

  const openFilmModal = (film: Film) => setActiveFilmModal(film);
  const closeFilmModal = () => setActiveFilmModal(null);

  // KETIKA DIKLIK PUTAR: JIKA BELUM LOGIN, OTOMATIS BUKA MODAL LOGIN/DAFTAR!
  const openPlayer = async (film: Film, episode?: Episode, startSeconds?: number) => {
    if (!user) {
      openAuthModal(`Silakan masuk atau daftar akun untuk menonton "${film.title}"!`);
      return;
    }

    let targetEp = episode;
    if (!targetEp && film.is_series) {
      try {
        const eps = await fetchFilmEpisodes(film.id);
        if (eps && eps.length > 0) {
          targetEp = eps[0];
        }
      } catch (e) {
        console.warn('Fallback resolving episode 1:', e);
      }
    }

    setActivePlayerFilm({ film, episode: targetEp, startSeconds });
  };

  const closePlayer = () => setActivePlayerFilm(null);

  return (
    <FilmContext.Provider
      value={{
        films,
        genres,
        heroFilm,
        watchHistory,
        myList,
        isLoading,
        searchQuery,
        selectedGenre,
        activeFilmModal,
        activePlayerFilm,
        isAuthModalOpen,
        authNoticeMsg,
        setSearchQuery,
        setSelectedGenre,
        openFilmModal,
        closeFilmModal,
        openPlayer,
        closePlayer,
        openAuthModal,
        closeAuthModal,
        toggleMyList,
        isInMyList,
        saveProgress,
        fetchFilmEpisodes,
        refreshAllData: fetchInitialData,
      }}
    >
      {children}
    </FilmContext.Provider>
  );
};

export const useFilms = () => {
  const context = useContext(FilmContext);
  if (!context) throw new Error('useFilms must be used within a FilmProvider');
  return context;
};
