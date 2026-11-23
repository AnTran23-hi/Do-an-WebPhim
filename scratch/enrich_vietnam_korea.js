import { db } from '../database/db.js';

async function fetchAndSaveList(url, defaultCountry) {
  try {
    const res = await fetch(url);
    const json = await res.json();
    const items = json?.data?.items || [];
    console.log(`Fetched ${items.length} items from ${url}`);

    for (const item of items) {
      const slug = item.slug;
      const existing = db.prepare('SELECT id FROM movies WHERE id = ?').get(slug);
      if (existing) continue;

      try {
        const detailRes = await fetch(`https://phimapi.com/phim/${slug}`);
        const detailJson = await detailRes.json();
        if (!detailJson || !detailJson.status || !detailJson.movie) continue;

        const m = detailJson.movie;
        const episodesList = detailJson.episodes || [];

        const genres = (m.category || []).map(c => c.name).join(', ') || 'Chính Kịch';
        const country = (m.country && m.country[0] && m.country[0].name) || defaultCountry;
        const releaseYear = parseInt(m.year) || 2024;
        const isSeries = m.type === 'series' || (episodesList[0]?.server_data?.length > 1);
        const duration = m.time || (isSeries ? `${episodesList[0]?.server_data?.length || 1} tập` : '1 giờ 45 phút');

        let poster = m.poster_url || m.thumb_url;
        let backdrop = m.thumb_url || m.poster_url;
        if (poster && !poster.startsWith('http')) poster = `https://phimimg.com/${poster.replace(/^\//, '')}`;
        if (backdrop && !backdrop.startsWith('http')) backdrop = `https://phimimg.com/${backdrop.replace(/^\//, '')}`;

        let firstHlsUrl = '';
        if (episodesList.length > 0 && episodesList[0].server_data?.length > 0) {
          const firstEp = episodesList[0].server_data[0];
          firstHlsUrl = firstEp.link_m3u8 || firstEp.link_embed || '';
        }

        const rating = Math.round((8.2 + Math.random() * 1.6) * 10) / 10;
        const views = Math.floor(650000 + Math.random() * 2200000);

        db.prepare(`
          INSERT INTO movies (
            id, title, original_title, overview, poster, backdrop, video_url, trailer_url,
            type, country, release_year, duration, rating, age_rating, quality,
            director, cast_members, genres, views, is_trending, is_featured, is_popular, featured_tag,
            source_website_url, has_valid_source
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          slug,
          m.name,
          m.origin_name || m.name,
          (m.content || '').replace(/<[^>]*>?/gm, '').trim() || `Phim ${m.name} chất lượng cao vietsub tại CineStream.`,
          poster,
          backdrop,
          firstHlsUrl,
          m.trailer_url || '',
          isSeries ? 'series' : 'movie',
          country,
          releaseYear,
          duration,
          rating,
          '16+',
          m.quality || 'Full HD',
          (m.director || []).join(', ') || 'Đang cập nhật',
          (m.actor || []).join(', ') || 'Đang cập nhật',
          genres,
          views,
          1,
          0,
          1,
          'Phim Mới Cập Nhật',
          `https://phimapi.com/phim/${slug}`,
          firstHlsUrl ? 1 : 0
        );

        // Save episodes and video sources
        for (const srv of episodesList) {
          const serverName = srv.server_name || 'VIP Server';
          for (let i = 0; i < (srv.server_data || []).length; i++) {
            const ep = srv.server_data[i];
            const epNum = i + 1;
            const epId = `ep_${slug}_${epNum}`;

            db.prepare(`
              INSERT OR IGNORE INTO episodes (id, movie_id, season_number, episode_number, title, overview, thumbnail, duration, video_url)
              VALUES (?, ?, 1, ?, ?, ?, ?, ?, ?)
            `).run(
              epId,
              slug,
              epNum,
              ep.name?.startsWith('Tập') ? ep.name : `Tập ${ep.name || epNum}`,
              `Tập ${epNum} phim ${m.name}`,
              backdrop,
              m.time || '45 phút',
              ep.link_m3u8 || ep.link_embed || ''
            );

            if (ep.link_m3u8) {
              db.prepare(`
                INSERT OR IGNORE INTO video_sources (id, movie_id, episode_id, episode_number, server_name, source_type, source_url, quality, language, status, priority)
                VALUES (?, ?, ?, ?, ?, 'hls', ?, '1080p Full HD', 'Vietsub', 'active', 1)
              `).run(`vs_${slug}_${epNum}_hls`, slug, epId, epNum, `Server VIP HLS (${serverName})`, ep.link_m3u8);
            }

            if (ep.link_embed) {
              db.prepare(`
                INSERT OR IGNORE INTO video_sources (id, movie_id, episode_id, episode_number, server_name, source_type, source_url, quality, language, status, priority)
                VALUES (?, ?, ?, ?, ?, 'embed', ?, '1080p Full HD', 'Vietsub', 'active', 2)
              `).run(`vs_${slug}_${epNum}_emb`, slug, epId, epNum, `Server Dự Phòng (Player)`, ep.link_embed);
            }
          }
        }
        console.log(`Saved: [${country}] ${m.name}`);
      } catch (err) {
        console.warn(`Error detail ${slug}:`, err.message);
      }
    }
  } catch (err) {
    console.error('Fetch list error:', err.message);
  }
}

async function run() {
  db.exec('PRAGMA foreign_keys = OFF;');
  await fetchAndSaveList('https://phimapi.com/v1/api/quoc-gia/viet-nam?page=1&limit=25', 'Việt Nam');
  await fetchAndSaveList('https://phimapi.com/v1/api/quoc-gia/han-quoc?page=1&limit=25', 'Hàn Quốc');
  await fetchAndSaveList('https://phimapi.com/v1/api/danh-sach/phim-le?page=1&limit=25', 'Âu Mỹ');
  db.exec('PRAGMA foreign_keys = ON;');

  const total = db.prepare('SELECT count(*) as c FROM movies').get().c;
  console.log(`\n🎉 Total movies in CineStream DB is now: ${total}`);
}

run();
