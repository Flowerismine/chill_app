export interface Genre {
  id: string;
  name: string;
}

export interface Film {
  id: string;
  title: string;
  description: string;
  poster_url: string;
  backdrop_url: string;
  video_url: string;
  web_video_url?: string;
  release_year: number;
  duration_seconds: number;
  is_series: boolean;
  is_premium_only?: boolean;
  genres?: Genre[];
}

export interface Episode {
  id: string;
  film_id: string;
  title: string;
  episode_number: number;
  season_number: number;
  video_url: string;
  web_video_url?: string;
  duration_seconds: number;
  thumbnail_url?: string;
}

export interface WatchHistoryItem {
  id: string;
  user_id: string;
  film_id: string;
  episode_id?: string;
  progress_percentage: number;
  last_position_seconds: number;
  updated_at: string;
  film?: Film;
  episode?: Episode;
}

export interface MyListItem {
  id: string;
  user_id: string;
  film_id: string;
  created_at: string;
  film?: Film;
}

export interface Profile {
  id: string;
  email: string;
  full_name?: string;
  avatar_url?: string;
  is_vip?: boolean | null;
}
