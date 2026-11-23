import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Play,
  Plus,
  Check,
  Star,
  Share2,
  Clock,
  Calendar,
  Film,
  Tv,
  Globe,
  Award,
  Users,
} from 'lucide-react';
import { Movie } from '../types';
import { toggleWatchlist, isInWatchlist, getStoredMovies } from '../services/storage';
import { useToast } from '../context/ToastContext';

interface MovieDetailModalProps {
  movie: Movie | null;
  onClose: () => void;
  onSelectMovie?: (movie: Movie) => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  onClose,
  onSelectMovie,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [inList, setInList] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [userRating, setUserRating] = useState<number | null>(null);

  useEffect(() => {
    if (movie) {
      setInList(isInWatchlist(movie.id));
      setSelectedSeason(1);
      setUserRating(null);
    }
  }, [movie]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!movie) return null;

  const handleToggleList = () => {
    const added = toggleWatchlist(movie.id);
    setInList(added);
    showToast(
      added ? `Đã thêm "${movie.title}" vào danh sách yêu thích` : `Đã xóa "${movie.title}" khỏi danh sách`,
      'success'
    );
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/movie/${movie.id}`;
    navigator.clipboard.writeText(shareUrl).then(() => {
      showToast('Đã sao chép liên kết chia sẻ vào khay nhớ tạm!', 'success');
    }).catch(() => {
      showToast('Không thể sao chép liên kết', 'error');
    });
  };

  const handlePlayMovie = (episodeNum?: number) => {
    onClose();
    if (episodeNum) {
      navigate(`/watch/${movie.id}?season=${selectedSeason}&episode=${episodeNum}`);
    } else {
      navigate(`/watch/${movie.id}`);
    }
  };

  const allMovies = getStoredMovies();
  const similarMovies = allMovies
    .filter(m => m.id !== movie.id && m.genres.some(g => movie.genres.includes(g)))
    .slice(0, 6);

  const activeSeason = movie.seasons?.find(s => s.seasonNumber === selectedSeason) || movie.seasons?.[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      {/* Click outside backdrop */}
      <div className="fixed inset-0 -z-10" onClick={onClose} />

      {/* Modal Card */}
      <div className="relative w-full max-w-4xl bg-[#0e1017] border border-neutral-800 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2.5 rounded-full bg-black/60 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 backdrop-blur-md transition-all duration-200 shadow-lg"
          aria-label="Đóng cửa sổ"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Scrollable Body */}
        <div className="overflow-y-auto no-scrollbar">
          {/* Hero Header with Backdrop */}
          <div className="relative w-full h-72 sm:h-96 md:h-[420px] overflow-hidden select-none">
            <img
              src={movie.backdrop || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover object-center"
            />
            {/* Vignette gradients */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0e1017] via-[#0e1017]/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0e1017] via-transparent to-transparent w-1/2" />

            {/* Play Button Overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={() => handlePlayMovie()}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-red-600/90 hover:bg-red-600 text-white flex items-center justify-center shadow-2xl shadow-red-950/80 transition-transform duration-300 hover:scale-110 active:scale-95 group"
                aria-label="Xem phim"
              >
                <Play className="w-8 h-8 fill-white ml-1 transition-transform group-hover:scale-110" />
              </button>
            </div>

            {/* Header Titles & Badges */}
            <div className="absolute bottom-6 left-6 right-6">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-2.5 py-1 rounded-md text-xs font-black uppercase bg-red-600 text-white shadow-md">
                  {movie.quality}
                </span>
                <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-neutral-900/90 text-amber-400 border border-amber-500/40 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  {movie.rating.toFixed(1)} / 10
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-neutral-900/80 border border-neutral-700 text-neutral-300">
                  {movie.ageRating}
                </span>
              </div>

              <h2 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight drop-shadow-md">
                {movie.title}
              </h2>
              <p className="text-sm text-neutral-400 font-medium italic mt-0.5">
                {movie.originalTitle}
              </p>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-6 sm:p-8 flex flex-col gap-8">
            {/* Action Bar */}
            <div className="flex flex-wrap items-center gap-3 pb-6 border-b border-neutral-800">
              <button
                onClick={() => handlePlayMovie()}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-lg shadow-red-950/60"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Xem phim ngay</span>
              </button>

              <button
                onClick={handleToggleList}
                className={`flex items-center gap-2 text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl border transition-all ${
                  inList
                    ? 'bg-red-600/20 text-red-400 border-red-500/50'
                    : 'bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 border-neutral-700'
                }`}
              >
                {inList ? <Check className="w-4 h-4 text-red-400" /> : <Plus className="w-4 h-4" />}
                <span>{inList ? 'Đã thêm yêu thích' : 'Thêm vào yêu thích'}</span>
              </button>

              <button
                onClick={handleShare}
                className="flex items-center gap-2 bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 text-xs sm:text-sm font-semibold px-4 py-3 rounded-xl border border-neutral-700 transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Chia sẻ</span>
              </button>

              {/* Rating stars */}
              <div className="flex items-center gap-1 ml-auto bg-neutral-900/90 border border-neutral-800 px-3 py-2 rounded-xl">
                <span className="text-xs text-neutral-400 mr-1 hidden sm:inline">Đánh giá:</span>
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => {
                      setUserRating(star);
                      showToast(`Cảm ơn bạn đã đánh giá ${star * 2}/10 sao!`, 'success');
                    }}
                    className="p-1 text-neutral-500 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        userRating && star <= userRating
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-neutral-500 hover:text-amber-400'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Details Columns */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Left Column: Synopsis & Genres */}
              <div className="md:col-span-2 flex flex-col gap-6">
                <div>
                  <h3 className="text-sm font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Nội dung phim
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-300 leading-relaxed">
                    {movie.overview}
                  </p>
                </div>

                {/* Genre chips */}
                <div className="flex flex-wrap gap-2">
                  {movie.genres.map(genre => (
                    <span
                      key={genre}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-neutral-800/80 border border-neutral-700/80 text-neutral-300"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Column: Cast & Meta Attributes */}
              <div className="flex flex-col gap-4 text-xs sm:text-sm bg-neutral-900/50 p-5 rounded-2xl border border-neutral-800">
                <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                    Năm phát hành
                  </span>
                  <span className="font-semibold text-white">{movie.releaseYear}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-neutral-500" />
                    Quốc gia
                  </span>
                  <span className="font-semibold text-white">{movie.country}</span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-neutral-500" />
                    Thời lượng
                  </span>
                  <span className="font-semibold text-white">{movie.duration}</span>
                </div>

                <div className="flex flex-col gap-1 pb-2 border-b border-neutral-800">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Film className="w-3.5 h-3.5 text-neutral-500" />
                    Đạo diễn
                  </span>
                  <span className="font-semibold text-white">{movie.director}</span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-neutral-400 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-neutral-500" />
                    Diễn viên chính
                  </span>
                  <span className="text-neutral-300 leading-snug">
                    {movie.cast.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            {/* TV Series Season & Episode Selector */}
            {movie.type === 'series' && movie.seasons && movie.seasons.length > 0 && (
              <div className="pt-4 border-t border-neutral-800">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <h3 className="text-base sm:text-lg font-bold text-white font-['Outfit'] flex items-center gap-2">
                    <Tv className="w-5 h-5 text-red-500" />
                    <span>Danh sách tập phim</span>
                  </h3>

                  {/* Season selector */}
                  {movie.seasons.length > 1 && (
                    <div className="flex items-center gap-2">
                      {movie.seasons.map(s => (
                        <button
                          key={s.seasonNumber}
                          onClick={() => setSelectedSeason(s.seasonNumber)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border ${
                            selectedSeason === s.seasonNumber
                              ? 'bg-red-600 text-white border-red-500'
                              : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:text-white'
                          }`}
                        >
                          {s.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Episodes Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeSeason?.episodes.map(ep => (
                    <div
                      key={ep.episodeNumber}
                      onClick={() => handlePlayMovie(ep.episodeNumber)}
                      className="group flex gap-3 p-3 rounded-xl bg-neutral-900/60 hover:bg-neutral-800 border border-neutral-800 hover:border-neutral-600 cursor-pointer transition-all duration-200"
                    >
                      <div className="relative w-28 sm:w-32 aspect-video rounded-lg overflow-hidden shrink-0 bg-neutral-950">
                        <img
                          src={ep.thumbnail || movie.backdrop}
                          alt={ep.title}
                          className="w-full h-full object-cover transition-transform group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                          <Play className="w-5 h-5 fill-white text-white drop-shadow" />
                        </div>
                        <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] text-neutral-300 font-semibold px-1 rounded">
                          {ep.duration}
                        </span>
                      </div>

                      <div className="flex flex-col justify-center min-w-0">
                        <span className="text-xs font-bold text-white group-hover:text-red-400 transition-colors truncate">
                          {ep.title}
                        </span>
                        <p className="text-[11px] text-neutral-400 line-clamp-2 mt-1 leading-snug">
                          {ep.overview}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Similar Movies Section */}
            {similarMovies.length > 0 && (
              <div className="pt-6 border-t border-neutral-800">
                <h3 className="text-base sm:text-lg font-bold text-white font-['Outfit'] mb-4">
                  Phim Tương Tự
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                  {similarMovies.map(item => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (onSelectMovie) onSelectMovie(item);
                      }}
                      className="group cursor-pointer rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800/80 hover:border-red-500/50 transition-all hover:scale-105"
                    >
                      <div className="aspect-[2/3] w-full overflow-hidden">
                        <img
                          src={item.poster}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2">
                        <h4 className="text-xs font-semibold text-white truncate group-hover:text-red-400">
                          {item.title}
                        </h4>
                        <div className="flex items-center justify-between text-[10px] text-neutral-400 mt-1">
                          <span>{item.releaseYear}</span>
                          <span className="text-amber-400">★ {item.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
