import React, { useState, useEffect } from 'react';
import { HeroBanner } from '../components/HeroBanner';
import { MovieRow } from '../components/MovieRow';
import { MovieDetailModal } from '../components/MovieDetailModal';
import { Movie, WatchProgress } from '../types';
import { getStoredMovies, getWatchProgressMap } from '../services/storage';

export const HomePage: React.FC = () => {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>({});
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  useEffect(() => {
    setMovies(getStoredMovies());
    setProgressMap(getWatchProgressMap());
  }, []);

  const featuredMovies = movies.filter(m => m.isFeatured || m.isTrending).slice(0, 4);
  const youtubeShortFilms = movies.filter(m => m.genres.includes('Phim Ngắn'));

  // Continue watching movies: find movies that exist in progressMap
  const continueWatchingMovies = movies.filter(m => progressMap[m.id] && progressMap[m.id].progressPercent < 95);

  const trendingMovies = movies.filter(m => m.isTrending);
  const popularMovies = movies.filter(m => m.isPopular || m.rating >= 8.9);
  const recentMovies = [...movies].sort((a, b) => b.releaseYear - a.releaseYear).slice(0, 8);

  const actionMovies = movies.filter(m => m.genres.includes('Hành Động'));
  const horrorMovies = movies.filter(m => m.genres.includes('Kinh Dị') || m.genres.includes('Bí Ẩn'));
  const romanceMovies = movies.filter(m => m.genres.includes('Tình Cảm') || m.genres.includes('Lãng Mạn'));
  const animeMovies = movies.filter(m => m.genres.includes('Anime') || m.genres.includes('Hoạt Hình'));
  const koreanMovies = movies.filter(m => m.country === 'Hàn Quốc');
  const chineseMovies = movies.filter(m => m.country === 'Trung Quốc');
  const vietnameseMovies = movies.filter(m => m.country === 'Việt Nam');

  return (
    <div className="min-h-screen bg-[#08090d] pb-16">
      {/* Hero Billboard Banner */}
      <HeroBanner
        featuredMovies={featuredMovies.length > 0 ? featuredMovies : movies.slice(0, 3)}
        onOpenDetail={setSelectedMovie}
      />

      {/* Negative margin on rows container for cinematic Netflix-style overlap */}
      <div className="relative -mt-16 sm:-mt-24 lg:-mt-32 z-20 flex flex-col gap-2">
        {/* Continue Watching Row (only if user has active progress) */}
        {continueWatchingMovies.length > 0 && (
          <MovieRow
            title="Tiếp tục xem của bạn"
            movies={continueWatchingMovies}
            progressMap={progressMap}
            aspectRatio="landscape"
            onOpenDetail={setSelectedMovie}
          />
        )}

        <MovieRow
          title="🎬 Phim Ngắn YouTube"
          movies={youtubeShortFilms}
          onOpenDetail={setSelectedMovie}
        />

        {/* Featured Trending Row */}
        <MovieRow
          title="🔥 Phim Nổi Bật & Xu Hướng"
          movies={trendingMovies}
          viewAllLink="/trending"
          onOpenDetail={setSelectedMovie}
        />

        {/* Recently Added */}
        <MovieRow
          title="✨ Phim Mới Cập Nhật"
          movies={recentMovies}
          viewAllLink="/movies"
          onOpenDetail={setSelectedMovie}
        />

        {/* Top Rated & Popular */}
        <MovieRow
          title="⭐ Được Yêu Thích Nhất"
          movies={popularMovies}
          viewAllLink="/search?sortBy=rating"
          onOpenDetail={setSelectedMovie}
        />

        {/* Action Movies */}
        <MovieRow
          title="💥 Phim Hành Động Kịch Tính"
          movies={actionMovies}
          viewAllLink="/search?genre=Hành Động"
          onOpenDetail={setSelectedMovie}
        />

        {/* Vietnamese Cinema */}
        <MovieRow
          title="🇻🇳 Điện Ảnh Việt Nam Đặc Sắc"
          movies={vietnameseMovies}
          viewAllLink="/search?country=Việt Nam"
          onOpenDetail={setSelectedMovie}
        />

        {/* Anime & Animation */}
        <MovieRow
          title="⚡ Anime & Hoạt Hình Tuyệt Đỉnh"
          movies={animeMovies}
          viewAllLink="/search?genre=Anime"
          onOpenDetail={setSelectedMovie}
        />

        {/* Korean Drama / K-Drama */}
        <MovieRow
          title="🇰🇷 Phim Hàn Quốc Đỉnh Cao"
          movies={koreanMovies}
          viewAllLink="/search?country=Hàn Quốc"
          onOpenDetail={setSelectedMovie}
        />

        {/* Horror & Thriller */}
        <MovieRow
          title="👻 Phim Kinh Dị & Bí Ẩn"
          movies={horrorMovies}
          viewAllLink="/search?genre=Kinh Dị"
          onOpenDetail={setSelectedMovie}
        />

        {/* Romance */}
        <MovieRow
          title="💖 Phim Tình Cảm Lãng Mạn"
          movies={romanceMovies}
          viewAllLink="/search?genre=Tình Cảm"
          onOpenDetail={setSelectedMovie}
        />

        {/* Chinese Cinema */}
        <MovieRow
          title="🇨🇳 Phim Trung Quốc & Cổ Trang"
          movies={chineseMovies}
          viewAllLink="/search?country=Trung Quốc"
          onOpenDetail={setSelectedMovie}
        />
      </div>

      {/* Movie Details Modal */}
      <MovieDetailModal
        movie={selectedMovie}
        onClose={() => setSelectedMovie(null)}
        onSelectMovie={m => setSelectedMovie(m)}
      />
    </div>
  );
};
