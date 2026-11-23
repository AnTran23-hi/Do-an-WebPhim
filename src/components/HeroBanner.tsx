import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Info, Star, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Movie } from '../types';
import { toggleWatchlist, isInWatchlist } from '../services/storage';
import { useToast } from '../context/ToastContext';

interface HeroBannerProps {
  featuredMovies: Movie[];
  onOpenDetail: (movie: Movie) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ featuredMovies, onOpenDetail }) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [inList, setInList] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const movie = featuredMovies[currentIndex] || featuredMovies[0];

  useEffect(() => {
    if (movie) {
      setInList(isInWatchlist(movie.id));
    }
  }, [movie]);

  // Auto rotate banner every 10 seconds
  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % featuredMovies.length);
    }, 10000);
    return () => clearInterval(interval);
  }, [featuredMovies.length]);

  if (!movie) return null;

  const handleToggleList = () => {
    const added = toggleWatchlist(movie.id);
    setInList(added);
    showToast(
      added ? `Đã thêm "${movie.title}" vào danh sách yêu thích` : `Đã xóa "${movie.title}" khỏi danh sách`,
      'success'
    );
  };

  const handleWatchNow = () => {
    navigate(`/watch/${movie.id}`);
  };

  return (
    <div className="relative w-full h-[75vh] sm:h-[82vh] lg:h-[90vh] overflow-hidden select-none">
      {/* Background Backdrop Image */}
      <div className="absolute inset-0">
        <img
          key={movie.id}
          src={movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover object-center scale-105 animate-in fade-in zoom-in-95 duration-1000"
        />
        {/* Cinematic Multi-layered Vignette Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/70 to-transparent w-full lg:w-3/4" />
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-[#08090d]/80 to-transparent" />
      </div>

      {/* Hero Content Container */}
      <div className="relative max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-16 sm:pb-20 lg:pb-28">
        <div className="max-w-2xl flex flex-col gap-3 sm:gap-4 z-10">
          {/* Featured / Trending Tag */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold tracking-wide uppercase bg-red-600/90 text-white shadow-lg shadow-red-950/60 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5" />
              {movie.featuredTag || 'Phim Nổi Bật'}
            </span>
            <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-neutral-800/80 text-amber-400 border border-amber-500/30 flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400" />
              {movie.rating.toFixed(1)}
            </span>
            <span className="text-xs text-neutral-400 font-medium hidden sm:inline-block">
              {movie.quality}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-white font-['Outfit'] tracking-tight leading-tight drop-shadow-2xl">
            {movie.title}
          </h1>

          {/* Metadata Badges Bar */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-neutral-300 font-medium">
            <span className="text-emerald-400 font-bold">98% Phù hợp</span>
            <span>•</span>
            <span>{movie.releaseYear}</span>
            <span>•</span>
            <span className="px-1.5 py-0.5 rounded text-[11px] font-bold border border-neutral-600 text-neutral-200">
              {movie.ageRating}
            </span>
            <span>•</span>
            <span>{movie.duration}</span>
            <span>•</span>
            <span className="text-neutral-400 hidden sm:inline">
              {movie.genres.slice(0, 3).join(', ')}
            </span>
          </div>

          {/* Synopsis */}
          <p className="text-xs sm:text-sm lg:text-base text-neutral-300 line-clamp-3 sm:line-clamp-4 leading-relaxed drop-shadow">
            {movie.overview}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={handleWatchNow}
              className="flex items-center gap-2 sm:gap-3 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold text-sm sm:text-base px-6 sm:px-8 py-3 rounded-xl sm:rounded-2xl transition-all duration-300 shadow-xl shadow-red-950/60 hover:shadow-red-900/80 group"
            >
              <Play className="w-5 h-5 fill-white transition-transform group-hover:scale-110" />
              <span>Xem ngay</span>
            </button>

            <button
              onClick={handleToggleList}
              className={`flex items-center gap-2 font-semibold text-xs sm:text-sm px-4 sm:px-5 py-3 rounded-xl sm:rounded-2xl transition-all duration-200 border backdrop-blur-md ${
                inList
                  ? 'bg-neutral-800/90 text-red-400 border-red-500/50'
                  : 'bg-neutral-900/70 hover:bg-neutral-800/80 text-white border-neutral-700/80'
              }`}
            >
              {inList ? <Check className="w-4 h-4 text-red-400" /> : <Plus className="w-4 h-4" />}
              <span>{inList ? 'Đã thêm' : 'Danh sách'}</span>
            </button>

            <button
              onClick={() => onOpenDetail(movie)}
              className="flex items-center gap-2 bg-neutral-900/70 hover:bg-neutral-800/80 text-neutral-200 hover:text-white font-semibold text-xs sm:text-sm px-4 sm:px-5 py-3 rounded-xl sm:rounded-2xl border border-neutral-700/80 backdrop-blur-md transition-all duration-200"
            >
              <Info className="w-4 h-4" />
              <span className="hidden sm:inline">Chi tiết</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Indicators & Controls */}
      <div className="absolute right-4 sm:right-8 bottom-16 sm:bottom-20 lg:bottom-28 z-20 flex items-center gap-3">
        {/* Sound toggle button */}
        <button
          onClick={() => setIsMuted(!isMuted)}
          className="p-2.5 rounded-full bg-neutral-900/60 hover:bg-neutral-800/80 border border-neutral-700 text-neutral-300 hover:text-white backdrop-blur-md transition-all"
          aria-label="Bật/Tắt âm thanh"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Banner carousel dots */}
        {featuredMovies.length > 1 && (
          <div className="flex items-center gap-1.5 bg-neutral-900/60 border border-neutral-800/80 px-2.5 py-2 rounded-full backdrop-blur-md">
            {featuredMovies.map((m, idx) => (
              <button
                key={m.id}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Chuyển tới phim ${m.title}`}
                className={`transition-all duration-300 rounded-full ${
                  idx === currentIndex
                    ? 'w-6 h-1.5 bg-red-500'
                    : 'w-1.5 h-1.5 bg-neutral-500 hover:bg-neutral-300'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
