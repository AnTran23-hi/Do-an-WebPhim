import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Info, Star, ThumbsUp } from 'lucide-react';
import { Movie, WatchProgress } from '../types';
import { toggleWatchlist, isInWatchlist } from '../services/storage';
import { useToast } from '../context/ToastContext';

interface MovieCardProps {
  movie: Movie;
  progress?: WatchProgress;
  onOpenDetail: (movie: Movie) => void;
  aspectRatio?: 'portrait' | 'landscape';
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  progress,
  onOpenDetail,
  aspectRatio = 'portrait',
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [inList, setInList] = useState(() => isInWatchlist(movie.id));
  const [isLiked, setIsLiked] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleToggleList = (e: React.MouseEvent) => {
    e.stopPropagation();
    const added = toggleWatchlist(movie.id);
    setInList(added);
    showToast(
      added ? `Đã thêm "${movie.title}" vào danh sách yêu thích` : `Đã xóa "${movie.title}" khỏi danh sách`,
      'success'
    );
  };

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    showToast(isLiked ? 'Đã bỏ thích' : `Đã thích "${movie.title}"`, 'info');
  };

  const handlePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/watch/${movie.id}`);
  };

  const posterImage =
    aspectRatio === 'landscape' && movie.backdrop
      ? movie.backdrop
      : movie.poster || movie.backdrop;

  return (
    <div
      onClick={() => onOpenDetail(movie)}
      className="group relative cursor-pointer select-none rounded-xl overflow-hidden transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-red-950/40 bg-neutral-900 border border-neutral-800/80 hover:border-neutral-600/60"
    >
      {/* Poster Image */}
      <div
        className={`relative w-full overflow-hidden bg-neutral-950 ${
          aspectRatio === 'portrait' ? 'aspect-[2/3]' : 'aspect-[16/9]'
        }`}
      >
        <img
          src={
            imageError
              ? 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&auto=format&fit=crop&q=80'
              : posterImage
          }
          alt={movie.title}
          loading="lazy"
          onError={() => setImageError(true)}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Quality & Type Badges */}
        <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
          <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-black/70 text-red-400 backdrop-blur-md border border-red-500/30 uppercase">
            {movie.quality === '4K Ultra HD' ? '4K' : 'HD'}
          </span>
          {movie.type === 'series' && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-neutral-900/80 text-amber-300 backdrop-blur-md border border-amber-500/30">
              Series
            </span>
          )}
        </div>

        {/* Age Rating Badge */}
        <div className="absolute top-2 right-2 z-10">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-neutral-300 backdrop-blur-md border border-neutral-700">
            {movie.ageRating}
          </span>
        </div>

        {/* Continue Watching Progress Bar */}
        {progress && (
          <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-neutral-800 z-10">
            <div
              className="h-full bg-red-600 transition-all"
              style={{ width: `${Math.min(100, Math.max(5, progress.progressPercent))}%` }}
            />
          </div>
        )}

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 sm:p-4 z-20">
          {/* Quick Action Button Group */}
          <div className="flex items-center gap-2 mb-2">
            <button
              onClick={handlePlay}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95"
              title="Phát phim ngay"
              aria-label="Phát phim"
            >
              <Play className="w-4 h-4 fill-white ml-0.5" />
            </button>

            <button
              onClick={handleToggleList}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all hover:scale-110 ${
                inList
                  ? 'bg-red-600/30 border-red-500 text-red-400'
                  : 'bg-neutral-800/80 border-neutral-600 text-white hover:border-white'
              }`}
              title={inList ? 'Xóa khỏi danh sách' : 'Thêm vào danh sách'}
              aria-label="Danh sách yêu thích"
            >
              {inList ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            </button>

            <button
              onClick={handleLike}
              className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-all hover:scale-110 ${
                isLiked
                  ? 'bg-blue-600/30 border-blue-500 text-blue-400'
                  : 'bg-neutral-800/80 border-neutral-600 text-white hover:border-white'
              }`}
              title="Thích phim này"
              aria-label="Thích"
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${isLiked ? 'fill-blue-400' : ''}`} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(movie);
              }}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-neutral-800/80 border border-neutral-600 text-white hover:border-white flex items-center justify-center ml-auto transition-transform hover:scale-110"
              title="Thông tin chi tiết"
              aria-label="Chi tiết"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Info Tags */}
          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-neutral-300">
            <span className="text-emerald-400">98% Phù hợp</span>
            <span>•</span>
            <span className="flex items-center gap-0.5 text-amber-400">
              <Star className="w-3 h-3 fill-amber-400" />
              {movie.rating.toFixed(1)}
            </span>
            <span>•</span>
            <span>{movie.releaseYear}</span>
          </div>

          <div className="flex flex-wrap gap-1 mt-1 text-[10px] text-neutral-400">
            {movie.genres.slice(0, 2).map(g => (
              <span key={g} className="bg-neutral-800/90 px-1.5 py-0.5 rounded">
                {g}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Card Info Beneath Poster */}
      <div className="p-2.5 sm:p-3 flex flex-col gap-1">
        <h3 className="text-xs sm:text-sm font-semibold text-neutral-100 group-hover:text-red-400 transition-colors truncate">
          {movie.title}
        </h3>
        <div className="flex items-center justify-between text-[11px] text-neutral-400">
          <span>{movie.releaseYear}</span>
          <span className="flex items-center gap-1 text-amber-400 font-medium">
            <Star className="w-2.5 h-2.5 fill-amber-400" />
            {movie.rating.toFixed(1)}
          </span>
          <span className="text-neutral-500 truncate max-w-[80px] text-right">
            {movie.country}
          </span>
        </div>
      </div>
    </div>
  );
};
