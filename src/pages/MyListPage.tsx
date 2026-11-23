import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Plus, Film } from 'lucide-react';
import { getStoredMovies, getWatchlist } from '../services/storage';
import { Movie } from '../types';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const MyListPage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const loadWatchlist = () => {
    const listIds = getWatchlist();
    const all = getStoredMovies();
    setMovies(all.filter(m => listIds.includes(m.id)));
  };

  useEffect(() => {
    loadWatchlist();
  }, []);

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-2 mb-8">
        <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-3">
          <Heart className="w-8 h-8 text-red-500 fill-red-500" />
          <span>Danh Sách Phim Yêu Thích</span>
        </h1>
        <p className="text-xs sm:text-sm text-neutral-400">
          Những bộ phim và series bạn đã lưu để thưởng thức sau.
        </p>
      </div>

      {movies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
          {movies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onOpenDetail={setSelectedMovie}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-neutral-900/40 border border-neutral-800 rounded-3xl">
          <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-red-400 mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white">Danh sách yêu thích đang trống</h3>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-sm mt-1 mb-6">
            Nhấn vào nút "+" trên bất kỳ bộ phim nào để thêm vào danh sách xem sau của bạn.
          </p>
          <Link
            to="/movies"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all"
          >
            <Film className="w-4 h-4" />
            <span>Khám phá phim ngay</span>
          </Link>
        </div>
      )}

      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => {
          setSelectedMovie(null);
          loadWatchlist();
        }}
        onSelectMovie={setSelectedMovie}
      />
    </div>
  );
};
