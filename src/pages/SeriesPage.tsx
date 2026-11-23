import React, { useState, useEffect } from 'react';
import { Tv } from 'lucide-react';
import { getStoredMovies } from '../services/storage';
import { Movie } from '../types';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const SeriesPage: React.FC = () => {
  const [series, setSeries] = useState<Movie[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<string>('Tất cả');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  useEffect(() => {
    const all = getStoredMovies();
    setSeries(all.filter(m => m.type === 'series'));
  }, []);

  const countries = ['Tất cả', 'Hàn Quốc', 'Trung Quốc', 'Nhật Bản', 'Âu Mỹ'];

  const filteredSeries = series.filter(s => {
    if (selectedCountry !== 'Tất cả') {
      return s.country === selectedCountry;
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      <div className="flex flex-col gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-3">
            <Tv className="w-8 h-8 text-red-500" />
            <span>Phim Bộ Truyền Hình Đặc Sắc</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Khám phá các series phim truyền hình bom tấn, K-Drama, C-Drama và Anime dài tập trọn bộ.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {countries.map(c => (
            <button
              key={c}
              onClick={() => setSelectedCountry(c)}
              className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all border ${
                selectedCountry === c
                  ? 'bg-red-600 text-white border-red-500 shadow-lg shadow-red-950/50'
                  : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
        {filteredSeries.map(movie => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onOpenDetail={setSelectedMovie}
          />
        ))}
      </div>

      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onSelectMovie={setSelectedMovie}
      />
    </div>
  );
};
