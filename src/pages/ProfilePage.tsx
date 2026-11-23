import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  ShieldCheck,
  Crown,
  Heart,
  History,
  Play,
  Edit2,
  Check,
  LogOut,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getStoredMovies,
  getWatchlist,
  getWatchHistory,
  getWatchProgressMap,
} from '../services/storage';
import { Movie, WatchProgress } from '../types';
import { MovieCard } from '../components/MovieCard';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const ProfilePage: React.FC = () => {
  const { user, isAdmin, updateProfile, logout, switchRole, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'continue' | 'watchlist' | 'history'>('continue');
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);

  const [allMovies, setAllMovies] = useState<Movie[]>([]);
  const [progressMap, setProgressMap] = useState<Record<string, WatchProgress>>({});
  const [watchlistIds, setWatchlistIds] = useState<string[]>([]);
  const [historyIds, setHistoryIds] = useState<string[]>([]);

  useEffect(() => {
    const movies = getStoredMovies();
    setAllMovies(movies);
    setProgressMap(getWatchProgressMap());
    setWatchlistIds(getWatchlist());
    setHistoryIds(getWatchHistory().map(h => h.movieId));
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <User className="w-12 h-12 text-red-500" />
          <h2 className="text-xl font-bold text-white">Chưa Đăng Nhập</h2>
          <p className="text-xs text-neutral-400">
            Vui lòng đăng nhập hoặc sử dụng tài khoản thử nghiệm để xem thông tin hồ sơ và đồng bộ phim.
          </p>
          <button
            onClick={openAuthModal}
            className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs px-6 py-2.5 rounded-xl transition-all mt-2"
          >
            Đăng nhập ngay
          </button>
        </div>
      </div>
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      showToast('Vui lòng không để trống thông tin', 'error');
      return;
    }
    updateProfile({ name, email });
    setIsEditing(false);
    showToast('Đã cập nhật thông tin hồ sơ thành công!', 'success');
  };

  const continueWatchingMovies = allMovies.filter(
    m => progressMap[m.id] && progressMap[m.id].progressPercent < 95
  );

  const watchlistMovies = allMovies.filter(m => watchlistIds.includes(m.id));
  const historyMovies = allMovies.filter(m => historyIds.includes(m.id));

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Profile Header Card */}
      <div className="relative overflow-hidden bg-neutral-900/70 border border-neutral-800 rounded-3xl p-6 sm:p-8 backdrop-blur-xl mb-10 shadow-2xl">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
          {/* Avatar with status */}
          <div className="relative group">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-red-500/60 shadow-xl"
            />
            <div className="absolute -bottom-2 -right-2 bg-red-600 text-white p-1.5 rounded-full shadow-lg">
              <Crown className="w-4 h-4 fill-white" />
            </div>
          </div>

          {/* User Info */}
          <div className="flex-1 flex flex-col items-center sm:items-start gap-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center gap-2.5 justify-center sm:justify-start">
              <h1 className="text-xl sm:text-3xl font-black text-white font-['Outfit']">
                {user.name}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-amber-500/20 to-red-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 fill-amber-400" />
                {user.membership}
              </span>
              {isAdmin && (
                <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase bg-red-600/30 text-red-400 border border-red-500/40">
                  Quản Trị Viên (Admin)
                </span>
              )}
            </div>

            <p className="text-xs sm:text-sm text-neutral-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-neutral-500" />
              <span>{user.email}</span>
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs text-neutral-400 mt-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Bảo mật 2 lớp kích hoạt
              </span>
              <span>•</span>
              <span>Thành viên từ: {user.createdAt}</span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap sm:flex-col gap-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold px-4 py-2.5 rounded-xl border border-neutral-700 transition-colors"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>{isEditing ? 'Hủy sửa' : 'Chỉnh sửa hồ sơ'}</span>
            </button>

            <button
              onClick={() => switchRole(isAdmin ? 'user' : 'admin')}
              className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 text-xs font-semibold px-4 py-2.5 rounded-xl border border-amber-500/30 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAdmin ? 'Xem giao diện User' : 'Bật quyền Admin'}</span>
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-2 bg-red-950/30 hover:bg-red-900/50 text-red-400 text-xs font-semibold px-4 py-2.5 rounded-xl border border-red-800/40 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </div>

        {/* Inline Edit Form */}
        {isEditing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-neutral-400">Họ và tên</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 text-xs text-white px-3.5 py-2 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-semibold text-neutral-400">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-neutral-800 border border-neutral-700 text-xs text-white px-3.5 py-2 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-xl transition-all shadow-lg shadow-red-950/60"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Lưu thay đổi</span>
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-neutral-800 mb-8 pb-3">
        <button
          onClick={() => setActiveTab('continue')}
          className={`flex items-center gap-2 text-xs sm:text-sm font-bold pb-2 border-b-2 transition-all ${
            activeTab === 'continue'
              ? 'border-red-600 text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Play className="w-4 h-4 text-red-500" />
          <span>Tiếp tục xem ({continueWatchingMovies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('watchlist')}
          className={`flex items-center gap-2 text-xs sm:text-sm font-bold pb-2 border-b-2 transition-all ${
            activeTab === 'watchlist'
              ? 'border-red-600 text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <Heart className="w-4 h-4 text-red-500" />
          <span>Danh sách yêu thích ({watchlistMovies.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 text-xs sm:text-sm font-bold pb-2 border-b-2 transition-all ${
            activeTab === 'history'
              ? 'border-red-600 text-white'
              : 'border-transparent text-neutral-400 hover:text-white'
          }`}
        >
          <History className="w-4 h-4 text-neutral-400" />
          <span>Lịch sử xem ({historyMovies.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'continue' && (
        <div>
          {continueWatchingMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
              {continueWatchingMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  progress={progressMap[movie.id]}
                  onOpenDetail={setSelectedMovie}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 text-center py-12">
              Bạn chưa có bộ phim nào đang xem dở dang.
            </p>
          )}
        </div>
      )}

      {activeTab === 'watchlist' && (
        <div>
          {watchlistMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
              {watchlistMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onOpenDetail={setSelectedMovie}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 text-center py-12">
              Chưa có phim nào trong danh sách yêu thích.
            </p>
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div>
          {historyMovies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-5">
              {historyMovies.map(movie => (
                <MovieCard
                  key={movie.id}
                  movie={movie}
                  onOpenDetail={setSelectedMovie}
                />
              ))}
            </div>
          ) : (
            <p className="text-xs text-neutral-400 text-center py-12">
              Chưa có lịch sử xem phim nào.
            </p>
          )}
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
