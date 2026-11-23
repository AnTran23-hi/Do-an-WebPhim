import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Home, Search } from 'lucide-react';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#08090d] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-neutral-900/80 border border-neutral-800 rounded-3xl p-8 sm:p-10 text-center flex flex-col items-center gap-5 shadow-2xl backdrop-blur-xl">
        <div className="relative">
          <div className="w-20 h-20 rounded-3xl bg-red-950/40 border border-red-500/40 flex items-center justify-center text-red-500 shadow-xl shadow-red-950/50">
            <Film className="w-10 h-10" />
          </div>
          <span className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full text-xs font-black bg-red-600 text-white shadow-md">
            404
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl sm:text-3xl font-black text-white font-['Outfit']">
            Lạc Vào Vùng Trống
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 mt-1 leading-relaxed">
            Trang bạn đang tìm kiếm không tồn tại hoặc cuộn phim đã bị ngắt kết nối.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full mt-2">
          <Link
            to="/"
            className="flex items-center justify-center gap-2 w-full bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-lg shadow-red-950/60"
          >
            <Home className="w-4 h-4" />
            <span>Về Trang Chủ</span>
          </Link>
          <Link
            to="/search"
            className="flex items-center justify-center gap-2 w-full bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-semibold text-xs py-3 rounded-xl border border-neutral-700 transition-colors"
          >
            <Search className="w-4 h-4" />
            <span>Tìm Kiếm Phim</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
