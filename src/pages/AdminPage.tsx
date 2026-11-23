import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Plus,
  Search,
  Edit2,
  Trash2,
  Eye,
  Film,
  Tv,
  Users,
  BarChart3,
  Check,
  X,
  RotateCcw,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  getStoredMovies,
  saveMovie,
  deleteMovie,
  resetMoviesToDefault,
} from '../services/storage';
import { Movie, MovieType } from '../types';
import { GENRES_LIST, COUNTRIES_LIST, SAMPLE_VIDEOS } from '../data/movies';
import { MovieDetailModal } from '../components/MovieDetailModal';

export const AdminPage: React.FC = () => {
  const { user, isAdmin, switchRole } = useAuth();
  const { showToast } = useToast();

  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewMovie, setPreviewMovie] = useState<Movie | null>(null);

  // Form State
  const [formId, setFormId] = useState('');
  const [formTitle, setFormTitle] = useState('');
  const [formOriginalTitle, setFormOriginalTitle] = useState('');
  const [formOverview, setFormOverview] = useState('');
  const [formPoster, setFormPoster] = useState('');
  const [formBackdrop, setFormBackdrop] = useState('');
  const [formVideoUrl, setFormVideoUrl] = useState('');
  const [formType, setFormType] = useState<MovieType>('movie');
  const [formCountry, setFormCountry] = useState<any>('Âu Mỹ');
  const [formReleaseYear, setFormReleaseYear] = useState(2026);
  const [formDuration, setFormDuration] = useState('2 giờ 15 phút');
  const [formRating, setFormRating] = useState(8.8);
  const [formAgeRating, setFormAgeRating] = useState<'P' | '13+' | '16+' | '18+'>('16+');
  const [formQuality, setFormQuality] = useState<'4K Ultra HD' | '1080p Full HD' | 'HD'>('4K Ultra HD');
  const [formDirector, setFormDirector] = useState('');
  const [formCast, setFormCast] = useState('');
  const [formGenres, setFormGenres] = useState<string[]>(['Hành Động']);

  const loadMovies = () => {
    setMovies(getStoredMovies());
  };

  useEffect(() => {
    loadMovies();
  }, []);

  // Not Admin Protection Screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-neutral-900 border border-neutral-800 rounded-3xl p-8 text-center flex flex-col items-center gap-4 shadow-2xl">
          <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/40 flex items-center justify-center text-red-500">
            <Lock className="w-8 h-8" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-['Outfit']">
            Yêu Cầu Quyền Quản Trị Viên
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
            Khu vực này được bảo vệ nghiêm ngặt và chỉ dành riêng cho Quản trị viên hệ thống CineStream (Admin CMS).
          </p>
          <div className="p-3 bg-neutral-800/60 rounded-xl border border-neutral-700/60 text-xs text-neutral-300 w-full text-left">
            <span>Tài khoản hiện tại: </span>
            <strong className="text-white">{user?.name || 'Khách'}</strong>
            <br />
            <span>Vai trò: </span>
            <span className="text-red-400 font-bold">{user?.role || 'Chưa đăng nhập'}</span>
          </div>

          <button
            onClick={() => {
              switchRole('admin');
              showToast('Đã cấp quyền Quản trị viên cho phiên làm việc!', 'success');
            }}
            className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-lg shadow-red-950/60 mt-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Bật quyền Quản trị viên (Chế độ Demo)</span>
          </button>
        </div>
      </div>
    );
  }

  // Stats calculation
  const totalMoviesCount = movies.filter(m => m.type === 'movie').length;
  const totalSeriesCount = movies.filter(m => m.type === 'series').length;
  const totalViewsCount = movies.reduce((acc, m) => acc + (m.views || 0), 0);
  const avgRating = movies.length > 0 ? (movies.reduce((acc, m) => acc + m.rating, 0) / movies.length).toFixed(1) : '0';

  const handleOpenAddModal = () => {
    setEditingMovie(null);
    setFormId('movie_' + Date.now());
    setFormTitle('');
    setFormOriginalTitle('');
    setFormOverview('');
    setFormPoster('https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80');
    setFormBackdrop('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&auto=format&fit=crop&q=85');
    setFormVideoUrl(SAMPLE_VIDEOS.tearsOfSteel);
    setFormType('movie');
    setFormCountry('Âu Mỹ');
    setFormReleaseYear(2026);
    setFormDuration('2 giờ 10 phút');
    setFormRating(9.0);
    setFormAgeRating('16+');
    setFormQuality('4K Ultra HD');
    setFormDirector('Christopher Nolan');
    setFormCast('Christian Bale, Michael Caine, Anne Hathaway');
    setFormGenres(['Hành Động', 'Viễn Tưởng']);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (m: Movie) => {
    setEditingMovie(m);
    setFormId(m.id);
    setFormTitle(m.title);
    setFormOriginalTitle(m.originalTitle);
    setFormOverview(m.overview);
    setFormPoster(m.poster);
    setFormBackdrop(m.backdrop);
    setFormVideoUrl(m.videoUrl);
    setFormType(m.type);
    setFormCountry(m.country);
    setFormReleaseYear(m.releaseYear);
    setFormDuration(m.duration);
    setFormRating(m.rating);
    setFormAgeRating(m.ageRating);
    setFormQuality(m.quality);
    setFormDirector(m.director);
    setFormCast(m.cast.join(', '));
    setFormGenres(m.genres);
    setIsModalOpen(true);
  };

  const handleDeleteMovie = (id: string, title: string) => {
    if (window.confirm(`Bạn có chắc chắn muốn xóa bộ phim "${title}" không?`)) {
      const updated = deleteMovie(id);
      setMovies(updated);
      showToast(`Đã xóa thành công phim "${title}"`, 'success');
    }
  };

  const handleResetDefault = () => {
    if (window.confirm('Khôi phục danh sách phim mẫu mặc định của CineStream? Mọi thay đổi thử nghiệm sẽ được làm mới.')) {
      const reset = resetMoviesToDefault();
      setMovies(reset);
      showToast('Đã khôi phục kho phim mẫu gốc thành công!', 'success');
    }
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      showToast('Vui lòng nhập tên phim', 'error');
      return;
    }

    const castArray = formCast.split(',').map(s => s.trim()).filter(Boolean);

    const movieData: Movie = {
      id: formId,
      title: formTitle.trim(),
      originalTitle: formOriginalTitle.trim() || formTitle.trim(),
      overview: formOverview.trim() || 'Nội dung phim đang được cập nhật.',
      poster: formPoster.trim() || 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
      backdrop: formBackdrop.trim() || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1600&auto=format&fit=crop&q=85',
      videoUrl: formVideoUrl.trim() || SAMPLE_VIDEOS.tearsOfSteel,
      type: formType,
      country: formCountry,
      releaseYear: formReleaseYear,
      duration: formDuration,
      rating: formRating,
      ageRating: formAgeRating,
      quality: formQuality,
      director: formDirector || 'Đang cập nhật',
      cast: castArray.length > 0 ? castArray : ['Đang cập nhật'],
      genres: formGenres.length > 0 ? formGenres : ['Hành Động'],
      views: editingMovie ? editingMovie.views : 50000,
      isTrending: editingMovie?.isTrending ?? true,
      isPopular: editingMovie?.isPopular ?? true,
      seasons: editingMovie?.seasons,
    };

    const updated = saveMovie(movieData);
    setMovies(updated);
    setIsModalOpen(false);
    showToast(editingMovie ? `Đã cập nhật phim "${movieData.title}"` : `Đã thêm phim mới "${movieData.title}" thành công!`, 'success');
  };

  const toggleGenre = (genre: string) => {
    if (formGenres.includes(genre)) {
      if (formGenres.length > 1) {
        setFormGenres(formGenres.filter(g => g !== genre));
      }
    } else {
      setFormGenres([...formGenres, genre]);
    }
  };

  // Filtered movies in table
  const displayedMovies = movies.filter(m => {
    if (filterType !== 'all' && m.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        m.title.toLowerCase().includes(q) ||
        m.originalTitle.toLowerCase().includes(q) ||
        m.director.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="min-h-screen bg-[#08090d] pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Khu Vực Quản Trị Hệ Thống (Admin CMS)</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white font-['Outfit'] tracking-tight">
            Quản Lý Danh Mục & Nguồn Phim
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleResetDefault}
            className="flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 transition-colors"
            title="Khôi phục thư viện phim mẫu"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Khôi phục mẫu</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-red-950/60"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Phim Mới</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-600/10 text-red-500 flex items-center justify-center shrink-0">
            <Film className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-neutral-400 font-medium">Tổng phim lẻ</span>
            <h3 className="text-2xl font-black text-white font-['Outfit']">{totalMoviesCount}</h3>
          </div>
        </div>

        <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center shrink-0">
            <Tv className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-neutral-400 font-medium">Phim bộ / Series</span>
            <h3 className="text-2xl font-black text-white font-['Outfit']">{totalSeriesCount}</h3>
          </div>
        </div>

        <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-neutral-400 font-medium">Tổng lượt xem</span>
            <h3 className="text-2xl font-black text-white font-['Outfit']">
              {(totalViewsCount / 1000000).toFixed(1)}M
            </h3>
          </div>
        </div>

        <div className="bg-neutral-900/70 border border-neutral-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center shrink-0">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-neutral-400 font-medium">Điểm TB</span>
            <h3 className="text-2xl font-black text-white font-['Outfit']">{avgRating} ⭐</h3>
          </div>
        </div>
      </div>

      {/* Table Filter & Search Controls */}
      <div className="bg-neutral-900/60 border border-neutral-800 rounded-3xl p-5 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center bg-neutral-800/80 border border-neutral-700 rounded-xl px-3.5 py-2 w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 mr-2" />
          <input
            type="text"
            placeholder="Tìm theo tên phim, đạo diễn..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="bg-transparent text-xs text-white placeholder-neutral-500 focus:outline-none w-full"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-neutral-400">Loại:</span>
          {['all', 'movie', 'series'].map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border ${
                filterType === t
                  ? 'bg-red-600 text-white border-red-500'
                  : 'bg-neutral-800 text-neutral-300 border-neutral-700 hover:text-white'
              }`}
            >
              {t === 'all' ? 'Tất cả' : t === 'movie' ? 'Phim lẻ' : 'Phim bộ'}
            </button>
          ))}
        </div>
      </div>

      {/* Movies Table */}
      <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-neutral-300">
            <thead className="bg-neutral-900/90 text-neutral-400 uppercase text-[10px] tracking-wider border-b border-neutral-800">
              <tr>
                <th className="py-4 px-6">Phim & Poster</th>
                <th className="py-4 px-4">Định dạng</th>
                <th className="py-4 px-4">Quốc gia</th>
                <th className="py-4 px-4">Năm</th>
                <th className="py-4 px-4">Thể loại</th>
                <th className="py-4 px-4">Đánh giá</th>
                <th className="py-4 px-4">Lượt xem</th>
                <th className="py-4 px-6 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {displayedMovies.map(movie => (
                <tr key={movie.id} className="hover:bg-neutral-800/40 transition-colors">
                  <td className="py-3 px-6">
                    <div className="flex items-center gap-3">
                      <img
                        src={movie.poster}
                        alt={movie.title}
                        className="w-10 h-14 object-cover rounded-lg border border-neutral-800 shrink-0"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="font-bold text-white truncate max-w-[200px]">
                          {movie.title}
                        </span>
                        <span className="text-[11px] text-neutral-500 italic truncate max-w-[200px]">
                          {movie.originalTitle}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        movie.type === 'movie'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}
                    >
                      {movie.type === 'movie' ? 'Phim lẻ' : 'Phim bộ'}
                    </span>
                  </td>
                  <td className="py-3 px-4">{movie.country}</td>
                  <td className="py-3 px-4">{movie.releaseYear}</td>
                  <td className="py-3 px-4">
                    <div className="flex flex-wrap gap-1 max-w-[180px]">
                      {movie.genres.slice(0, 2).map(g => (
                        <span key={g} className="bg-neutral-800 px-1.5 py-0.5 rounded text-[10px]">
                          {g}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-amber-400 font-semibold">★ {movie.rating.toFixed(1)}</span>
                  </td>
                  <td className="py-3 px-4 text-neutral-400">
                    {(movie.views || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-6 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => setPreviewMovie(movie)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors"
                        title="Xem trước"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleOpenEditModal(movie)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-blue-900/40 text-neutral-300 hover:text-blue-400 transition-colors"
                        title="Chỉnh sửa"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteMovie(movie.id, movie.title)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-950/40 text-neutral-300 hover:text-red-400 transition-colors"
                        title="Xóa phim"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Movie Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-3xl bg-[#0e1017] border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-5 right-5 text-neutral-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] mb-6">
              {editingMovie ? 'Chỉnh Sửa Thông Tin Phim' : 'Thêm Phim Mới Vào Nền Tảng'}
            </h2>

            <form onSubmit={handleSaveForm} className="flex flex-col gap-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Tên phim (Tiếng Việt)</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="Ví dụ: Kỷ Nguyên Mới"
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Tên gốc (Original Title)</label>
                  <input
                    type="text"
                    value={formOriginalTitle}
                    onChange={e => setFormOriginalTitle(e.target.value)}
                    placeholder="Ví dụ: The New Era"
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Định dạng</label>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as MovieType)}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  >
                    <option value="movie">Phim lẻ (Movie)</option>
                    <option value="series">Phim bộ (Series)</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Quốc gia</label>
                  <select
                    value={formCountry}
                    onChange={e => setFormCountry(e.target.value as any)}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  >
                    {COUNTRIES_LIST.filter(c => c !== 'Tất cả').map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Năm phát hành</label>
                  <input
                    type="number"
                    value={formReleaseYear}
                    onChange={e => setFormReleaseYear(parseInt(e.target.value, 10))}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Điểm đánh giá (0-10)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="10"
                    value={formRating}
                    onChange={e => setFormRating(parseFloat(e.target.value))}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Thời lượng / Số tập</label>
                  <input
                    type="text"
                    value={formDuration}
                    onChange={e => setFormDuration(e.target.value)}
                    placeholder="2 giờ 15 phút hoặc 16 tập"
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Độ tuổi</label>
                  <select
                    value={formAgeRating}
                    onChange={e => setFormAgeRating(e.target.value as any)}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  >
                    <option value="P">P (Mọi lứa tuổi)</option>
                    <option value="13+">13+</option>
                    <option value="16+">16+</option>
                    <option value="18+">18+</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Chất lượng hiển thị</label>
                  <select
                    value={formQuality}
                    onChange={e => setFormQuality(e.target.value as any)}
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-red-500"
                  >
                    <option value="4K Ultra HD">4K Ultra HD</option>
                    <option value="1080p Full HD">1080p Full HD</option>
                    <option value="HD">HD 720p</option>
                  </select>
                </div>
              </div>

              {/* Genres Multi-select Pills */}
              <div className="flex flex-col gap-2">
                <label className="font-semibold text-neutral-300">Thể loại phim (chọn nhiều)</label>
                <div className="flex flex-wrap gap-1.5">
                  {GENRES_LIST.filter(g => g !== 'Tất cả').map(genre => (
                    <button
                      key={genre}
                      type="button"
                      onClick={() => toggleGenre(genre)}
                      className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg border transition-colors ${
                        formGenres.includes(genre)
                          ? 'bg-red-600 text-white border-red-500'
                          : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      {genre}
                    </button>
                  ))}
                </div>
              </div>

              {/* URLs */}
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-neutral-300">Link Poster (Ảnh dọc 2:3)</label>
                <input
                  type="text"
                  value={formPoster}
                  onChange={e => setFormPoster(e.target.value)}
                  placeholder="https://..."
                  className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-neutral-300">Link Backdrop (Ảnh ngang 16:9)</label>
                <input
                  type="text"
                  value={formBackdrop}
                  onChange={e => setFormBackdrop(e.target.value)}
                  placeholder="https://..."
                  className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-semibold text-neutral-300">Nguồn video (link MP4 hoặc YouTube)</label>
                <input
                  type="text"
                  value={formVideoUrl}
                  onChange={e => setFormVideoUrl(e.target.value)}
                  placeholder="Dán link .mp4 hoặc link Chia sẻ YouTube"
                  className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500 font-mono text-[11px]"
                />
                <small className="text-[10px] text-neutral-500">Hỗ trợ link youtube.com/watch, youtu.be, Shorts và link nhúng.</small>
              </div>

              {/* Director & Cast */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Đạo diễn</label>
                  <input
                    type="text"
                    value={formDirector}
                    onChange={e => setFormDirector(e.target.value)}
                    placeholder="Tên đạo diễn"
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-semibold text-neutral-300">Diễn viên chính (phân cách bằng dấu phẩy)</label>
                  <input
                    type="text"
                    value={formCast}
                    onChange={e => setFormCast(e.target.value)}
                    placeholder="Diễn viên 1, Diễn viên 2"
                    className="bg-neutral-900 border border-neutral-800 text-white rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              {/* Synopsis */}
              <div className="flex flex-col gap-1">
                <label className="font-semibold text-neutral-300">Tóm tắt nội dung</label>
                <textarea
                  rows={3}
                  value={formOverview}
                  onChange={e => setFormOverview(e.target.value)}
                  placeholder="Cốt truyện tóm tắt..."
                  className="bg-neutral-900 border border-neutral-800 text-white rounded-xl p-3 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 hover:text-white"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-xl transition-all shadow-lg shadow-red-950/60"
                >
                  <Check className="w-4 h-4" />
                  <span>{editingMovie ? 'Cập nhật phim' : 'Lưu phim mới'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      <MovieDetailModal
        movie={previewMovie}
        onClose={() => setPreviewMovie(null)}
        onSelectMovie={setPreviewMovie}
      />
    </div>
  );
};
