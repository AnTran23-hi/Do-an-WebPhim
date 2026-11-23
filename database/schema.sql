-- ========================================================
-- CINESTREAM - HỆ THỐNG CƠ SỞ DỮ LIỆU SQL NỀN TẢNG XEM PHIM
-- ========================================================

-- 1. BẢNG NGƯỜI DÙNG (USERS)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT CHECK (role IN ('user', 'admin')) DEFAULT 'user',
  membership TEXT DEFAULT 'VIP 4K Ultra HD',
  avatar TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. BẢNG PHIM & NỘI DUNG STREAMING (MOVIES)
CREATE TABLE IF NOT EXISTS movies (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  original_title TEXT,
  overview TEXT,
  poster TEXT,
  backdrop TEXT,
  video_url TEXT NOT NULL,
  trailer_url TEXT,
  type TEXT CHECK (type IN ('movie', 'series')) NOT NULL,
  country TEXT NOT NULL,
  release_year INTEGER NOT NULL,
  duration TEXT NOT NULL,
  rating REAL DEFAULT 8.0,
  age_rating TEXT DEFAULT '16+',
  quality TEXT DEFAULT '4K Ultra HD',
  director TEXT,
  cast_members TEXT, -- Lưu dạng chuỗi JSON hoặc phân cách bằng dấu phẩy
  genres TEXT,       -- Lưu dạng chuỗi JSON hoặc phân cách bằng dấu phẩy
  views INTEGER DEFAULT 0,
  is_trending INTEGER DEFAULT 0,
  is_featured INTEGER DEFAULT 0,
  is_popular INTEGER DEFAULT 0,
  featured_tag TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. BẢNG MÙA PHIM (SEASONS - Dành cho Phim bộ)
CREATE TABLE IF NOT EXISTS seasons (
  id TEXT PRIMARY KEY,
  movie_id TEXT NOT NULL,
  season_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- 4. BẢNG TẬP PHIM (EPISODES - Dành cho Phim bộ)
CREATE TABLE IF NOT EXISTS episodes (
  id TEXT PRIMARY KEY,
  movie_id TEXT NOT NULL,
  season_number INTEGER NOT NULL,
  episode_number INTEGER NOT NULL,
  title TEXT NOT NULL,
  overview TEXT,
  thumbnail TEXT,
  duration TEXT NOT NULL,
  video_url TEXT NOT NULL,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- 5. BẢNG DANH SÁCH YÊU THÍCH (WATCHLIST)
CREATE TABLE IF NOT EXISTS watchlist (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  movie_id TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, movie_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- 6. BẢNG LỊCH SỬ XEM (WATCH_HISTORY)
CREATE TABLE IF NOT EXISTS watch_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  movie_id TEXT NOT NULL,
  watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- 7. BẢNG TIẾN TRÌNH XEM (WATCH_PROGRESS - TIẾP TỤC XEM)
CREATE TABLE IF NOT EXISTS watch_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  movie_id TEXT NOT NULL,
  season_number INTEGER DEFAULT 1,
  episode_number INTEGER DEFAULT 1,
  current_time INTEGER DEFAULT 0,
  duration INTEGER DEFAULT 0,
  progress_percent INTEGER DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, movie_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- ========================================================
-- DỮ LIỆU KHỞI TẠO BAN ĐẦU (SEED DATA)
-- ========================================================

-- TÀI KHOẢN MẪU
INSERT OR REPLACE INTO users (id, name, email, password, role, membership, avatar) VALUES
('user_vietnam_01', 'An Tran', 'antran@cinestream.vn', '123456', 'user', 'VIP 4K Ultra HD', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80'),
('admin_01', 'Quản Trị Viên (Admin)', 'admin@cinestream.vn', 'admin123', 'admin', 'VIP 4K Ultra HD', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80');

-- DANH SÁCH YÊU THÍCH MẪU
INSERT OR REPLACE INTO watchlist (id, user_id, movie_id) VALUES
('wl_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh');

-- TIẾN TRÌNH XEM TIẾP MẪU
INSERT OR REPLACE INTO watch_progress (id, user_id, movie_id, season_number, episode_number, current_time, duration, progress_percent) VALUES
('prog_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh', 1, 1, 620, 2700, 23);

-- LỊCH SỬ XEM MẪU
INSERT OR REPLACE INTO watch_history (id, user_id, movie_id) VALUES
('his_1', 'user_vietnam_01', 'trai-tim-cua-ke-ky-sinh');

-- ========================================================
-- 8. BẢNG BÌNH LUẬN & ĐÁNH GIÁ (COMMENTS & REVIEWS)
-- ========================================================
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  movie_id TEXT NOT NULL,
  user_name TEXT NOT NULL,
  user_avatar TEXT,
  rating INTEGER DEFAULT 10,
  content TEXT NOT NULL,
  likes INTEGER DEFAULT 0,
  episode_number INTEGER,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- 9. BẢNG ĐÁNH GIÁ SAO (RATINGS)
CREATE TABLE IF NOT EXISTS ratings (
  id TEXT PRIMARY KEY,
  movie_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  score REAL NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(movie_id, user_id),
  FOREIGN KEY (movie_id) REFERENCES movies(id) ON DELETE CASCADE
);

-- SEED BÌNH LUẬN MẪU
INSERT OR REPLACE INTO comments (id, movie_id, user_name, user_avatar, rating, content, likes, episode_number) VALUES
('cmt_tn_1', 'tien-nghich', 'Trần Bá Vương', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80', 10, 'Phim Tiên Nghịch đỉnh thật sự! Kỹ xảo 3D đẹp mắt, Vương Lâm sát phạt quyết đoán đúng nguyên tác Nhĩ Căn.', 14, 163),
('cmt_tn_2', 'tien-nghich', 'Tu Tiên Giả', 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=100&auto=format&fit=crop&q=80', 10, 'Server VIP 1080p chạy siêu mượt không giật lag tí nào, web xịn như MotChill!', 8, 162),
('cmt_para_1', 'trai-tim-cua-ke-ky-sinh', 'Kim Thùy Chi', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80', 9, 'Tập 1 cuốn quá, diễn xuất của Park Seo-joon xuất thần, nhạc nền hồi hộp rợn gáy.', 19, 1),
('cmt_vcct_1', 'van-co-chi-ton', 'Lý Vân Tiêu', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80', 10, 'Main thông minh cơ trí, âm thanh vòm nghe cực đã. Mong web ra tập mới nhanh!', 5, 29);

