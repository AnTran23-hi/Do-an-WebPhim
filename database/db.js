import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.CINESTREAM_DB_PATH || path.join(__dirname, 'cinestream.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

export const db = new DatabaseSync(DB_PATH);

// --- PASSWORD SECURITY (SCRYPT WITH SALT) ---
export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

export function verifyPassword(password, storedPassword) {
  if (!storedPassword) return false;
  if (!storedPassword.includes(':')) {
    // Fallback for legacy plain text migration
    return password === storedPassword;
  }
  const [salt, key] = storedPassword.split(':');
  const derivedKey = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(Buffer.from(key, 'hex'), derivedKey);
}

// Initialize DB schema from schema.sql
export function initDatabase() {
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec('PRAGMA foreign_keys = OFF;');
  db.exec(schemaSql);
  db.exec('PRAGMA foreign_keys = ON;');

  // Safe migrations for newer columns
  try {
    db.exec(`ALTER TABLE movies ADD COLUMN source_website_url TEXT;`);
  } catch (e) {}
  try {
    db.exec(`ALTER TABLE movies ADD COLUMN has_valid_source INTEGER DEFAULT 1;`);
  } catch (e) {}

  // Password resets table for real recovery flow
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS password_resets (
        email TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        token TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      );
    `);
  } catch (e) {}

  // Migrate legacy plaintext passwords to salted scrypt hashes
  try {
    const unhashedUsers = db.prepare(`SELECT id, password FROM users WHERE password NOT LIKE '%:%'`).all();
    const updatePwdStmt = db.prepare(`UPDATE users SET password = ? WHERE id = ?`);
    for (const u of unhashedUsers) {
      updatePwdStmt.run(hashPassword(u.password), u.id);
    }
  } catch (e) {}

  // Performance pragmas & indexes for instant queries
  try {
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA synchronous = NORMAL;');
    db.exec('CREATE INDEX IF NOT EXISTS idx_episodes_movie ON episodes(movie_id);');
    db.exec('CREATE INDEX IF NOT EXISTS idx_video_sources_movie ON video_sources(movie_id);');
    db.exec('CREATE INDEX IF NOT EXISTS idx_comments_movie ON comments(movie_id);');
    db.exec('CREATE INDEX IF NOT EXISTS idx_watch_progress_user ON watch_progress(user_id);');
  } catch (e) {}

  console.log('✅ Cơ sở dữ liệu SQL CineStream (SQLite) đã khởi tạo & tối ưu hóa chỉ mục thành công.');
}

// Ensure database is initialized on load
initDatabase();

// --- VIDEO SOURCES QUERIES ---
export function getVideoSources(movieId, episodeNumber = 1) {
  try {
    const query = db.prepare(`
      SELECT * FROM video_sources 
      WHERE movie_id = ? AND (episode_number = ? OR episode_number IS NULL)
      ORDER BY priority ASC, id ASC
    `);
    const rows = query.all(movieId, episodeNumber);
    return rows.map(r => ({
      id: r.id,
      movieId: r.movie_id,
      episodeId: r.episode_id,
      episodeNumber: r.episode_number,
      serverName: r.server_name,
      sourceType: r.source_type, // 'hls', 'mp4', 'embed', 'youtube'
      sourceUrl: r.source_url,
      quality: r.quality || '1080p Full HD',
      language: r.language || 'Vietsub',
      status: r.status || 'active',
      lastCheckedAt: r.last_checked_at,
      errorMessage: r.error_message,
      priority: r.priority || 1,
    }));
  } catch (err) {
    console.error('Error fetching video sources:', err);
    return [];
  }
}

export function saveVideoSource(source) {
  const stmt = db.prepare(`
    INSERT INTO video_sources (
      id, movie_id, episode_id, episode_number, server_name, source_type,
      source_url, quality, language, status, last_checked_at, error_message, priority
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, CURRENT_TIMESTAMP, ?, ?
    )
    ON CONFLICT(id) DO UPDATE SET
      server_name = excluded.server_name,
      source_type = excluded.source_type,
      source_url = excluded.source_url,
      quality = excluded.quality,
      language = excluded.language,
      status = excluded.status,
      last_checked_at = CURRENT_TIMESTAMP,
      error_message = excluded.error_message,
      priority = excluded.priority
  `);

  stmt.run(
    source.id || `vs_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    source.movieId,
    source.episodeId || null,
    source.episodeNumber || 1,
    source.serverName || 'VIP Fast Server',
    source.sourceType || 'hls',
    source.sourceUrl,
    source.quality || '1080p Full HD',
    source.language || 'Vietsub',
    source.status || 'active',
    source.errorMessage || null,
    source.priority || 1
  );

  return true;
}

export function deleteVideoSource(sourceId) {
  const stmt = db.prepare(`DELETE FROM video_sources WHERE id = ?`);
  stmt.run(sourceId);
  return true;
}

export function updateSourceStatus(sourceId, status, errorMessage = null) {
  const stmt = db.prepare(`
    UPDATE video_sources 
    SET status = ?, error_message = ?, last_checked_at = CURRENT_TIMESTAMP 
    WHERE id = ?
  `);
  stmt.run(status, errorMessage, sourceId);
}

// --- MOVIES QUERIES ---
export function getAllMovies() {
  const query = db.prepare(`SELECT * FROM movies ORDER BY release_year DESC, rating DESC`);
  const movies = query.all();

  // Batch load all episodes and all sources to eliminate N+1 queries
  const allEpisodes = db.prepare(`SELECT * FROM episodes ORDER BY movie_id ASC, season_number ASC, episode_number ASC`).all();
  const episodesByMovie = {};
  for (const ep of allEpisodes) {
    if (!episodesByMovie[ep.movie_id]) episodesByMovie[ep.movie_id] = [];
    episodesByMovie[ep.movie_id].push(ep);
  }

  const allSources = db.prepare(`SELECT * FROM video_sources ORDER BY movie_id ASC, priority ASC`).all();
  const sourcesByMovie = {};
  for (const src of allSources) {
    if (!sourcesByMovie[src.movie_id]) sourcesByMovie[src.movie_id] = [];
    sourcesByMovie[src.movie_id].push(src);
  }

  return movies.map(m => {
    const genres = m.genres ? m.genres.split(',').map(s => s.trim()) : [];
    const cast = m.cast_members ? m.cast_members.split(',').map(s => s.trim()) : [];
    let seasons = [];
    const movieSourceList = sourcesByMovie[m.id] || [];

    if (m.type === 'series') {
      const episodes = episodesByMovie[m.id] || [];
      const seasonGroups = {};
      episodes.forEach(ep => {
        if (!seasonGroups[ep.season_number]) {
          seasonGroups[ep.season_number] = {
            seasonNumber: ep.season_number,
            title: `Mùa ${ep.season_number}`,
            episodes: [],
          };
        }

        // Attach video sources for this episode from in-memory list
        let epSources = movieSourceList.filter(s => s.episode_number === ep.episode_number || s.episode_number === null);
        if (epSources.length === 0 && ep.video_url) {
          const isHls = ep.video_url.includes('.m3u8');
          const isYoutube = ep.video_url.includes('youtube.com') || ep.video_url.includes('youtu.be');
          epSources = [{
            id: `vs_fallback_${ep.id}`,
            movieId: m.id,
            episodeId: ep.id,
            episodeNumber: ep.episode_number,
            serverName: isHls ? 'Server VIP #1 (HLS)' : isYoutube ? 'Server YouTube' : 'Server VIP #1 (MP4)',
            sourceType: isHls ? 'hls' : isYoutube ? 'youtube' : 'mp4',
            sourceUrl: ep.video_url,
            quality: '1080p Full HD',
            language: 'Vietsub',
            status: 'active',
            priority: 1
          }];
        }

        seasonGroups[ep.season_number].episodes.push({
          id: ep.id,
          episodeNumber: ep.episode_number,
          title: ep.title,
          overview: ep.overview,
          thumbnail: ep.thumbnail,
          duration: ep.duration,
          videoUrl: ep.video_url,
          sources: epSources,
        });
      });
      seasons = Object.values(seasonGroups);
    }

    // Attach movie-level sources from in-memory list
    let movieSources = movieSourceList.filter(s => s.episode_number === 1 || s.episode_number === null);
    if (movieSources.length === 0 && m.video_url) {
      const isHls = m.video_url.includes('.m3u8');
      const isYoutube = m.video_url.includes('youtube.com') || m.video_url.includes('youtu.be');
      movieSources = [{
        id: `vs_fallback_${m.id}`,
        movieId: m.id,
        episodeId: null,
        episodeNumber: 1,
        serverName: isHls ? 'Server VIP #1 (HLS)' : isYoutube ? 'Server YouTube' : 'Server VIP #1 (MP4)',
        sourceType: isHls ? 'hls' : isYoutube ? 'youtube' : 'mp4',
        sourceUrl: m.video_url,
        quality: m.quality || '1080p Full HD',
        language: 'Vietsub',
        status: 'active',
        priority: 1
      }];
    }

    return {
      id: m.id,
      title: m.title,
      originalTitle: m.original_title,
      overview: m.overview,
      poster: m.poster,
      backdrop: m.backdrop,
      videoUrl: m.video_url,
      trailerUrl: m.trailer_url,
      type: m.type,
      country: m.country,
      releaseYear: m.release_year,
      duration: m.duration,
      rating: m.rating,
      ageRating: m.age_rating,
      quality: m.quality,
      director: m.director,
      cast,
      genres,
      views: m.views,
      isTrending: Boolean(m.is_trending),
      isFeatured: Boolean(m.is_featured),
      isPopular: Boolean(m.is_popular),
      featuredTag: m.featured_tag,
      sourceWebsiteUrl: m.source_website_url,
      hasValidSource: Boolean(m.has_valid_source !== 0),
      sources: movieSources,
      seasons,
    };
  });
}

export function getMovieById(id) {
  const query = db.prepare(`SELECT * FROM movies WHERE id = ?`);
  const m = query.get(id);
  if (!m) return null;

  const genres = m.genres ? m.genres.split(',').map(s => s.trim()) : [];
  const cast = m.cast_members ? m.cast_members.split(',').map(s => s.trim()) : [];
  let seasons = [];

  // Fetch all sources for this movie once
  const allMovieSources = getVideoSources(id);

  if (m.type === 'series') {
    const epQuery = db.prepare(`SELECT * FROM episodes WHERE movie_id = ? ORDER BY season_number ASC, episode_number ASC`);
    const episodes = epQuery.all(m.id);
    const seasonGroups = {};
    episodes.forEach(ep => {
      if (!seasonGroups[ep.season_number]) {
        seasonGroups[ep.season_number] = {
          seasonNumber: ep.season_number,
          title: `Mùa ${ep.season_number}`,
          episodes: [],
        };
      }

      let epSources = allMovieSources.filter(s => s.episode_number === ep.episode_number || s.episode_number === null);
      if (epSources.length === 0 && ep.video_url) {
        const isHls = ep.video_url.includes('.m3u8');
        const isYoutube = ep.video_url.includes('youtube.com') || ep.video_url.includes('youtu.be');
        epSources = [{
          id: `vs_fallback_${ep.id}`,
          movieId: m.id,
          episodeId: ep.id,
          episodeNumber: ep.episode_number,
          serverName: isHls ? 'Server VIP #1 (HLS)' : isYoutube ? 'Server YouTube' : 'Server VIP #1 (MP4)',
          sourceType: isHls ? 'hls' : isYoutube ? 'youtube' : 'mp4',
          sourceUrl: ep.video_url,
          quality: '1080p Full HD',
          language: 'Vietsub',
          status: 'active',
          priority: 1
        }];
      }

      seasonGroups[ep.season_number].episodes.push({
        id: ep.id,
        episodeNumber: ep.episode_number,
        title: ep.title,
        overview: ep.overview,
        thumbnail: ep.thumbnail,
        duration: ep.duration,
        videoUrl: ep.video_url,
        sources: epSources,
      });
    });
    seasons = Object.values(seasonGroups);
  }

  let movieSources = allMovieSources.filter(s => s.episode_number === 1 || s.episode_number === null);
  if (movieSources.length === 0 && m.video_url) {
    const isHls = m.video_url.includes('.m3u8');
    const isYoutube = m.video_url.includes('youtube.com') || m.video_url.includes('youtu.be');
    movieSources = [{
      id: `vs_fallback_${m.id}`,
      movieId: m.id,
      episodeId: null,
      episodeNumber: 1,
      serverName: isHls ? 'Server VIP #1 (HLS)' : isYoutube ? 'Server YouTube' : 'Server VIP #1 (MP4)',
      sourceType: isHls ? 'hls' : isYoutube ? 'youtube' : 'mp4',
      sourceUrl: m.video_url,
      quality: m.quality || '1080p Full HD',
      language: 'Vietsub',
      status: 'active',
      priority: 1
    }];
  }

  return {
    id: m.id,
    title: m.title,
    originalTitle: m.original_title,
    overview: m.overview,
    poster: m.poster,
    backdrop: m.backdrop,
    videoUrl: m.video_url,
    trailerUrl: m.trailer_url,
    type: m.type,
    country: m.country,
    releaseYear: m.release_year,
    duration: m.duration,
    rating: m.rating,
    ageRating: m.age_rating,
    quality: m.quality,
    director: m.director,
    cast,
    genres,
    views: m.views,
    isTrending: Boolean(m.is_trending),
    isFeatured: Boolean(m.is_featured),
    isPopular: Boolean(m.is_popular),
    featuredTag: m.featured_tag,
    sourceWebsiteUrl: m.source_website_url,
    hasValidSource: Boolean(m.has_valid_source !== 0),
    sources: movieSources,
    seasons,
  };
}

export function saveMovie(movie) {
  const genresStr = Array.isArray(movie.genres) ? movie.genres.join(', ') : movie.genres;
  const castStr = Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast;

  const stmt = db.prepare(`
    INSERT INTO movies (
      id, title, original_title, overview, poster, backdrop, video_url, trailer_url,
      type, country, release_year, duration, rating, age_rating, quality, director,
      cast_members, genres, views, is_trending, is_featured, is_popular, featured_tag,
      source_website_url, has_valid_source
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?
    )
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      original_title = excluded.original_title,
      overview = excluded.overview,
      poster = excluded.poster,
      backdrop = excluded.backdrop,
      video_url = excluded.video_url,
      trailer_url = excluded.trailer_url,
      type = excluded.type,
      country = excluded.country,
      release_year = excluded.release_year,
      duration = excluded.duration,
      rating = excluded.rating,
      age_rating = excluded.age_rating,
      quality = excluded.quality,
      director = excluded.director,
      cast_members = excluded.cast_members,
      genres = excluded.genres,
      source_website_url = excluded.source_website_url,
      has_valid_source = excluded.has_valid_source
  `);

  stmt.run(
    movie.id,
    movie.title,
    movie.originalTitle || movie.title,
    movie.overview || '',
    movie.poster || '',
    movie.backdrop || '',
    movie.videoUrl,
    movie.trailerUrl || movie.videoUrl,
    movie.type || 'movie',
    movie.country || 'Việt Nam',
    movie.releaseYear || 2026,
    movie.duration || '2 giờ',
    movie.rating || 8.5,
    movie.ageRating || '16+',
    movie.quality || '4K Ultra HD',
    movie.director || '',
    castStr || '',
    genresStr || '',
    movie.views || 0,
    movie.isTrending ? 1 : 0,
    movie.isFeatured ? 1 : 0,
    movie.isPopular ? 1 : 0,
    movie.featuredTag || '',
    movie.sourceWebsiteUrl || null,
    movie.hasValidSource !== false ? 1 : 0
  );

  return getMovieById(movie.id);
}

export function saveMovieWithEpisodesAndSources(movieData, episodesData = [], sourcesData = []) {
  // 1. Save movie
  saveMovie(movieData);

  // 2. Save episodes if any
  if (Array.isArray(episodesData) && episodesData.length > 0) {
    const delEp = db.prepare(`DELETE FROM episodes WHERE movie_id = ?`);
    delEp.run(movieData.id);

    const insEp = db.prepare(`
      INSERT INTO episodes (id, movie_id, season_number, episode_number, title, overview, thumbnail, duration, video_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    episodesData.forEach(ep => {
      insEp.run(
        ep.id || `ep_${movieData.id}_${ep.episodeNumber}`,
        movieData.id,
        ep.seasonNumber || 1,
        ep.episodeNumber,
        ep.title || `Tập ${ep.episodeNumber}`,
        ep.overview || '',
        ep.thumbnail || movieData.backdrop || movieData.poster,
        ep.duration || '45 phút',
        ep.videoUrl || movieData.videoUrl
      );
    });
  }

  // 3. Save sources if any
  if (Array.isArray(sourcesData) && sourcesData.length > 0) {
    const delSrc = db.prepare(`DELETE FROM video_sources WHERE movie_id = ?`);
    delSrc.run(movieData.id);

    sourcesData.forEach(src => {
      saveVideoSource({
        ...src,
        movieId: movieData.id,
      });
    });
  }

  return getMovieById(movieData.id);
}

export function deleteMovie(id) {
  const stmt = db.prepare(`DELETE FROM movies WHERE id = ?`);
  stmt.run(id);
  return true;
}

export function resetDatabase() {
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf-8');
  db.exec(`DROP TABLE IF EXISTS video_sources;`);
  db.exec(`DROP TABLE IF EXISTS watch_progress;`);
  db.exec(`DROP TABLE IF EXISTS watch_history;`);
  db.exec(`DROP TABLE IF EXISTS watchlist;`);
  db.exec(`DROP TABLE IF EXISTS episodes;`);
  db.exec(`DROP TABLE IF EXISTS seasons;`);
  db.exec(`DROP TABLE IF EXISTS movies;`);
  db.exec(`DROP TABLE IF EXISTS users;`);
  db.exec(schemaSql);
  return getAllMovies();
}

// --- WATCHLIST ---
export function getWatchlist(userId = 'user_vietnam_01') {
  const query = db.prepare(`SELECT movie_id FROM watchlist WHERE user_id = ? ORDER BY created_at DESC`);
  const rows = query.all(userId);
  return rows.map(r => r.movie_id);
}

export function toggleWatchlist(userId = 'user_vietnam_01', movieId) {
  const existsStmt = db.prepare(`SELECT id FROM watchlist WHERE user_id = ? AND movie_id = ?`);
  const existing = existsStmt.get(userId, movieId);

  if (existing) {
    const deleteStmt = db.prepare(`DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?`);
    deleteStmt.run(userId, movieId);
    return false;
  } else {
    const insertStmt = db.prepare(`INSERT INTO watchlist (id, user_id, movie_id) VALUES (?, ?, ?)`);
    insertStmt.run(`wl_${Date.now()}`, userId, movieId);
    return true;
  }
}

// --- WATCH HISTORY ---
export function getWatchHistory(userId = 'user_vietnam_01') {
  const query = db.prepare(`SELECT movie_id, watched_at FROM watch_history WHERE user_id = ? ORDER BY watched_at DESC`);
  return query.all(userId);
}

export function addToHistory(userId = 'user_vietnam_01', movieId) {
  const delStmt = db.prepare(`DELETE FROM watch_history WHERE user_id = ? AND movie_id = ?`);
  delStmt.run(userId, movieId);

  const insertStmt = db.prepare(`INSERT INTO watch_history (id, user_id, movie_id, watched_at) VALUES (?, ?, ?, CURRENT_TIMESTAMP)`);
  insertStmt.run(`his_${Date.now()}`, userId, movieId);
}

export function clearHistory(userId = 'user_vietnam_01') {
  const stmt = db.prepare(`DELETE FROM watch_history WHERE user_id = ?`);
  stmt.run(userId);
}

// --- WATCH PROGRESS ---
export function getWatchProgressMap(userId = 'user_vietnam_01') {
  const query = db.prepare(`SELECT * FROM watch_progress WHERE user_id = ?`);
  const rows = query.all(userId);
  const map = {};
  rows.forEach(r => {
    map[r.movie_id] = {
      movieId: r.movie_id,
      seasonNumber: r.season_number,
      episodeNumber: r.episode_number,
      currentTime: r.current_time,
      duration: r.duration,
      progressPercent: r.progress_percent,
      updatedAt: r.updated_at,
    };
  });
  return map;
}

export function saveWatchProgress(userId = 'user_vietnam_01', progress) {
  const stmt = db.prepare(`
    INSERT INTO watch_progress (id, user_id, movie_id, season_number, episode_number, current_time, duration, progress_percent, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(user_id, movie_id) DO UPDATE SET
      season_number = excluded.season_number,
      episode_number = excluded.episode_number,
      current_time = excluded.current_time,
      duration = excluded.duration,
      progress_percent = excluded.progress_percent,
      updated_at = CURRENT_TIMESTAMP
  `);
  stmt.run(
    `prog_${userId}_${progress.movieId}`,
    userId,
    progress.movieId,
    progress.seasonNumber || 1,
    progress.episodeNumber || 1,
    progress.currentTime || 0,
    progress.duration || 0,
    progress.progressPercent || 0
  );
  addToHistory(userId, progress.movieId);
}

// --- COMMENTS & REVIEWS SYSTEM ---
export function getMovieComments(movieId) {
  try {
    const query = db.prepare(`
      SELECT * FROM comments 
      WHERE movie_id = ? 
      ORDER BY created_at DESC 
      LIMIT 100
    `);
    const rows = query.all(movieId);
    return rows.map(r => ({
      id: r.id,
      movieId: r.movie_id,
      userName: r.user_name,
      userAvatar: r.user_avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
      rating: r.rating || 10,
      content: r.content,
      likes: r.likes || 0,
      episodeNumber: r.episode_number,
      createdAt: r.created_at,
    }));
  } catch (err) {
    console.error('Error fetching comments:', err);
    return [];
  }
}

export function addMovieComment({ movieId, userName, userAvatar, rating = 10, content, episodeNumber = null }) {
  const commentId = `cmt_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const stmt = db.prepare(`
    INSERT INTO comments (id, movie_id, user_name, user_avatar, rating, content, episode_number, likes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 0, CURRENT_TIMESTAMP)
  `);
  stmt.run(
    commentId,
    movieId,
    userName || 'Khán Giả Ẩn Danh',
    userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    parseInt(rating, 10) || 10,
    content.trim(),
    episodeNumber ? parseInt(episodeNumber, 10) : null
  );

  return {
    id: commentId,
    movieId,
    userName: userName || 'Khán Giả Ẩn Danh',
    userAvatar: userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
    rating: parseInt(rating, 10) || 10,
    content: content.trim(),
    episodeNumber: episodeNumber ? parseInt(episodeNumber, 10) : null,
    likes: 0,
    createdAt: new Date().toISOString()
  };
}

export function likeComment(commentId) {
  try {
    const stmt = db.prepare(`UPDATE comments SET likes = likes + 1 WHERE id = ?`);
    stmt.run(commentId);
    const getStmt = db.prepare(`SELECT likes FROM comments WHERE id = ?`);
    const row = getStmt.get(commentId);
    return row ? row.likes : 0;
  } catch (err) {
    console.error('Error liking comment:', err);
    return 0;
  }
}

// --- RATINGS SYSTEM ---
export function rateMovie(movieId, userId = 'user_vietnam_01', score = 10) {
  try {
    const rateId = `rate_${userId}_${movieId}`;
    const stmt = db.prepare(`
      INSERT INTO ratings (id, movie_id, user_id, score, created_at)
      VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(movie_id, user_id) DO UPDATE SET
        score = excluded.score,
        created_at = CURRENT_TIMESTAMP
    `);
    stmt.run(rateId, movieId, userId, Math.max(1, Math.min(10, parseFloat(score))));

    // Calculate new average rating and update movie table
    const statsQuery = db.prepare(`
      SELECT COUNT(*) as count, AVG(score) as avg_score FROM ratings WHERE movie_id = ?
    `);
    const stats = statsQuery.get(movieId);
    if (stats && stats.count > 0) {
      const newRating = Math.round(stats.avg_score * 10) / 10;
      const updateMovieStmt = db.prepare(`UPDATE movies SET rating = ? WHERE id = ?`);
      updateMovieStmt.run(newRating, movieId);
      return { rating: newRating, totalVotes: stats.count };
    }
    return { rating: score, totalVotes: 1 };
  } catch (err) {
    console.error('Error rating movie:', err);
    return null;
  }
}

// --- LEADERBOARD (MOTCHILL TOP BXH: NGÀY / TUẦN / THÁNG) ---
export function getLeaderboard(period = 'day') {
  try {
    // Generate realistic multiplier factor based on period to reflect real-world dynamics
    let orderByClause = 'views DESC';
    if (period === 'day') {
      orderByClause = '(views % 98765 + rating * 1000) DESC';
    } else if (period === 'week') {
      orderByClause = '(views % 245678 + rating * 2500) DESC';
    } else {
      orderByClause = 'views DESC';
    }

    const query = db.prepare(`
      SELECT id, title, original_title, poster, backdrop, rating, views, release_year, type, quality
      FROM movies
      ORDER BY ${orderByClause}
      LIMIT 10
    `);
    const rows = query.all();
    return rows.map((m, idx) => ({
      rank: idx + 1,
      id: m.id,
      title: m.title,
      originalTitle: m.original_title,
      poster: m.poster,
      rating: m.rating,
      views: period === 'day' ? Math.round(m.views / 30) : (period === 'week' ? Math.round(m.views / 4) : m.views),
      releaseYear: m.release_year,
      type: m.type,
      quality: m.quality
    }));
  } catch (err) {
    console.error('Error getting leaderboard:', err);
    return [];
  }
}

// ========================================================
// AUTHENTICATION & USER MANAGEMENT (REAL SQL AUTH)
// ========================================================

export function authenticateUser(identifier, password) {
  try {
    const cleanId = (identifier || '').trim();
    if (!cleanId || !password) {
      return { success: false, message: 'Vui lòng cung cấp đầy đủ thông tin đăng nhập.' };
    }

    const query = db.prepare(`
      SELECT * FROM users 
      WHERE LOWER(email) = LOWER(?)
         OR LOWER(email) = LOWER(?) || '@cinestream.vn'
         OR LOWER(name) = LOWER(?)
         OR LOWER(id) = LOWER(?)
         OR (role = 'admin' AND LOWER(?) = 'admin')
      LIMIT 1
    `);
    const user = query.get(cleanId, cleanId, cleanId, cleanId, cleanId);
    if (!user) {
      return { success: false, message: 'Tài khoản hoặc email không tồn tại trong hệ thống.' };
    }

    const isValid = verifyPassword(password, user.password);
    if (!isValid) {
      return { success: false, message: 'Mật khẩu không chính xác. Vui lòng kiểm tra lại.' };
    }

    // Ensure password is migrated to salted scrypt hash if legacy
    if (!user.password.includes(':')) {
      try {
        db.prepare(`UPDATE users SET password = ? WHERE id = ?`).run(hashPassword(password), user.id);
      } catch {}
    }

    // Return sanitized user - NEVER expose password
    return {
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        membership: user.membership || 'VIP 4K Ultra HD',
        avatar: user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        createdAt: user.created_at
      }
    };
  } catch (err) {
    console.error('Error in authenticateUser:', err);
    return { success: false, message: 'Lỗi xác thực hệ thống: ' + err.message };
  }
}

export function registerUser({ name, email, password }) {
  try {
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      return { success: false, message: 'Vui lòng nhập đầy đủ họ tên, email và mật khẩu.' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Mật khẩu phải chứa ít nhất 6 ký tự để bảo mật.' };
    }

    const existing = db.prepare(`SELECT id FROM users WHERE LOWER(email) = LOWER(?)`).get(cleanEmail);
    if (existing) {
      return { success: false, message: 'Địa chỉ email này đã được đăng ký. Bạn có thể đăng nhập hoặc dùng email khác.' };
    }

    const userId = `usr_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const hashedPassword = hashPassword(password);
    const defaultAvatar = 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80';
    const role = 'user';
    const membership = 'VIP 4K Ultra HD';

    const insertStmt = db.prepare(`
      INSERT INTO users (id, name, email, password, role, membership, avatar, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    `);
    insertStmt.run(userId, cleanName, cleanEmail, hashedPassword, role, membership, defaultAvatar);

    return {
      success: true,
      user: {
        id: userId,
        name: cleanName,
        email: cleanEmail,
        role,
        membership,
        avatar: defaultAvatar,
        createdAt: new Date().toISOString()
      }
    };
  } catch (err) {
    console.error('Error in registerUser:', err);
    return { success: false, message: 'Lỗi đăng ký tài khoản: ' + err.message };
  }
}

export function initiatePasswordReset(email) {
  try {
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = db.prepare(`SELECT id, name, email FROM users WHERE LOWER(email) = LOWER(?)`).get(cleanEmail);
    if (!user) {
      return { success: false, message: 'Không tìm thấy tài khoản nào khớp với email đã nhập.' };
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6-digit verification code
    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes TTL

    db.prepare(`
      INSERT INTO password_resets (email, code, token, expires_at)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO UPDATE SET
        code = excluded.code,
        token = excluded.token,
        expires_at = excluded.expires_at
    `).run(user.email, code, token, expiresAt);

    return {
      success: true,
      code, // Returned for UI feedback/convenience in local demo
      email: user.email,
      name: user.name,
      message: 'Mã xác thực khôi phục mật khẩu gồm 6 chữ số đã được tạo thành công (hiệu lực 15 phút).'
    };
  } catch (err) {
    console.error('Error in initiatePasswordReset:', err);
    return { success: false, message: 'Lỗi tạo mã khôi phục mật khẩu.' };
  }
}

export function completePasswordReset(email, code, newPassword) {
  try {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanCode = (code || '').trim();

    if (!cleanEmail || !cleanCode || !newPassword) {
      return { success: false, message: 'Vui lòng cung cấp email, mã xác thực và mật khẩu mới.' };
    }

    if (newPassword.length < 6) {
      return { success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự.' };
    }

    const resetRow = db.prepare(`SELECT * FROM password_resets WHERE LOWER(email) = LOWER(?)`).get(cleanEmail);
    if (!resetRow) {
      return { success: false, message: 'Yêu cầu khôi phục mật khẩu không tồn tại hoặc đã hết hạn.' };
    }

    if (Date.now() > resetRow.expires_at) {
      db.prepare(`DELETE FROM password_resets WHERE LOWER(email) = LOWER(?)`).run(cleanEmail);
      return { success: false, message: 'Mã xác thực đã hết hạn (quá 15 phút). Vui lòng yêu cầu mã mới.' };
    }

    if (resetRow.code.trim() !== cleanCode) {
      return { success: false, message: 'Mã xác thực 6 số không đúng. Vui lòng kiểm tra lại.' };
    }

    const hashedPassword = hashPassword(newPassword);
    db.prepare(`UPDATE users SET password = ? WHERE LOWER(email) = LOWER(?)`).run(hashedPassword, cleanEmail);
    db.prepare(`DELETE FROM password_resets WHERE LOWER(email) = LOWER(?)`).run(cleanEmail);

    return { success: true, message: 'Đặt lại mật khẩu thành công! Bây giờ bạn có thể đăng nhập bằng mật khẩu mới.' };
  } catch (err) {
    console.error('Error in completePasswordReset:', err);
    return { success: false, message: 'Lỗi thiết lập mật khẩu mới.' };
  }
}

export function getUserById(userId) {
  try {
    const query = db.prepare(`SELECT id, name, email, role, membership, avatar, created_at FROM users WHERE id = ?`);
    return query.get(userId) || null;
  } catch {
    return null;
  }
}
