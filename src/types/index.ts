export type MovieType = 'movie' | 'series';

export interface Episode {
  episodeNumber: number;
  title: string;
  overview: string;
  thumbnail: string;
  duration: string;
  videoUrl: string;
}

export interface Season {
  seasonNumber: number;
  title: string;
  episodes: Episode[];
}

export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  overview: string;
  poster: string;
  backdrop: string;
  logoUrl?: string;
  trailerUrl?: string;
  videoUrl: string; // Direct stream or licensed sample video
  type: MovieType;
  genres: string[];
  country: 'Âu Mỹ' | 'Hàn Quốc' | 'Trung Quốc' | 'Nhật Bản' | 'Việt Nam' | 'Thái Lan' | 'Khác';
  releaseYear: number;
  duration: string; // e.g. "2 giờ 15 phút" or "16 tập"
  rating: number; // e.g. 9.1
  ageRating: 'P' | '13+' | '16+' | '18+';
  quality: '4K Ultra HD' | '1080p Full HD' | 'HD';
  director: string;
  cast: string[];
  views: number;
  isTrending?: boolean;
  isFeatured?: boolean;
  isPopular?: boolean;
  seasons?: Season[];
  featuredTag?: string; // e.g. "Top 1 Hôm nay", "Mới ra mắt", "Độc quyền"
}

export interface WatchProgress {
  movieId: string;
  currentTime: number; // in seconds
  duration: number; // in seconds
  progressPercent: number; // 0 - 100
  seasonNumber?: number;
  episodeNumber?: number;
  updatedAt: number;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'user' | 'admin';
  membership: 'VIP 4K Ultra HD' | 'Standard' | 'Premium';
  createdAt: string;
}

export interface FilterOptions {
  genre: string;
  country: string;
  year: string;
  type: string;
  sortBy: 'trending' | 'rating' | 'newest' | 'views';
  ratingMin: number;
}
