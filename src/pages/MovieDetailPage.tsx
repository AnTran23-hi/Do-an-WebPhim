import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Play,
  Plus,
  Check,
  Star,
  Share2,
  Calendar,
  Clock,
  Globe,
  Film,
  Users,
  Tv,
  ArrowLeft,
} from 'lucide-react';
import { getMovieById, getStoredMovies, toggleWatchlist, isInWatchlist } from '../services/storage';
import { Movie } from '../types';
import { useToast } from '../context/ToastContext';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const MovieDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [inList, setInList] = useState(false);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [userRating, setUserRating] = useState<number | null>(null);
  const [subModalMovie, setSubModalMovie] = useState<Movie | null>(null);

  useEffect(() => {
    if (id) {
      const found = getMovieById(id);
      if (found) {
        setMovie(found);
        setInList(isInWatchlist(found.id));
        setSelectedSeason(1);
      } else {
        setMovie(null);
      }
    }
  }, [id]);

  if (!movie) {
    return (
      <div className="min-h-screen bg-[#08090d] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <Film className="w-12 h-12 text-red-500" />
          <h2 className="text-xl font-bold text-white">Không Tìm Thấy Phim</h2>
          <p className="text-xs text-neutral-400">
            Bộ phim bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ khỏi hệ thống.
          </p>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-2.5 rounded-xl transition-all mt-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại Trang Chủ</span>
          </button>
        </div>
      </div>
    );
  }

  const handleToggleList = () => {
    const added = toggleWatchlist(movie.id);
    setInList(added);
    showToast(
      added ? `Đã thêm "${movie.title}" vào danh sách yêu thích` : `Đã xóa "${movie.title}" khỏi danh sách`,
      'success'
    );
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      showToast('Đã sao chép liên kết chia sẻ phim!', 'success');
    });
  };

  const handlePlay = (episodeNum?: number) => {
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
    <div className="min-h-screen bg-[#08090d] pt-20 pb-20">
      {/* Top Banner Hero */}
      <div className="relative w-full h-[55vh] sm:h-[65vh] overflow-hidden select-none">
        <img
          src={movie.backdrop || movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08090d] via-[#08090d]/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08090d] via-[#08090d]/40 to-transparent w-3/4" />

        <div className="absolute bottom-8 left-0 right-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-red-600 text-white text-xs font-black uppercase">
                {movie.quality}
              </span>
              <span className="px-2.5 py-1 rounded bg-neutral-900/80 border border-amber-500/40 text-amber-400 text-xs font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                {movie.rating.toFixed(1)} / 10
              </span>
              <span className="px-2 py-0.5 rounded border border-neutral-700 bg-neutral-900/80 text-xs text-neutral-300">
                {movie.ageRating}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-white font-['Outfit'] tracking-tight">
              {movie.title}
            </h1>
            <p className="text-sm text-neutral-400 font-medium italic">
              {movie.originalTitle}
            </p>
          </div>
        </div>
      </div>

      {/* Main Body */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-10 mt-6">
        {/* Action Button Bar */}
        <div className="flex flex-wrap items-center gap-4 pb-8 border-b border-neutral-800">
          <button
            onClick={() => handlePlay()}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-sm sm:text-base px-8 py-3.5 rounded-2xl transition-all shadow-xl shadow-red-950/60"
          >
            <Play className="w-5 h-5 fill-white" />
            <span>Phát phim ngay</span>
          </button>

          <button
            onClick={handleToggleList}
            className={`flex items-center gap-2 font-semibold text-sm px-5 py-3.5 rounded-2xl border transition-all ${
              inList
                ? 'bg-red-600/20 text-red-400 border-red-500/50'
                : 'bg-neutral-800/80 hover:bg-neutral-800 text-white border-neutral-700'
            }`}
          >
            {inList ? <Check className="w-4 h-4 text-red-400" /> : <Plus className="w-4 h-4" />}
            <span>{inList ? 'Đã thêm yêu thích' : 'Thêm vào yêu thích'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 bg-neutral-800/80 hover:bg-neutral-800 text-neutral-200 font-semibold text-sm px-5 py-3.5 rounded-2xl border border-neutral-700 transition-all"
          >
            <Share2 className="w-4 h-4" />
            <span>Chia sẻ</span>
          </button>

          <div className="flex items-center gap-1.5 ml-auto bg-neutral-900/80 border border-neutral-800 px-4 py-2.5 rounded-2xl">
            <span className="text-xs text-neutral-400 mr-2">Đánh giá của bạn:</span>
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => {
                  setUserRating(star);
                  showToast(`Cảm ơn bạn đã đánh giá ${star * 2}/10 sao!`, 'success');
                }}
                className="p-1 hover:scale-125 transition-transform"
              >
                <Star
                  className={`w-5 h-5 ${
                    userRating && star <= userRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-neutral-600 hover:text-amber-400'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-400 mb-3">
                Tóm tắt cốt truyện
              </h3>
              <p className="text-base text-neutral-300 leading-relaxed font-normal">
                {movie.overview}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {movie.genres.map(g => (
                <Link
                  key={g}
                  to={`/search?genre=${encodeURIComponent(g)}`}
                  className="px-3.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-xs font-semibold text-neutral-300 hover:text-red-400 transition-colors"
                >
                  {g}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-4 bg-neutral-900/60 border border-neutral-800 p-6 rounded-3xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 text-sm">
              <span className="text-neutral-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-neutral-500" />
                Năm sản xuất
              </span>
              <span className="font-semibold text-white">{movie.releaseYear}</span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 text-sm">
              <span className="text-neutral-400 flex items-center gap-2">
                <Globe className="w-4 h-4 text-neutral-500" />
                Quốc gia
              </span>
              <span className="font-semibold text-white">{movie.country}</span>
            </div>

            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 text-sm">
              <span className="text-neutral-400 flex items-center gap-2">
                <Clock className="w-4 h-4 text-neutral-500" />
                Thời lượng
              </span>
              <span className="font-semibold text-white">{movie.duration}</span>
            </div>

            <div className="flex flex-col gap-1.5 pb-3 border-b border-neutral-800/80 text-sm">
              <span className="text-neutral-400 flex items-center gap-2">
                <Film className="w-4 h-4 text-neutral-500" />
                Đạo diễn
              </span>
              <span className="font-semibold text-white">{movie.director}</span>
            </div>

            <div className="flex flex-col gap-1.5 text-sm">
              <span className="text-neutral-400 flex items-center gap-2">
                <Users className="w-4 h-4 text-neutral-500" />
                Diễn viên
              </span>
              <span className="text-neutral-300 leading-snug">{movie.cast.join(', ')}</span>
            </div>
          </div>
        </div>

        {/* TV Series Episodes */}
        {movie.type === 'series' && movie.seasons && (
          <div className="pt-6 border-t border-neutral-800 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-xl font-bold text-white font-['Outfit'] flex items-center gap-2.5">
                <Tv className="w-6 h-6 text-red-500" />
                <span>Các tập phim</span>
              </h3>

              {movie.seasons.length > 1 && (
                <div className="flex items-center gap-2">
                  {movie.seasons.map(s => (
                    <button
                      key={s.seasonNumber}
                      onClick={() => setSelectedSeason(s.seasonNumber)}
                      className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all border ${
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeSeason?.episodes.map(ep => (
                <div
                  key={ep.episodeNumber}
                  onClick={() => handlePlay(ep.episodeNumber)}
                  className="group flex gap-3 p-3.5 rounded-2xl bg-neutral-900/60 hover:bg-neutral-800/80 border border-neutral-800 hover:border-neutral-600 cursor-pointer transition-all"
                >
                  <div className="relative w-32 aspect-video rounded-xl overflow-hidden shrink-0 bg-neutral-950">
                    <img
                      src={ep.thumbnail || movie.backdrop}
                      alt={ep.title}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                      <Play className="w-6 h-6 fill-white text-white drop-shadow" />
                    </div>
                    <span className="absolute bottom-1 right-1 bg-black/80 text-[10px] text-neutral-300 font-semibold px-1.5 py-0.5 rounded">
                      {ep.duration}
                    </span>
                  </div>

                  <div className="flex flex-col justify-center min-w-0">
                    <span className="text-sm font-bold text-white group-hover:text-red-400 transition-colors truncate">
                      {ep.title}
                    </span>
                    <p className="text-xs text-neutral-400 line-clamp-2 mt-1 leading-snug">
                      {ep.overview}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Similar Movies */}
        {similarMovies.length > 0 && (
          <div className="pt-8 border-t border-neutral-800">
            <h3 className="text-xl font-bold text-white font-['Outfit'] mb-6">
              Nội Dung Tương Tự
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              {similarMovies.map(item => (
                <MovieCard
                  key={item.id}
                  movie={item}
                  onOpenDetail={m => setSubModalMovie(m)}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <MovieDetailModal
        movie={subModalMovie}
        onClose={() => setSubModalMovie(null)}
        onSelectMovie={m => setSubModalMovie(m)}
      />
    </div>
  );
};
