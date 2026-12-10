import express from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  getAllMovies,
  getMovieById,
  saveMovie,
  saveMovieWithEpisodesAndSources,
  deleteMovie,
  resetDatabase,
  getWatchlist,
  toggleWatchlist,
  getWatchHistory,
  clearHistory,
  getWatchProgressMap,
  saveWatchProgress,
  getVideoSources,
  saveVideoSource,
  deleteVideoSource,
  updateSourceStatus,
  getMovieComments,
  addMovieComment,
  likeComment,
  rateMovie,
  getLeaderboard,
  authenticateUser,
  registerUser,
  initiatePasswordReset,
  completePasswordReset,
  getUserById,
} from './database/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Enable gzip/deflate response compression for fast payloads
app.use(compression());
app.use(cors());
app.use(express.json());

// In-memory caching for high performance API responses
let moviesCache = null;
let moviesCacheTime = 0;
const CACHE_TTL_MS = 30 * 1000; // 30 seconds TTL

function getCachedMovies() {
  const now = Date.now();
  if (moviesCache && (now - moviesCacheTime < CACHE_TTL_MS)) {
    return moviesCache;
  }
  moviesCache = getAllMovies();
  moviesCacheTime = now;
  return moviesCache;
}

function clearMoviesCache() {
  moviesCache = null;
}

// Serve static frontend files (HTML, CSS, JS, assets) with fresh delivery
app.use(express.static(__dirname, {
  etag: true,
  setHeaders: (res, filePath) => {
    // Keep HTML, JS and CSS always fresh to avoid stale client scripts
    if (filePath.endsWith('.html') || filePath.endsWith('.js') || filePath.endsWith('.css')) {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

// --- API ENDPOINTS (SQL BACKEND) ---

// 1. Movies List (Cached in-memory)
app.get('/api/movies', (req, res) => {
  try {
    const movies = getCachedMovies();
    res.json(movies);
  } catch (error) {
    console.error('Error fetching movies:', error);
    res.status(500).json({ error: 'Lỗi tải danh sách phim từ SQL' });
  }
});

// 2. Movie Detail by ID
app.get('/api/movies/:id', (req, res) => {
  try {
    const movie = getMovieById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Không tìm thấy phim' });
    }
    res.json(movie);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi truy vấn phim từ SQL' });
  }
});

// 3. Save / Update Movie (Admin)
app.post('/api/movies', (req, res) => {
  try {
    const saved = saveMovie(req.body);
    clearMoviesCache();
    res.json(saved);
  } catch (error) {
    console.error('Error saving movie:', error);
    res.status(500).json({ error: 'Lỗi lưu phim vào cơ sở dữ liệu SQL' });
  }
});

// 4. Delete Movie (Admin)
app.delete('/api/movies/:id', (req, res) => {
  try {
    deleteMovie(req.params.id);
    clearMoviesCache();
    res.json({ success: true, message: 'Đã xóa phim thành công' });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi xóa phim khỏi SQL' });
  }
});

// 5. Reset Database to Default Seed
app.post('/api/movies/reset', (req, res) => {
  try {
    const movies = resetDatabase();
    clearMoviesCache();
    res.json({ success: true, movies });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi làm mới cơ sở dữ liệu SQL' });
  }
});

// 6. Video Sources for a Movie / Episode
app.get('/api/movies/:id/sources', (req, res) => {
  try {
    const epNum = req.query.ep ? parseInt(req.query.ep, 10) : 1;
    const sources = getVideoSources(req.params.id, epNum);
    res.json(sources);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy danh sách nguồn phát' });
  }
});

app.post('/api/movies/:id/sources', (req, res) => {
  try {
    const sourceData = {
      ...req.body,
      movieId: req.params.id,
    };
    saveVideoSource(sourceData);
    const updated = getVideoSources(req.params.id, sourceData.episodeNumber || 1);
    res.json({ success: true, sources: updated });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lưu nguồn phát' });
  }
});

app.delete('/api/sources/:id', (req, res) => {
  try {
    deleteVideoSource(req.params.id);
    res.json({ success: true, message: 'Đã xóa nguồn phát' });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi xóa nguồn phát' });
  }
});

// 7. Test Stream URL Reachability (Stream Health Check)
app.post('/api/sources/test', async (req, res) => {
  const { sourceUrl } = req.body;
  if (!sourceUrl) {
    return res.status(400).json({ valid: false, error: 'Thiếu URL nguồn kiểm tra' });
  }

  // YouTube URLs check
  if (sourceUrl.includes('youtube.com') || sourceUrl.includes('youtu.be')) {
    return res.json({
      valid: true,
      status: 200,
      sourceType: 'youtube',
      message: 'YouTube URL hợp lệ'
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 7000);

    const testRes = await fetch(sourceUrl, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Range': 'bytes=0-1024',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    const contentType = testRes.headers.get('content-type') || '';
    const isOk = testRes.status >= 200 && testRes.status < 400;

    let detectedType = 'embed';
    if (sourceUrl.includes('.m3u8') || contentType.includes('mpegurl') || contentType.includes('application/x-mpegURL')) {
      detectedType = 'hls';
    } else if (sourceUrl.includes('.mp4') || contentType.includes('video/mp4')) {
      detectedType = 'mp4';
    }

    res.json({
      valid: isOk,
      status: testRes.status,
      contentType,
      detectedType,
      cors: testRes.headers.get('access-control-allow-origin') || 'none',
      message: isOk ? 'Nguồn phát phản hồi tốt' : `Nguồn trả mã trạng thái ${testRes.status}`,
    });
  } catch (err) {
    res.json({
      valid: false,
      error: err.name === 'AbortError' ? 'Quá thời gian chờ phản hồi (Timeout)' : err.message,
    });
  }
});

// 8. Movie Importer API (Preview & Save from public API / URL)
app.post('/api/import/preview', async (req, res) => {
  const { url, slug: rawSlug } = req.body;
  let targetSlug = (rawSlug || '').trim();

  if (!targetSlug && url) {
    try {
      const parsedUrl = new URL(url.trim());
      const pathParts = parsedUrl.pathname.split('/').filter(Boolean);
      // Example: /phim/ten-phim or /phim-bo/ten-phim or ?slug=ten-phim
      targetSlug = pathParts[pathParts.length - 1] || parsedUrl.searchParams.get('slug') || '';
    } catch {
      targetSlug = url.trim().replace(/^https?:\/\/[^/]+\//, '').replace(/\/$/, '').split('/').pop() || '';
    }
  }

  if (!targetSlug) {
    return res.status(400).json({ error: 'Vui lòng cung cấp URL phim hoặc Slug mã phim hợp lệ' });
  }

  // Clean slug
  targetSlug = targetSlug.replace(/[^\w-]/g, '').toLowerCase();

  try {
    const apiRes = await fetch(`https://phimapi.com/phim/${targetSlug}`, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!apiRes.ok) {
      return res.status(404).json({ error: `Không tìm thấy phim với mã slug: "${targetSlug}" trên nguồn dữ liệu mở.` });
    }

    const data = await apiRes.json();
    if (!data.status && !data.movie) {
      return res.status(404).json({ error: 'Nguồn dữ liệu không chứa thông tin phim hợp lệ' });
    }

    const m = data.movie;
    const episodes = data.episodes || [];

    // Check if exists in SQLite already
    const existing = getMovieById(m.slug || targetSlug);

    // Extract categories
    const genres = (m.category || []).map(c => c.name || c);
    const country = (m.country || [])[0]?.name || 'Quốc tế';
    const isSeries = m.type === 'series' || m.type === 'tvshows' || m.episode_total > 1;

    // Build episodes and sources structure
    const parsedEpisodes = [];
    const parsedSources = [];

    episodes.forEach(serverGroup => {
      const serverName = serverGroup.server_name || 'VIP Vietsub';
      const items = serverGroup.server_data || [];

      items.forEach((item, idx) => {
        const epNum = parseInt(item.slug ? item.slug.replace(/\D/g, '') : (idx + 1), 10) || (idx + 1);
        const epId = `ep_${m.slug || targetSlug}_${epNum}`;

        // Ensure episode is recorded once
        if (!parsedEpisodes.some(e => e.episodeNumber === epNum)) {
          parsedEpisodes.push({
            id: epId,
            episodeNumber: epNum,
            title: item.name || `Tập ${epNum}`,
            overview: item.filename || '',
            thumbnail: m.thumb_url || m.poster_url,
            duration: m.time || '45 phút',
            videoUrl: item.link_m3u8 || item.link_embed || '',
          });
        }

        // Add HLS source if available
        if (item.link_m3u8) {
          parsedSources.push({
            id: `vs_${m.slug}_${epNum}_hls`,
            movieId: m.slug || targetSlug,
            episodeId: epId,
            episodeNumber: epNum,
            serverName: `${serverName} (HLS Stream)`,
            sourceType: 'hls',
            sourceUrl: item.link_m3u8,
            quality: m.quality || '1080p Full HD',
            language: m.lang || 'Vietsub',
            status: 'active',
            priority: 1,
          });
        }

        // Add Embed player source if available
        if (item.link_embed) {
          parsedSources.push({
            id: `vs_${m.slug}_${epNum}_embed`,
            movieId: m.slug || targetSlug,
            episodeId: epId,
            episodeNumber: epNum,
            serverName: `${serverName} (Dự phòng Embed)`,
            sourceType: 'embed',
            sourceUrl: item.link_embed,
            quality: m.quality || '1080p Full HD',
            language: m.lang || 'Vietsub',
            status: 'active',
            priority: 2,
          });
        }
      });
    });

    // Default primary video URL
    const primaryVideoUrl = parsedSources[0]?.sourceUrl || m.trailer_url || '';

    const preview = {
      isExisting: Boolean(existing),
      movie: {
        id: m.slug || targetSlug,
        title: m.name,
        originalTitle: m.origin_name || '',
        overview: m.content ? m.content.replace(/<[^>]+>/g, '') : '',
        poster: m.poster_url || '',
        backdrop: m.thumb_url || m.poster_url || '',
        videoUrl: primaryVideoUrl,
        trailerUrl: m.trailer_url || '',
        type: isSeries ? 'series' : 'movie',
        country,
        releaseYear: m.year || new Date().getFullYear(),
        duration: m.time || (isSeries ? `${parsedEpisodes.length || 1} tập` : '2 giờ'),
        rating: 9.0,
        ageRating: '16+',
        quality: m.quality || 'Full HD',
        director: (m.director || []).join(', ') || 'Đang cập nhật',
        cast: (m.actor || []),
        genres: genres.length > 0 ? genres : ['Chính kịch', 'Hành động'],
        views: 125000,
        isTrending: true,
        isFeatured: false,
        isPopular: true,
        featuredTag: 'Phim Mới Cập Nhật',
        sourceWebsiteUrl: url || `https://phimapi.com/phim/${targetSlug}`,
        hasValidSource: parsedSources.length > 0,
      },
      episodes: parsedEpisodes,
      sources: parsedSources,
    };

    res.json(preview);
  } catch (err) {
    console.error('Import preview error:', err);
    res.status(500).json({ error: `Lỗi kết nối hoặc xử lý dữ liệu: ${err.message}` });
  }
});

app.post('/api/import/save', (req, res) => {
  try {
    const { movie, episodes, sources } = req.body;
    if (!movie || !movie.id || !movie.title) {
      return res.status(400).json({ error: 'Dữ liệu phim không hợp lệ' });
    }

    const saved = saveMovieWithEpisodesAndSources(movie, episodes || [], sources || []);
    clearMoviesCache();
    res.json({ success: true, movie: saved });
  } catch (error) {
    console.error('Save imported movie error:', error);
    res.status(500).json({ error: 'Lỗi lưu phim nhập khẩu vào SQL: ' + error.message });
  }
});

// 9. Watchlist
app.get('/api/watchlist', (req, res) => {
  try {
    const list = getWatchlist('user_vietnam_01');
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi truy vấn watchlist' });
  }
});

app.post('/api/watchlist/toggle', (req, res) => {
  try {
    const { movieId } = req.body;
    const isAdded = toggleWatchlist('user_vietnam_01', movieId);
    res.json({ isAdded });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi cập nhật watchlist' });
  }
});

// 10. Watch History
app.get('/api/history', (req, res) => {
  try {
    const history = getWatchHistory('user_vietnam_01');
    res.json(history);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi truy vấn lịch sử' });
  }
});

app.post('/api/history/clear', (req, res) => {
  try {
    clearHistory('user_vietnam_01');
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi xóa lịch sử' });
  }
});

// 11. Watch Progress (Continue Watching)
app.get('/api/progress', (req, res) => {
  try {
    const progressMap = getWatchProgressMap('user_vietnam_01');
    res.json(progressMap);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi truy vấn tiến trình xem' });
  }
});

app.post('/api/progress', (req, res) => {
  try {
    saveWatchProgress('user_vietnam_01', req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lưu tiến trình xem vào SQL' });
  }
});

// 12. Comments & Reviews System
app.get('/api/movies/:id/comments', (req, res) => {
  try {
    const comments = getMovieComments(req.params.id);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy danh sách bình luận' });
  }
});

app.post('/api/movies/:id/comments', (req, res) => {
  try {
    const { userName, userAvatar, rating, content, episodeNumber } = req.body;
    if (!content || !content.trim()) {
      return res.status(400).json({ error: 'Nội dung bình luận không được để trống' });
    }
    const newComment = addMovieComment({
      movieId: req.params.id,
      userName,
      userAvatar,
      rating,
      content,
      episodeNumber
    });
    res.status(201).json({ success: true, comment: newComment });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lưu bình luận vào SQL' });
  }
});

app.post('/api/comments/:id/like', (req, res) => {
  try {
    const likes = likeComment(req.params.id);
    res.json({ success: true, likes });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi thích bình luận' });
  }
});

// 13. Star Ratings System
app.post('/api/movies/:id/rate', (req, res) => {
  try {
    const { score, userId } = req.body;
    if (score === undefined || score === null) {
      return res.status(400).json({ error: 'Điểm đánh giá không hợp lệ' });
    }
    const result = rateMovie(req.params.id, userId || 'user_vietnam_01', score);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lưu đánh giá sao vào SQL' });
  }
});

// 14. Leaderboard (MotChill Top BXH Ngày / Tuần / Tháng)
app.get('/api/leaderboard', (req, res) => {
  try {
    const period = req.query.period || 'day';
    const leaderboard = getLeaderboard(period);
    res.json(leaderboard);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy bảng xếp hạng' });
  }
});

// ========================================================
// 15. AUTHENTICATION & USER MANAGEMENT API
// ========================================================

// 15.1 Login endpoint
app.post('/api/auth/login', (req, res) => {
  try {
    const { identifier, emailOrUsername, password } = req.body;
    const loginTarget = identifier || emailOrUsername;
    if (!loginTarget || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tài khoản/email và mật khẩu.' });
    }

    const result = authenticateUser(loginTarget, password);
    if (!result.success) {
      return res.status(401).json({ error: result.message });
    }

    res.json({
      success: true,
      user: result.user,
      token: `token_${result.user.id}_${Date.now()}`
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Lỗi xử lý đăng nhập hệ thống.' });
  }
});

// 15.2 Register endpoint
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Vui lòng nhập họ và tên.' });
    }
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Định dạng email không hợp lệ.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Mật khẩu phải có tối thiểu 6 ký tự.' });
    }

    const result = registerUser({ name, email, password });
    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    res.json({
      success: true,
      user: result.user,
      token: `token_${result.user.id}_${Date.now()}`
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Lỗi đăng ký tài khoản.' });
  }
});

// 15.3 Forgot password request (Generates OTP)
app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Vui lòng nhập địa chỉ email hợp lệ.' });
    }

    const result = initiatePasswordReset(email);
    if (!result.success) {
      return res.status(404).json({ error: result.message });
    }

    res.json(result);
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Lỗi gửi yêu cầu khôi phục mật khẩu.' });
  }
});

// 15.4 Reset password with OTP code
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Vui lòng cung cấp đầy đủ email, mã xác thực và mật khẩu mới.' });
    }

    const result = completePasswordReset(email, code, newPassword);
    if (!result.success) {
      return res.status(400).json({ error: result.message });
    }

    res.json(result);
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Lỗi thiết lập mật khẩu mới.' });
  }
});

// 15.5 Current User Profile
app.get('/api/auth/me', (req, res) => {
  try {
    const userId = req.headers['x-user-id'] || req.query.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Chưa đăng nhập' });
    }
    const user = getUserById(userId);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy thông tin người dùng' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy thông tin tài khoản.' });
  }
});

function openBrowserUrl(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch (err) {
    console.warn('Không thể tự động mở trình duyệt:', err.message);
  }
}

const shouldOpenBrowser = process.argv.includes('--open') || process.env.OPEN_BROWSER === '1';
const serverUrl = `http://localhost:${PORT}`;

// Start server
const server = app.listen(PORT, () => {
  console.log(`🎬 CineStream Server đang chạy tại: ${serverUrl}`);
  console.log(`💾 Cơ sở dữ liệu: SQLite (database/cinestream.sqlite)`);
  if (shouldOpenBrowser) {
    openBrowserUrl(serverUrl);
  }
});

server.on('error', async (err) => {
  if (err.code === 'EADDRINUSE') {
    console.warn(`⚠️ Cổng ${PORT} đã có tiến trình sử dụng.`);
    if (shouldOpenBrowser) {
      try {
        const probe = await fetch(`${serverUrl}/api/movies`, { signal: AbortSignal.timeout(1500) });
        if (probe.ok) {
          console.log(`✅ CineStream đã đang chạy sẵn tại ${serverUrl}. Đang mở trình duyệt...`);
          openBrowserUrl(serverUrl);
          process.exit(0);
          return;
        }
      } catch {}
    }
    console.error(`❌ Cổng ${PORT} đang bị ứng dụng khác chiếm dụng. Vui lòng tắt ứng dụng đó hoặc chạy với PORT khác (ví dụ PORT=3001 node server.js).`);
    process.exit(1);
  }
  console.error('❌ Lỗi khởi động server:', err);
  process.exit(1);
});
