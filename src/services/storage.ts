import { Movie, WatchProgress, UserProfile } from '../types';
import { INITIAL_MOVIES } from '../data/movies';

const STORAGE_KEYS = {
  MOVIES: 'cinestream_movies',
  YOUTUBE_SHORTS_SEEDED: 'cinestream_youtube_shorts_seeded_v1',
  WATCHLIST: 'cinestream_watchlist',
  HISTORY: 'cinestream_history',
  PROGRESS: 'cinestream_watch_progress',
  USER: 'cinestream_current_user',
};

// Default sample user
export const DEFAULT_USER: UserProfile = {
  id: 'user_vietnam_01',
  name: 'Nguyễn Thành Nam',
  email: 'nam.nguyen@cinestream.vn',
  avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
  role: 'user',
  membership: 'VIP 4K Ultra HD',
  createdAt: '2024-01-15',
};

export const ADMIN_USER: UserProfile = {
  id: 'admin_01',
  name: 'Quản Trị Viên (Admin)',
  email: 'admin@cinestream.vn',
  avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
  role: 'admin',
  membership: 'VIP 4K Ultra HD',
  createdAt: '2023-01-01',
};

// --- MOVIES REPOSITORY ---
export const getStoredMovies = (): Movie[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MOVIES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(INITIAL_MOVIES));
      return INITIAL_MOVIES;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_MOVIES;

    // Add the bundled YouTube short films once to browser data created by an older version.
    if (localStorage.getItem(STORAGE_KEYS.YOUTUBE_SHORTS_SEEDED) !== 'true') {
      const seededShorts = INITIAL_MOVIES.filter(movie => movie.genres.includes('Phim Ngắn'));
      const existingIds = new Set(parsed.map(movie => movie.id));
      const updated = [...parsed, ...seededShorts.filter(movie => !existingIds.has(movie.id))];
      localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(updated));
      localStorage.setItem(STORAGE_KEYS.YOUTUBE_SHORTS_SEEDED, 'true');
      return updated;
    }

    return parsed;
  } catch (e) {
    console.error('Error loading movies from localStorage', e);
    return INITIAL_MOVIES;
  }
};

export const saveMovie = (movie: Movie): Movie[] => {
  const movies = getStoredMovies();
  const existingIdx = movies.findIndex(m => m.id === movie.id);
  let updated: Movie[];
  if (existingIdx >= 0) {
    updated = [...movies];
    updated[existingIdx] = movie;
  } else {
    updated = [movie, ...movies];
  }
  localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(updated));
  return updated;
};

export const deleteMovie = (id: string): Movie[] => {
  const movies = getStoredMovies();
  const updated = movies.filter(m => m.id !== id);
  localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(updated));
  return updated;
};

export const resetMoviesToDefault = (): Movie[] => {
  localStorage.setItem(STORAGE_KEYS.MOVIES, JSON.stringify(INITIAL_MOVIES));
  return INITIAL_MOVIES;
};

export const getMovieById = (id: string): Movie | undefined => {
  const movies = getStoredMovies();
  return movies.find(m => m.id === id);
};

// --- WATCHLIST (DANH SÁCH YÊU THÍCH) ---
export const getWatchlist = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WATCHLIST);
    if (!raw) {
      // Seed initial watchlist for rich first-time experience
      const initialWatchlist = ['cyber-reckoning', 'shadow-syndicate-series', 'hao-khi-thang-long'];
      localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(initialWatchlist));
      return initialWatchlist;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const toggleWatchlist = (movieId: string): boolean => {
  const list = getWatchlist();
  const index = list.indexOf(movieId);
  let isAdded = false;
  let updated: string[];

  if (index >= 0) {
    updated = list.filter(id => id !== movieId);
    isAdded = false;
  } else {
    updated = [movieId, ...list];
    isAdded = true;
  }
  localStorage.setItem(STORAGE_KEYS.WATCHLIST, JSON.stringify(updated));
  return isAdded;
};

export const isInWatchlist = (movieId: string): boolean => {
  const list = getWatchlist();
  return list.includes(movieId);
};

// --- WATCH PROGRESS & CONTINUE WATCHING ---
export const getWatchProgressMap = (): Record<string, WatchProgress> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) {
      // Pre-seed some continue watching items for demonstration
      const initialProgress: Record<string, WatchProgress> = {
        'cyber-reckoning': {
          movieId: 'cyber-reckoning',
          currentTime: 3120, // 52 minutes in
          duration: 8280, // ~138 min total
          progressPercent: 38,
          updatedAt: Date.now() - 3600000,
        },
        'shadow-syndicate-series': {
          movieId: 'shadow-syndicate-series',
          currentTime: 1450,
          duration: 3480,
          progressPercent: 42,
          seasonNumber: 1,
          episodeNumber: 1,
          updatedAt: Date.now() - 7200000,
        },
      };
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(initialProgress));
      return initialProgress;
    }
    return JSON.parse(raw);
  } catch {
    return {};
  }
};

export const saveWatchProgress = (progress: WatchProgress): void => {
  const map = getWatchProgressMap();
  map[progress.movieId] = progress;
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(map));
  addToHistory(progress.movieId);
};

export const removeWatchProgress = (movieId: string): void => {
  const map = getWatchProgressMap();
  delete map[movieId];
  localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(map));
};

// --- WATCH HISTORY ---
export interface HistoryEntry {
  movieId: string;
  watchedAt: number;
}

export const getWatchHistory = (): HistoryEntry[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY);
    if (!raw) {
      const initial: HistoryEntry[] = [
        { movieId: 'cyber-reckoning', watchedAt: Date.now() - 3600000 },
        { movieId: 'shadow-syndicate-series', watchedAt: Date.now() - 7200000 },
        { movieId: 'astral-blade-chronicles', watchedAt: Date.now() - 86400000 },
      ];
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const addToHistory = (movieId: string): void => {
  const history = getWatchHistory();
  const filtered = history.filter(h => h.movieId !== movieId);
  const updated = [{ movieId, watchedAt: Date.now() }, ...filtered].slice(0, 50);
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(updated));
};

export const clearWatchHistory = (): void => {
  localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify([]));
};

// --- USER AUTHENTICATION & PROFILE ---
export const getStoredUser = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER);
    if (!raw) {
      // Default to logged-in regular user so viewer immediately sees rich personalized experience
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(DEFAULT_USER));
      return DEFAULT_USER;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USER;
  }
};

export const saveStoredUser = (user: UserProfile | null): void => {
  if (user) {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  } else {
    localStorage.removeItem(STORAGE_KEYS.USER);
  }
};
