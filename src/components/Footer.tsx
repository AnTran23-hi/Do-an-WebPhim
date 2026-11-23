import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Shield, Heart, Globe, Play } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#050608] text-neutral-400 text-sm border-t border-neutral-900 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand Info */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="text-xl font-black text-white font-['Outfit']">
                CINE<span className="text-red-500">STREAM</span>
              </span>
            </Link>
            <p className="text-neutral-400 text-xs leading-relaxed max-w-sm">
              CineStream là nền tảng xem phim trực tuyến hiện đại với chất lượng hình ảnh 4K HDR và âm thanh chuẩn rạp. Trải nghiệm không gian điện ảnh không giới hạn trên mọi thiết bị.
            </p>
            <div className="flex items-center gap-4 text-xs text-neutral-500 pt-2">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-red-500" />
                Nội dung có bản quyền
              </span>
              <span className="flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-blue-400" />
                Hỗ trợ đa nền tảng
              </span>
            </div>
          </div>

          {/* Column 1: Khám Phá */}
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">Khám Phá</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to="/movies" className="hover:text-red-400 transition-colors">Phim lẻ điện ảnh</Link></li>
              <li><Link to="/series" className="hover:text-red-400 transition-colors">Phim bộ đặc sắc</Link></li>
              <li><Link to="/trending" className="hover:text-red-400 transition-colors">Mới & Thịnh hành</Link></li>
              <li><Link to="/search?genre=Anime" className="hover:text-red-400 transition-colors">Anime Nhật Bản</Link></li>
              <li><Link to="/search?country=Việt Nam" className="hover:text-red-400 transition-colors">Điện ảnh Việt Nam</Link></li>
            </ul>
          </div>

          {/* Column 2: Tính Năng */}
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">Tính Năng</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link to="/my-list" className="hover:text-red-400 transition-colors">Danh sách xem sau</Link></li>
              <li><Link to="/history" className="hover:text-red-400 transition-colors">Lịch sử xem phim</Link></li>
              <li><Link to="/profile" className="hover:text-red-400 transition-colors">Quản lý hồ sơ</Link></li>
              <li><Link to="/admin" className="hover:text-amber-400 transition-colors font-medium">Bảng điều khiển Admin</Link></li>
              <li><span className="text-neutral-600">Ứng dụng Smart TV (Sắp ra mắt)</span></li>
            </ul>
          </div>

          {/* Column 3: Hỗ Trợ & Pháp Lý */}
          <div className="flex flex-col gap-3">
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase">Hỗ Trợ</h4>
            <ul className="flex flex-col gap-2 text-xs">
              <li><span className="hover:text-white cursor-pointer">Trung tâm trợ giúp</span></li>
              <li><span className="hover:text-white cursor-pointer">Điều khoản dịch vụ</span></li>
              <li><span className="hover:text-white cursor-pointer">Chính sách quyền riêng tư</span></li>
              <li><span className="hover:text-white cursor-pointer">Liên hệ bản quyền</span></li>
              <li><span className="hover:text-white cursor-pointer">Kiểm tra đường truyền</span></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-neutral-900 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>© 2026 CineStream Inc. Thiết kế & phát triển cho trải nghiệm streaming chuẩn điện ảnh.</p>
          <div className="flex items-center gap-2">
            <span>Được phát triển với</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>và công nghệ streaming hiện đại</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
