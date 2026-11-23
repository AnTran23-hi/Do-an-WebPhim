import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2, Film, Clock, Play } from 'lucide-react';
import { getStoredMovies, getWatchHistory, clearWatchHistory } from '../services/storage';
import { Movie } from '../types';
import { useToast } from '../context/ToastContext';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const HistoryPage: React.FC = () => {
  const { showToast } = useToast();
  const [movies, setMovies] = useState<{ movie: Movie; watchedAt: number }[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const loadHistory = () => {
    const history = getWatchHistory();
    const all = getStoredMovies();
    const list = history
      .map(h => {
        const found = all.find(m => m.id === h.movieId);
        return found ? { movie: found, watchedAt: h.watchedAt } : null;
      })
      .filter((item): item is { movie: Movie; watchedAt: number } => item !== null);
    setMovies(list);
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleClearHistory = () => {
    clearWatchHistory();
    setMovies([]);
    showToast('Đã xóa toàn bộ lịch sử xem phim', 'success');
  };

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-3">
            <History className="w-8 h-8 text-red-500" />
            <span>Lịch Sử Xem Phim</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Theo dõi danh sách các bộ phim bạn đã phát gần đây.
          </p>
        </div>

        {movies.length > 0 && (
          <button
            onClick={handleClearHistory}
            className="flex items-center gap-2 text-xs font-semibold px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-red-950/40 text-neutral-300 hover:text-red-400 border border-neutral-800 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Xóa lịch sử</span>
          </button>
        )}
      </div>

      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
          {movies.map(({ movie }) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onOpenDetail={setSelectedMovie}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-neutral-900/40 border border-neutral-800 rounded-3xl">
          <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-400 mb-4">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Bạn chưa xem bộ phim nào</h3>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mt-1 mb-6">
            Lịch sử xem sẽ tự động được ghi lại khi bạn bấm phát video.
          </p>
          <Link
            to="/"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>Xem phim ngay</span>
          </Link>
        </div>
      )}

      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onSelectMovie={setSelectedMovie}
      />
    </div>
  );
};
