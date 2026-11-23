import React, { useState } from 'react';
import { X, Film, Mail, Lock, User, ShieldAlert, Sparkles, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export const AuthModal: React.FC = () => {
  const { isAuthModalOpen, closeAuthModal, login } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  if (!isAuthModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'signup' && !name.trim()) {
      showToast('Vui lòng nhập họ và tên của bạn', 'error');
      return;
    }
    if (!email.trim() || !password.trim()) {
      showToast('Vui lòng điền đầy đủ email và mật khẩu', 'error');
      return;
    }

    login(email, tab === 'signup' ? name : undefined, false);
    showToast(
      tab === 'signup' ? 'Đăng ký tài khoản CineStream thành công!' : 'Đăng nhập thành công!',
      'success'
    );
  };

  const handleDemoUser = () => {
    login('user.demo@cinestream.vn', 'Khách VIP CineStream', false);
    showToast('Đã đăng nhập thành công với tài khoản Người dùng!', 'success');
  };

  const handleDemoAdmin = () => {
    login('admin@cinestream.vn', 'Quản Trị Viên (Admin)', true);
    showToast('Đã đăng nhập thành công với quyền Quản trị viên!', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      {/* Backdrop */}
      <div className="fixed inset-0 -z-10" onClick={closeAuthModal} />

      <div className="relative w-full max-w-md bg-[#0e1017] border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden flex flex-col gap-6">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-5 right-5 text-neutral-400 hover:text-white p-1 rounded-full hover:bg-neutral-800 transition-colors"
          aria-label="Đóng"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 via-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-red-950/50">
            <Film className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white font-['Outfit']">
            CINE<span className="text-red-500">STREAM</span>
          </h3>
          <p className="text-xs text-neutral-400">
            {tab === 'signin' ? 'Đăng nhập để tiếp tục xem phim yêu thích' : 'Tạo tài khoản để trải nghiệm chất lượng 4K'}
          </p>
        </div>

        {/* Quick Demo Login Helpers */}
        <div className="flex flex-col gap-2 p-3 rounded-2xl bg-neutral-900/80 border border-neutral-800">
          <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider text-center">
            Đăng nhập nhanh thử nghiệm (Demo)
          </span>
          <div className="grid grid-cols-2 gap-2 mt-1">
            <button
              onClick={handleDemoUser}
              type="button"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-200 hover:text-white border border-neutral-700 transition-colors"
            >
              <User className="w-3.5 h-3.5 text-blue-400" />
              <span>Người dùng VIP</span>
            </button>
            <button
              onClick={handleDemoAdmin}
              type="button"
              className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-xs font-semibold text-amber-400 border border-amber-500/30 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              <span>Quản trị viên</span>
            </button>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex rounded-xl bg-neutral-900 p-1 border border-neutral-800">
          <button
            onClick={() => setTab('signin')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              tab === 'signin' ? 'bg-red-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Đăng nhập
          </button>
          <button
            onClick={() => setTab('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              tab === 'signup' ? 'bg-red-600 text-white shadow-md' : 'text-neutral-400 hover:text-white'
            }`}
          >
            Đăng ký tài khoản
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {tab === 'signup' && (
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-neutral-300">Họ và tên</label>
              <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-red-500/70 transition-colors">
                <User className="w-4 h-4 text-neutral-500 mr-2.5" />
                <input
                  type="text"
                  placeholder="Ví dụ: Nguyễn Văn A"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none w-full"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-neutral-300">Địa chỉ Email</label>
            <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-red-500/70 transition-colors">
              <Mail className="w-4 h-4 text-neutral-500 mr-2.5" />
              <input
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none w-full"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-neutral-300">Mật khẩu</label>
              {tab === 'signin' && (
                <button
                  type="button"
                  onClick={() => showToast('Vui lòng sử dụng tính năng Đăng nhập nhanh Demo', 'info')}
                  className="text-[11px] text-red-400 hover:underline"
                >
                  Quên mật khẩu?
                </button>
              )}
            </div>
            <div className="flex items-center bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 focus-within:border-red-500/70 transition-colors">
              <Lock className="w-4 h-4 text-neutral-500 mr-2.5" />
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-transparent text-sm text-white placeholder-neutral-500 focus:outline-none w-full"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-lg shadow-red-950/60 mt-2"
          >
            {tab === 'signin' ? 'Đăng nhập ngay' : 'Đăng ký tài khoản'}
          </button>
        </form>

        <p className="text-[11px] text-neutral-500 text-center leading-relaxed">
          Bằng việc tiếp tục, bạn đồng ý với Điều khoản Dịch vụ và Chính sách Quyền riêng tư của CineStream.
        </p>
      </div>
    </div>
  );
};
