/**
 * CINESTREAM REAL MOVIES SEEDER
 * Nạp kho phim thực tế từ API chuẩn với đầy đủ metadata, danh sách tập và nguồn HLS/Embed
 */

import { saveMovieWithEpisodesAndSources, getAllMovies } from './db.js';

const REAL_SLUGS = [
  'trai-tim-cua-ke-ky-sinh',
  'lieu-phap-chet-nguoi-phan-1',
  'gia-thuyet-tinh-yeu',
  'tenzing-vuon-toi-dinh-everest',
  'dung-di-chuyen',
  'sat-thu-ve-vuon-2026',
  'thanh-pho-ruc-ro',
  'thap-sang-dem-den',
  'sieu-nhan-tiga',
  'xin-chao-toi-la-mot-phu-thuy-va-nguoi-toi-tham-yeu-muon-toi-pha-che-mot-loai-thuoc-tinh-yeu',
  'vay-thi-viec-duoc-tai-sinh-thanh-yeu-tinh-co-gi-sai-sao-nao-tai-sinh-thanh-goblins-thi-co-gi-sai',
  'tien-nghich',
  'van-co-chi-ton-ly-van-tieu-truyen',
  'ga-kim-thoa-ga-tram-vang',
  'buddy'
];

export async function seedRealMovies() {
  console.log(`🎬 Bắt đầu nạp ${REAL_SLUGS.length} bộ phim thực tế có nguồn stream vào CineStream...`);
  let successCount = 0;

  for (const slug of REAL_SLUGS) {
    try {
      const res = await fetch(`https://phimapi.com/phim/${slug}`, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
        signal: AbortSignal.timeout(10000)
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (!data.status && !data.movie) continue;

      const m = data.movie;
      const episodes = data.episodes || [];
      const genres = (m.category || []).map(c => c.name || c);
      const country = (m.country || [])[0]?.name || 'Quốc tế';
      const isSeries = m.type === 'series' || m.type === 'tvshows' || m.episode_total > 1;

      const parsedEpisodes = [];
      const parsedSources = [];

      episodes.forEach(serverGroup => {
        const serverName = serverGroup.server_name || 'VIP Vietsub';
        const items = serverGroup.server_data || [];

        items.forEach((item, idx) => {
          const epNum = parseInt(item.slug ? item.slug.replace(/\D/g, '') : (idx + 1), 10) || (idx + 1);
          const epId = `ep_${m.slug}_${epNum}`;

          if (!parsedEpisodes.some(e => e.episodeNumber === epNum)) {
            parsedEpisodes.push({
              id: epId,
              episodeNumber: epNum,
              title: item.name || `Tập ${epNum}`,
              overview: item.filename || `${m.name} - Tập ${epNum}`,
              thumbnail: m.thumb_url || m.poster_url,
              duration: m.time || '45 phút',
              videoUrl: item.link_m3u8 || item.link_embed || '',
            });
          }

          if (item.link_m3u8) {
            parsedSources.push({
              id: `vs_${m.slug}_${epNum}_hls`,
              movieId: m.slug,
              episodeId: epId,
              episodeNumber: epNum,
              serverName: `Server VIP #1 (${serverName} HLS)`,
              sourceType: 'hls',
              sourceUrl: item.link_m3u8,
              quality: m.quality || '1080p Full HD',
              language: m.lang || 'Vietsub',
              status: 'active',
              priority: 1,
            });
          }

          if (item.link_embed) {
            parsedSources.push({
              id: `vs_${m.slug}_${epNum}_emb`,
              movieId: m.slug,
              episodeId: epId,
              episodeNumber: epNum,
              serverName: `Server Dự Phòng #2 (Trình Phát Nhúng)`,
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

      const primaryVideoUrl = parsedSources[0]?.sourceUrl || m.trailer_url || '';

      const movieData = {
        id: m.slug,
        title: m.name,
        originalTitle: m.origin_name || '',
        overview: m.content ? m.content.replace(/<[^>]+>/g, '').trim() : 'Nội dung phim đang cập nhật.',
        poster: m.poster_url || '',
        backdrop: m.thumb_url || m.poster_url || '',
        videoUrl: primaryVideoUrl,
        trailerUrl: m.trailer_url || '',
        type: isSeries ? 'series' : 'movie',
        country,
        releaseYear: m.year || 2026,
        duration: m.time || (isSeries ? `${parsedEpisodes.length} tập` : '1 giờ 45 phút'),
        rating: Math.min(9.8, Math.max(8.0, 8.5 + (Math.random() * 1.2))),
        ageRating: '16+',
        quality: m.quality || 'Full HD',
        director: (m.director || []).join(', ') || 'Đạo diễn tài năng',
        cast: (m.actor || []),
        genres: genres.length > 0 ? genres : ['Hành Động', 'Tâm Lý'],
        views: Math.floor(500000 + Math.random() * 2000000),
        isTrending: Math.random() > 0.4 ? 1 : 0,
        isFeatured: Math.random() > 0.6 ? 1 : 0,
        isPopular: 1,
        featuredTag: isSeries ? 'Phim Bộ Đặc Sắc' : 'Phim Chiếu Rạp Bom Tấn',
        sourceWebsiteUrl: `https://phimapi.com/phim/${m.slug}`,
        hasValidSource: parsedSources.length > 0,
      };

      saveMovieWithEpisodesAndSources(movieData, parsedEpisodes, parsedSources);
      successCount++;
      console.log(`  ✅ Đã nạp thành công: "${m.name}" (${parsedEpisodes.length} tập, ${parsedSources.length} nguồn)`);
    } catch (err) {
      console.error(`  ❌ Lỗi nạp phim ${slug}:`, err.message);
    }
  }

  console.log(`\n🎉 Đã hoàn tất nạp ${successCount}/${REAL_SLUGS.length} phim thực tế vào SQLite!`);
  console.log(`📊 Tổng số phim hiện tại trong hệ thống: ${getAllMovies().length}`);
}

// Run if executed directly
if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  seedRealMovies();
}
