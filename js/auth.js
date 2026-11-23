/**
 * CINESTREAM - HỆ THỐNG XÁC THỰC NGƯỜI DÙNG & PHÂN QUYỀN (AUTH JS)
 * Kết nối Trực tiếp Backend SQLite Database qua REST API
 */

window.CineAuth = {
  /**
   * Lấy thông tin người dùng đang đăng nhập (từ localStorage hoặc sessionStorage)
   */
  getUser() {
    const raw = localStorage.getItem('cinestream_current_user') || sessionStorage.getItem('cinestream_current_user');
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('cinestream_auth_token') || sessionStorage.getItem('cinestream_auth_token') || null;
  },

  isLoggedIn() {
    return Boolean(this.getUser());
  },

  isAdmin() {
    const u = this.getUser();
    return u && u.role === 'admin';
  },

  /**
   * Đăng nhập tài khoản qua API Backend
   */
  async login(identifier, password, remember = true) {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), password })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Tài khoản hoặc mật khẩu không chính xác.');
      }

      // Xóa bộ nhớ cũ
      localStorage.removeItem('cinestream_current_user');
      sessionStorage.removeItem('cinestream_current_user');
      localStorage.removeItem('cinestream_auth_token');
      sessionStorage.removeItem('cinestream_auth_token');

      // Lưu đồng bộ cả localStorage và sessionStorage để duy trì phiên tuyệt đối
      const userJson = JSON.stringify(data.user);
      localStorage.setItem('cinestream_current_user', userJson);
      sessionStorage.setItem('cinestream_current_user', userJson);
      localStorage.setItem('cinestream_auth_token', data.token);
      sessionStorage.setItem('cinestream_auth_token', data.token);

      this.updateNavUI();
      return { success: true, user: data.user, token: data.token };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Đăng ký tài khoản mới qua API Backend
   */
  async register(name, email, password) {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Đăng ký tài khoản không thành công.');
      }

      const userJson = JSON.stringify(data.user);
      localStorage.setItem('cinestream_current_user', userJson);
      sessionStorage.setItem('cinestream_current_user', userJson);
      localStorage.setItem('cinestream_auth_token', data.token);
      sessionStorage.setItem('cinestream_auth_token', data.token);
      this.updateNavUI();
      return { success: true, user: data.user };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Quên mật khẩu: Gửi yêu cầu sinh mã xác thực OTP
   */
  async forgotPassword(email) {
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Không thể tạo yêu cầu khôi phục mật khẩu.');
      }
      return { success: true, data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Xác nhận mã OTP và đặt mật khẩu mới
   */
  async resetPassword(email, code, newPassword) {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          code: code.trim(),
          newPassword
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Đặt lại mật khẩu thất bại.');
      }
      return { success: true, message: data.message };
    } catch (err) {
      return { success: false, error: err.message };
    }
  },

  /**
   * Xóa toàn bộ phiên đăng nhập hiện tại
   */
  clearSession() {
    localStorage.removeItem('cinestream_current_user');
    sessionStorage.removeItem('cinestream_current_user');
    localStorage.removeItem('cinestream_auth_token');
    sessionStorage.removeItem('cinestream_auth_token');
    document.documentElement.classList.remove('user-logged-in');
  },

  /**
   * Đăng xuất tài khoản: Xóa toàn bộ phiên và điều hướng về trang đăng nhập
   */
  logout() {
    this.clearSession();

    // Đóng toàn bộ dropdown đang mở
    const dropdowns = document.querySelectorAll('.dropdown-menu');
    dropdowns.forEach(d => d.classList.remove('show'));

    this.updateNavUI();
    window.showToast?.('Đã đăng xuất tài khoản thành công', 'info');

    // Luôn điều hướng về login.html để yêu cầu tài khoản và mật khẩu khi muốn đăng nhập lại
    setTimeout(() => {
      window.location.href = 'login.html';
    }, 200);
  },

  /**
   * Chuyển sang tài khoản khác: Xóa phiên cũ và mở trang đăng nhập
   */
  switchAccount(redirectTarget = '') {
    this.clearSession();

    const dropdowns = document.querySelectorAll('.dropdown-menu');
    dropdowns.forEach(d => d.classList.remove('show'));

    this.updateNavUI();
    const redirect = redirectTarget || window.location.pathname.split('/').pop() || 'index.html';
    window.location.href = `login.html?switch=true&redirect=${encodeURIComponent(redirect)}`;
  },

  updateProfile(name, email) {
    const u = this.getUser();
    if (u) {
      u.name = name;
      u.email = email;
      const storage = localStorage.getItem('cinestream_current_user') ? localStorage : sessionStorage;
      storage.setItem('cinestream_current_user', JSON.stringify(u));
      this.updateNavUI();
      window.showToast?.('Cập nhật hồ sơ thành công!', 'success');
    }
  },

  /**
   * Cập nhật giao diện thanh điều hướng (Navbar) theo trạng thái đăng nhập
   */
  updateNavUI() {
    const user = this.getUser();
    const avatarImg = document.getElementById('navUserAvatar');
    const profileName = document.getElementById('dropdownUserName');
    const displayName = document.getElementById('navUserDisplayName');
    const profileRole = document.getElementById('dropdownUserRole');
    const adminBadge = document.getElementById('navAdminLink');
    const userAvatarBtn = document.getElementById('userAvatarBtn');
    const userNavContainer = document.getElementById('userNavContainer');
    let navLoginBtn = document.getElementById('navLoginBtn');

    const dropdownAdminLink = document.getElementById('dropdownAdminLink');
    if (dropdownAdminLink) {
      dropdownAdminLink.style.display = (user && user.role === 'admin') ? 'block' : 'none';
    }

    // Ẩn vĩnh viễn nút admin trên thanh điều hướng theo yêu cầu người dùng
    if (adminBadge) {
      adminBadge.style.display = 'none';
    }

    if (user) {
      // Đánh dấu trạng thái toàn trang
      document.documentElement.classList.add('user-logged-in');

      // Đã đăng nhập: Hiện avatar, tên hiển thị & dropdown
      if (avatarImg) {
        avatarImg.src = user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
      }
      if (displayName) {
        displayName.textContent = user.name || 'An Tran';
      }
      if (profileName) {
        profileName.textContent = user.name || 'An Tran';
      }
      if (profileRole) {
        profileRole.textContent = user.role === 'admin' ? 'Quản Trị Viên (Admin)' : (user.membership || 'VIP 4K Ultra HD');
      }
      if (userAvatarBtn) {
        userAvatarBtn.style.display = 'flex';
      }
      if (userNavContainer) {
        userNavContainer.style.display = 'block';
      }
      if (navLoginBtn) {
        navLoginBtn.style.display = 'none';
      }
    } else {
      // Đánh dấu trạng thái chưa đăng nhập
      document.documentElement.classList.remove('user-logged-in');

      // Chưa đăng nhập: Ẩn menu avatar, đóng dropdown, hiện nút "Đăng nhập"
      if (userAvatarBtn) userAvatarBtn.style.display = 'none';
      if (userNavContainer) userNavContainer.style.display = 'none';

      const userDropdown = document.getElementById('userDropdown');
      if (userDropdown) userDropdown.classList.remove('show');

      if (!navLoginBtn && (userNavContainer?.parentElement || userAvatarBtn?.parentElement)) {
        const parent = userNavContainer?.parentElement || userAvatarBtn?.parentElement;
        navLoginBtn = document.createElement('a');
        navLoginBtn.id = 'navLoginBtn';
        navLoginBtn.href = 'login.html';
        navLoginBtn.className = 'nav-login-btn';
        navLoginBtn.innerHTML = `<span>Đăng nhập</span>`;
        parent.appendChild(navLoginBtn);
      } else if (navLoginBtn) {
        navLoginBtn.style.display = 'inline-flex';
      }
    }

    // Hiển thị toast thông báo đăng nhập nếu vừa điều hướng từ login.html
    try {
      const welcomeMsg = sessionStorage.getItem('cinestream_welcome_toast');
      if (welcomeMsg) {
        sessionStorage.removeItem('cinestream_welcome_toast');
        setTimeout(() => {
          window.showToast?.(welcomeMsg, 'success');
        }, 150);
      }
    } catch (e) {}
  }
};

// Global Toast helper
window.showToast = function(message, type = 'success') {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span style="font-size: 16px;">${type === 'success' ? '✓' : type === 'error' ? '⚠️' : 'ℹ️'}</span>
    <span style="font-weight: 500;">${message}</span>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-10px) scale(0.95)';
    toast.style.transition = 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
};

// Universal Init Helper (Runs both immediately if DOM ready, and on DOMContentLoaded)
function initAuthSystem() {
  window.CineAuth.updateNavUI();

  // Smart Login Button - preserves current page return URL
  const navLoginBtn = document.getElementById('navLoginBtn');
  if (navLoginBtn && !navLoginBtn.dataset.bound) {
    navLoginBtn.dataset.bound = 'true';
    navLoginBtn.addEventListener('click', (e) => {
      e.preventDefault();
      const current = window.location.pathname.split('/').pop() || 'index.html';
      const search = window.location.search || '';
      window.location.href = `login.html?redirect=${encodeURIComponent(current + search)}`;
    });
  }

  const userAvatarBtn = document.getElementById('userAvatarBtn');
  const userDropdown = document.getElementById('userDropdown');
  if (userAvatarBtn && userDropdown && !userAvatarBtn.dataset.bound) {
    userAvatarBtn.dataset.bound = 'true';
    userAvatarBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      userDropdown.classList.toggle('show');
    });
    document.addEventListener('click', (e) => {
      if (!userDropdown.contains(e.target)) {
        userDropdown.classList.remove('show');
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthSystem);
} else {
  initAuthSystem();
}
