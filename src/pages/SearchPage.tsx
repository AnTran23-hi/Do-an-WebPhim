import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  Filter,
  SlidersHorizontal,
  X,
  Film,
  Sparkles,
  ArrowUpDown,
} from 'lucide-react';
import { getStoredMovies } from '../services/storage';
import { Movie } from '../types';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';
import { GENRES_LIST, COUNTRIES_LIST, YEARS_LIST } from '../data/movies';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [selectedGenre, setSelectedGenre] = useState(searchParams.get('genre') || 'Tất cả');
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || 'Tất cả');
  const [selectedYear, setSelectedYear] = useState(searchParams.get('year') || 'Tất cả');
  const [selectedType, setSelectedType] = useState(searchParams.get('type') || 'all');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<'trending' | 'rating' | 'newest' | 'views'>('trending');

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  // Sync with URL query parameters
  useEffect(() => {
    const q = searchParams.get('q') || '';
    const g = searchParams.get('genre') || 'Tất cả';
    const c = searchParams.get('country') || 'Tất cả';
    const y = searchParams.get('year') || 'Tất cả';
    const t = searchParams.get('type') || 'all';

    setQuery(q);
    setSelectedGenre(g);
    setSelectedCountry(c);
    setSelectedYear(y);
    setSelectedType(t);
  }, [searchParams]);

  const allMovies = useMemo(() => getStoredMovies(), []);

  // Filter and Search Algorithm
  const filteredMovies = useMemo(() => {
    return allMovies.filter(movie => {
      // Keyword search (title, original title, director, cast)
      if (query.trim()) {
        const qLower = query.toLowerCase().trim();
        const matchesTitle = movie.title.toLowerCase().includes(qLower);
        const matchesOriginal = movie.originalTitle.toLowerCase().includes(qLower);
        const matchesDirector = movie.director.toLowerCase().includes(qLower);
        const matchesCast = movie.cast.some(actor => actor.toLowerCase().includes(qLower));
        if (!matchesTitle && !matchesOriginal && !matchesDirector && !matchesCast) {
          return false;
        }
      }

      // Genre filter
      if (selectedGenre !== 'Tất cả' && !movie.genres.includes(selectedGenre)) {
        return false;
      }

      // Country filter
      if (selectedCountry !== 'Tất cả' && movie.country !== selectedCountry) {
        return false;
      }

      // Year filter
      if (selectedYear !== 'Tất cả') {
        if (selectedYear === 'Trước 2023') {
          if (movie.releaseYear >= 2023) return false;
        } else if (movie.releaseYear !== parseInt(selectedYear, 10)) {
          return false;
        }
      }

      // Type filter (movie / series)
      if (selectedType !== 'all' && movie.type !== selectedType) {
        return false;
      }

      // Min Rating
      if (minRating > 0 && movie.rating < minRating) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.releaseYear - a.releaseYear;
      if (sortBy === 'views') return b.views - a.views;
      // Default: trending
      return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0) || b.rating - a.rating;
    });
  }, [allMovies, query, selectedGenre, selectedCountry, selectedYear, selectedType, minRating, sortBy]);

  const handleResetFilters = () => {
    setQuery('');
    setSelectedGenre('Tất cả');
    setSelectedCountry('Tất cả');
    setSelectedYear('Tất cả');
    setSelectedType('all');
    setMinRating(0);
    setSortBy('trending');
    setSearchParams({});
  };

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedGenre !== 'Tất cả' ||
    selectedCountry !== 'Tất cả' ||
    selectedYear !== 'Tất cả' ||
    selectedType !== 'all' ||
    minRating > 0;

  // Suggested popular movies for empty state
  const suggestedMovies = allMovies.filter(m => m.isPopular || m.isTrending).slice(0, 6);

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Search Header Bar */}
      <div className="flex flex-col gap-6 mb-8">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight flex items-center gap-3">
            <Search className="w-8 h-8 text-red-500" />
            <span>Tìm Kiếm & Khám Phá Phim</span>
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1">
            Tìm kiếm hàng ngàn bộ phim bom tấn, anime, phim truyền hình theo tiêu đề, diễn viên và thể loại.
          </p>
        </div>

        {/* Big Search Input Box */}
        <div className="relative">
          <div className="flex items-center bg-neutral-900/90 border border-neutral-700/80 rounded-2xl px-4 py-3.5 focus-within:border-red-500 shadow-2xl transition-all">
            <Search className="w-5 h-5 text-neutral-400 mr-3 shrink-0" />
            <input
              type="text"
              placeholder="Nhập tên phim, đạo diễn, diễn viên yêu thích..."
              value={query}
              onChange={e => {
                const val = e.target.value;
                setQuery(val);
                setSearchParams(prev => {
                  if (val) prev.set('q', val);
                  else prev.delete('q');
                  return prev;
                });
              }}
              className="bg-transparent text-sm sm:text-base text-white placeholder-neutral-500 focus:outline-none w-full"
            />
            {query && (
              <button
                onClick={() => {
                  setQuery('');
                  setSearchParams(prev => {
                    prev.delete('q');
                    return prev;
                  });
                }}
                className="text-neutral-400 hover:text-white p-1"
                aria-label="Xóa từ khóa"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filter Controls Row */}
        <div className="bg-neutral-900/60 border border-neutral-800 rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-neutral-300">
              <Filter className="w-4 h-4 text-red-500" />
              <span>Bộ lọc nâng cao</span>
            </div>

            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Đặt lại bộ lọc</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {/* Format / Type */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Định dạng</label>
              <select
                value={selectedType}
                onChange={e => setSelectedType(e.target.value)}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                <option value="all">Tất cả định dạng</option>
                <option value="movie">Phim lẻ điện ảnh</option>
                <option value="series">Phim bộ dài tập</option>
              </select>
            </div>

            {/* Genre */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Thể loại</label>
              <select
                value={selectedGenre}
                onChange={e => setSelectedGenre(e.target.value)}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                {GENRES_LIST.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Country */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Quốc gia</label>
              <select
                value={selectedCountry}
                onChange={e => setSelectedCountry(e.target.value)}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                {COUNTRIES_LIST.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Release Year */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Năm phát hành</label>
              <select
                value={selectedYear}
                onChange={e => setSelectedYear(e.target.value)}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                {YEARS_LIST.map(y => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            {/* Min Rating */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Điểm đánh giá</label>
              <select
                value={minRating}
                onChange={e => setMinRating(parseFloat(e.target.value))}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                <option value={0}>Tất cả điểm số</option>
                <option value={8.0}>Từ 8.0 ⭐ trở lên</option>
                <option value={8.8}>Từ 8.8 ⭐ trở lên</option>
                <option value={9.0}>Từ 9.0 ⭐ trở lên (Siêu phẩm)</option>
              </select>
            </div>

            {/* Sort by */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[11px] font-semibold text-neutral-400">Sắp xếp theo</label>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-neutral-800 text-xs text-white border border-neutral-700 rounded-xl px-3 py-2 focus:outline-none focus:border-red-500"
              >
                <option value="trending">Thịnh hành nhất</option>
                <option value="rating">Đánh giá cao nhất</option>
                <option value="newest">Mới nhất</option>
                <option value="views">Lượt xem nhiều nhất</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm font-semibold text-neutral-300">
          Tìm thấy <span className="text-red-400 font-bold">{filteredMovies.length}</span> bộ phim phù hợp
        </span>
      </div>

      {/* Movie Grid */}
      {filteredMovies.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
          {filteredMovies.map(movie => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onOpenDetail={setSelectedMovie}
            />
          ))}
        </div>
      ) : (
        /* Empty State with Friendly Suggestions */
        <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-neutral-900/40 border border-neutral-800/80 rounded-3xl">
          <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-red-500 mb-4">
            <Film className="w-8 h-8" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-white font-['Outfit']">
            Không tìm thấy phim phù hợp
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-md mt-1">
            Không có kết quả nào khớp với từ khóa hoặc bộ lọc của bạn. Hãy thử thay đổi bộ lọc hoặc xem những tựa phim được đề xuất dưới đây.
          </p>

          <button
            onClick={handleResetFilters}
            className="mt-5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all"
          >
            Xóa toàn bộ bộ lọc
          </button>

          {/* Suggestions row */}
          <div className="w-full mt-12 text-left">
            <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Gợi ý phim thịnh hành cho bạn:</span>
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {suggestedMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onOpenDetail={setSelectedMovie}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onSelectMovie={setSelectedMovie}
      />
    </div>
  );
};
