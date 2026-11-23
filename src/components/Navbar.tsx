import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  Bell,
  User,
  Film,
  Tv,
  Heart,
  History,
  ShieldAlert,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GENRES_LIST, COUNTRIES_LIST } from '../data/movies';

export const Navbar: React.FC = () => {
  const { user, isAdmin, openAuthModal, logout, switchRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [genresDropdownOpen, setGenresDropdownOpen] = useState(false);
  const [countriesDropdownOpen, setCountriesDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Background scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setGenresDropdownOpen(false);
    setCountriesDropdownOpen(false);
  }, [location.pathname]);

  // Click outside to close profile dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProfileDropdownOpen(false);
        setGenresDropdownOpen(false);
        setCountriesDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  const navLinks = [
    { label: 'Trang chủ', path: '/' },
    { label: 'Phim lẻ', path: '/movies' },
    { label: 'Phim bộ', path: '/series' },
    { label: 'Mới & Phổ biến', path: '/trending' },
    { label: 'Danh sách của tôi', path: '/my-list' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
        isScrolled
          ? 'bg-[#08090d]/95 backdrop-blur-xl border-b border-neutral-800/80 shadow-2xl py-3'
          : 'bg-gradient-to-b from-[#08090d]/90 via-[#08090d]/40 to-transparent py-4 md:py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Logo & Main Nav */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-900/40 group-hover:scale-105 transition-transform duration-300">
                <Film className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white font-['Outfit'] flex items-center">
                  CINE<span className="text-red-500">STREAM</span>
                </span>
                <span className="text-[10px] tracking-widest uppercase text-neutral-400 font-semibold -mt-1 hidden sm:block">
                  Cinema Online
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
              {navLinks.map(link => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`transition-colors duration-200 hover:text-white ${
                      isActive ? 'text-red-500 font-semibold' : 'text-neutral-300'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {/* Thể loại Dropdown */}
              <div className="relative group" ref={dropdownRef}>
                <button
                  onClick={() => {
                    setGenresDropdownOpen(!genresDropdownOpen);
                    setCountriesDropdownOpen(false);
                  }}
                  className="flex items-center gap-1 text-neutral-300 hover:text-white transition-colors py-2"
                >
                  <span>Thể loại</span>
                  <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 duration-200" />
                </button>

                {genresDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-72 bg-[#0e1017]/95 backdrop-blur-xl border border-neutral-800 rounded-2xl p-4 shadow-2xl grid grid-cols-2 gap-2 animate-in fade-in duration-200">
                    {GENRES_LIST.filter(g => g !== 'Tất cả').map(genre => (
                      <button
                        key={genre}
                        onClick={() => {
                          navigate(`/search?genre=${encodeURIComponent(genre)}`);
                          setGenresDropdownOpen(false);
                        }}
                        className="text-left text-xs text-neutral-300 hover:text-red-400 hover:bg-neutral-800/60 p-2 rounded-lg transition-colors"
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quốc gia Dropdown */}
              <div className="relative group">
                <button
                  onClick={() => {
                    setCountriesDropdownOpen(!countriesDropdownOpen);
                    setGenresDropdownOpen(false);
                  }}
                  className="flex items-center gap-1 text-neutral-300 hover:text-white transition-colors py-2"
                >
                  <span>Quốc gia</span>
                  <ChevronDown className="w-4 h-4 transition-transform group-hover:rotate-180 duration-200" />
                </button>

                {countriesDropdownOpen && (
                  <div className="absolute top-full left-0 mt-2 w-48 bg-[#0e1017]/95 backdrop-blur-xl border border-neutral-800 rounded-2xl p-3 shadow-2xl flex flex-col gap-1 animate-in fade-in duration-200">
                    {COUNTRIES_LIST.filter(c => c !== 'Tất cả').map(country => (
                      <button
                        key={country}
                        onClick={() => {
                          navigate(`/search?country=${encodeURIComponent(country)}`);
                          setCountriesDropdownOpen(false);
                        }}
                        className="text-left text-xs text-neutral-300 hover:text-red-400 hover:bg-neutral-800/60 p-2 rounded-lg transition-colors"
                      >
                        {country}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Search Toggle / Input */}
            <div className="relative">
              {searchOpen ? (
                <form
                  onSubmit={handleSearchSubmit}
                  className="flex items-center bg-neutral-900/90 border border-neutral-700/80 rounded-full px-3 py-1.5 focus-within:border-red-500/80 transition-all duration-300 shadow-lg"
                >
                  <Search className="w-4 h-4 text-neutral-400 mr-2" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Tìm tên phim, diễn viên..."
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    autoFocus
                    className="bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none w-36 sm:w-56"
                  />
                  <button
                    type="button"
                    onClick={() => setSearchOpen(false)}
                    className="text-neutral-400 hover:text-white ml-1 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  aria-label="Tìm kiếm phim"
                  className="p-2 text-neutral-300 hover:text-white hover:bg-neutral-800/60 rounded-full transition-colors"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Admin Badge shortcut (Always accessible for easy testing) */}
            <Link
              to="/admin"
              className={`hidden md:flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                isAdmin
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                  : 'bg-neutral-800/60 text-neutral-300 border-neutral-700/60 hover:text-white hover:border-neutral-500'
              }`}
              title="Khu vực quản lý phim (Admin CMS)"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>{isAdmin ? 'Admin' : 'Quản trị'}</span>
            </Link>

            {/* Notification Bell (sample notification popup) */}
            <button
              onClick={() => navigate('/trending')}
              aria-label="Thông báo phim mới"
              className="relative p-2 text-neutral-300 hover:text-white hover:bg-neutral-800/60 rounded-full transition-colors hidden sm:block"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>

            {/* Profile Avatar / Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                  className="flex items-center gap-2 p-1 rounded-full hover:ring-2 hover:ring-red-500/50 transition-all"
                  aria-label="Hồ sơ người dùng"
                >
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover border border-neutral-700"
                  />
                  <ChevronDown className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-3 w-64 bg-[#0e1017]/95 backdrop-blur-2xl border border-neutral-800 rounded-2xl p-4 shadow-2xl flex flex-col gap-3 animate-in fade-in duration-200 z-50">
                    <div className="flex items-center gap-3 pb-3 border-b border-neutral-800">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border-2 border-red-500/40"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-sm font-semibold text-white truncate">{user.name}</span>
                        <span className="text-[11px] text-amber-400 font-medium">{user.membership}</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 text-xs">
                      <Link
                        to="/profile"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/70 transition-colors"
                      >
                        <User className="w-4 h-4 text-neutral-400" />
                        <span>Tài khoản của tôi</span>
                      </Link>
                      <Link
                        to="/my-list"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/70 transition-colors"
                      >
                        <Heart className="w-4 h-4 text-red-400" />
                        <span>Danh sách yêu thích</span>
                      </Link>
                      <Link
                        to="/history"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg text-neutral-300 hover:text-white hover:bg-neutral-800/70 transition-colors"
                      >
                        <History className="w-4 h-4 text-neutral-400" />
                        <span>Lịch sử xem</span>
                      </Link>
                      <Link
                        to="/admin"
                        onClick={() => setProfileDropdownOpen(false)}
                        className="flex items-center gap-2.5 p-2 rounded-lg text-amber-400 hover:bg-amber-500/10 transition-colors font-medium"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Quản lý phim (Admin)</span>
                      </Link>
                    </div>

                    {/* Quick Role Switcher for demonstration */}
                    <div className="pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-400 px-1">
                      <span>Chế độ:</span>
                      <button
                        onClick={() => switchRole(isAdmin ? 'user' : 'admin')}
                        className="text-red-400 hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Sparkles className="w-3 h-3" />
                        {isAdmin ? 'Đổi sang User' : 'Đổi sang Admin'}
                      </button>
                    </div>

                    <button
                      onClick={() => {
                        logout();
                        setProfileDropdownOpen(false);
                      }}
                      className="flex items-center justify-center gap-2 w-full mt-1 p-2 rounded-xl text-xs font-semibold bg-neutral-800/60 hover:bg-red-950/40 text-neutral-300 hover:text-red-400 border border-neutral-700/50 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={openAuthModal}
                className="bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-full transition-all duration-300 shadow-lg shadow-red-900/30"
              >
                Đăng nhập
              </button>
            )}

            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-300 hover:text-white lg:hidden rounded-lg hover:bg-neutral-800"
              aria-label="Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#08090d]/98 border-b border-neutral-800 px-6 py-6 flex flex-col gap-4 animate-in slide-in-from-top-4 duration-300">
          <div className="flex flex-col gap-2">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className="text-base font-medium text-neutral-200 hover:text-red-400 py-2 border-b border-neutral-800/50"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <span className="text-xs uppercase tracking-wider text-neutral-500 font-semibold">Thể loại nổi bật</span>
            <div className="flex flex-wrap gap-2">
              {['Hành Động', 'Kinh Dị', 'Tình Cảm', 'Anime', 'Viễn Tưởng', 'Cổ Trang'].map(g => (
                <button
                  key={g}
                  onClick={() => navigate(`/search?genre=${encodeURIComponent(g)}`)}
                  className="text-xs bg-neutral-800/70 hover:bg-neutral-700 text-neutral-300 px-3 py-1.5 rounded-lg"
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-neutral-800">
            <Link
              to="/admin"
              className="flex items-center gap-2 text-sm font-medium text-amber-400"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Khu vực Quản trị Admin</span>
            </Link>
            {user ? (
              <button
                onClick={logout}
                className="text-xs text-red-400 font-medium hover:underline"
              >
                Đăng xuất
              </button>
            ) : (
              <button
                onClick={openAuthModal}
                className="text-xs bg-red-600 text-white px-4 py-1.5 rounded-full"
              >
                Đăng nhập
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
