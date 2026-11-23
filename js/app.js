/**
 * CINESTREAM - TRANG CHỦ & ĐIỀU HƯỚNG 3D CINEMA (APP JS)
 * Nâng cấp: Hero 3D Carousel có Thumbnails, Top 10 Bảng Xếp Hạng số 3D,
 * Live Search Autocomplete, Category Tabs chuẩn phimmotchill.mom
 */

document.addEventListener('DOMContentLoaded', async () => {
  // 1. Initialize Navbar scroll effect
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  // 2. Fetch all movies from SQL API / Fallback
  const movies = await window.CineAPI.getMovies();
  const progressMap = await window.CineAPI.getProgressMap();
  const watchlist = await window.CineAPI.getWatchlist();

  // Update watchlist badge counter
  updateWatchlistBadge(watchlist.length);

  // Initialize modal handler
  window.CineModal.init(movies);

  // 3. Render Hero Banner with Top 5 Blockbusters
  const heroCandidates = movies.filter(m => [
    'sat-thu-ve-vuon-2026',
    'trai-tim-cua-ke-ky-sinh',
    'ga-kim-thoa-ga-tram-vang',
    'van-co-chi-ton-ly-van-tieu-truyen',
    'gia-thuyet-tinh-yeu',
    'tenzing-vuon-toi-dinh-everest',
    'tien-nghich',
    'thanh-pho-ruc-ro'
  ].includes(m.id));

  const featuredList = heroCandidates.length >= 3 ? heroCandidates : movies.slice(0, 6);
  setupHeroBanner(featuredList, watchlist);

  // 4. Render Continue Watching (if exists)
  const continueList = movies.filter(m => progressMap[m.id] && progressMap[m.id].progressPercent < 95);
  if (continueList.length > 0) {
    renderMovieRow('rowContinueWatching', 'Tiếp Tục Xem Của Bạn', continueList, true, progressMap);
  }

  // 5. Render Requested Movie Categories
  // Trending
  renderMovieRow('rowTrending', '🔥 Phim Nổi Bật & Xu Hướng (Stream HLS Thực Tế)', movies.filter(m => m.isTrending));

  // Top 10 Blockbusters with 3D Numbers
  const top10List = [...movies]
    .sort((a, b) => (b.views || 0) * 0.4 + (b.rating || 0) * 10 - ((a.views || 0) * 0.4 + (a.rating || 0) * 10))
    .slice(0, 10);
  renderTop10Row('rowTop10', '🏆 Bảng Xếp Hạng Top 10 Phim Đỉnh Nhất Tuần', top10List);

  // New releases & Popular
  renderMovieRow('rowRecent', '✨ Phim Mới Cập Nhật', [...movies].sort((a,b) => (b.releaseYear || 0) - (a.releaseYear || 0)));
  renderMovieRow('rowPopular', '⭐ Được Yêu Thích & Đánh Giá Cao', movies.filter(m => m.isPopular || (m.rating || 0) >= 8.6));

  // Thematic rows - 100% Genuine Cinema, No Blender shorts
  renderMovieRow('rowKorea', '🇰🇷 Phim Hàn Quốc & K-Drama Hot', movies.filter(m => m.country === 'Hàn Quốc'));
  renderMovieRow('rowAnime', '⚡ Anime & Hoạt Hình Tuyệt Đỉnh', movies.filter(m => m.genres?.includes('Anime') || m.genres?.includes('Hoạt Hình') || m.country === 'Nhật Bản'));
  renderMovieRow('rowVietnam', '🇻🇳 Điện Ảnh Việt Nam Đặc Sắc', movies.filter(m => m.country === 'Việt Nam'));
  renderMovieRow('rowAction', '💥 Phim Hành Động Kịch Tính', movies.filter(m => m.genres?.includes('Hành Động')));
  renderMovieRow('rowChina', '🇨🇳 Phim Hoa Ngữ & Cổ Trang Đặc Sắc', movies.filter(m => m.country === 'Trung Quốc'));
  renderMovieRow('rowHorror', '👻 Phim Kinh Dị & Bí Ẩn Rùng Rợn', movies.filter(m => m.genres?.includes('Kinh Dị') || m.genres?.includes('Bí Ẩn') || m.genres?.includes('Tâm Lý')));
  renderMovieRow('rowRomance', '💖 Phim Tình Cảm & Lãng Mạn', movies.filter(m => m.genres?.includes('Tình Cảm') || m.genres?.includes('Lãng Mạn')));

  // 6. Setup 3D Card Tilt Effects
  setup3DCardTilt();

  // 7. Setup Live Search Autocomplete
  setupLiveSearchAutocomplete(movies);

  // 8. Setup Category Filter Tabs Bar
  setupCategoryFilterTabs();

  // 9. Setup MotChill Sidebar (Bảng Xếp Hạng & Trailers)
  setupMotChillSidebar(movies);
});

/**
 * Setup Hero Banner with 3D Depth, Thumbnails Strip & Trailer Teaser
 */
function setupHeroBanner(featuredMovies, watchlist = []) {
  const banner = document.getElementById('heroBanner');
  if (!banner || featuredMovies.length === 0) return;

  let currentIndex = 0;
  let autoSlideTimer = null;

  function renderHeroSlide(index) {
    const m = featuredMovies[index];
    const isSaved = watchlist.includes(m.id);

    banner.innerHTML = `
      <img src="${m.backdrop || m.poster}" alt="${m.title}" class="hero-backdrop-img">
      <div class="hero-vignette"></div>
      
      <div class="container" style="position: relative; z-index: 5; width: 100%;">
        <div class="hero-content">
          <div class="hero-badges">
            <span class="badge-tag">${m.featuredTag || 'Siêu Phẩm Điện Ảnh'}</span>
            <span class="badge-rating">★ ${(m.rating || 9.2).toFixed(1)}</span>
            <span style="color: #10b981; font-weight: 700;">99% Phù hợp</span>
            <span style="color: #a5a7b0; border: 1px solid rgba(255,255,255,0.18); padding: 2px 8px; border-radius: 4px;">${m.quality || '4K Ultra HD'}</span>
            <span style="color: #f59e0b; border: 1px solid rgba(245, 158, 11, 0.3); padding: 2px 8px; border-radius: 4px; font-size: 11px;">Dolby Atmos 7.1</span>
          </div>

          <h1 class="hero-title">${m.title}</h1>
          
          <div class="hero-meta">
            <span>${m.releaseYear}</span>
            <span>•</span>
            <span style="border: 1px solid #4b5563; padding: 1px 6px; border-radius: 4px;">${m.ageRating || '16+'}</span>
            <span>•</span>
            <span>${m.duration}</span>
            <span>•</span>
            <span>${m.country}</span>
            <span>•</span>
            <span style="color: #a5a7b0;">${(m.genres || []).slice(0, 3).join(', ')}</span>
          </div>

          <p class="hero-overview">${m.overview}</p>

          <div class="hero-buttons">
            <button onclick="window.location.href='watch.html?id=${m.id}'" class="btn-primary" style="box-shadow: 0 6px 25px rgba(255, 23, 56, 0.5);">
              ▶ Xem ngay
            </button>
            ${m.trailerUrl ? `
              <button onclick="openTrailerModal('${encodeURIComponent(m.trailerUrl)}', '${encodeURIComponent(m.title)}')" class="btn-secondary" style="border-color: rgba(245, 158, 11, 0.4); color: #f59e0b;">
                🎬 Xem Trailer
              </button>
            ` : ''}
            <button onclick="toggleWatchlistHero('${m.id}', this)" class="btn-secondary">
              ${isSaved ? '✓ Đã Thêm' : '➕ Thêm Vào Danh Sách'}
            </button>
            <button onclick="window.location.href='movie.html?id=${m.id}'" class="btn-secondary">
              ℹ Chi tiết phim
            </button>
          </div>
        </div>
      </div>

      <!-- Thumbnails Strip Selector -->
      <div class="hero-thumb-strip">
        ${featuredMovies.map((item, idx) => `
          <div class="hero-thumb-card ${idx === index ? 'active' : ''}" onclick="window.switchHeroIndex(${idx})" title="${item.title}">
            <img src="${item.poster || item.backdrop}" alt="${item.title}">
          </div>
        `).join('')}
      </div>
    `;

    // 3D Mouse Parallax on Hero Content
    const content = banner.querySelector('.hero-content');
    const backdrop = banner.querySelector('.hero-backdrop-img');
    banner.onmousemove = (e) => {
      const rect = banner.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      if (content) content.style.transform = `perspective(1000px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateZ(25px)`;
      if (backdrop) backdrop.style.transform = `scale(1.06) translate(${x * -15}px, ${y * -15}px)`;
    };
    banner.onmouseleave = () => {
      if (content) content.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg) translateZ(25px)`;
      if (backdrop) backdrop.style.transform = `scale(1.05)`;
    };
  }

  window.switchHeroIndex = function(idx) {
    currentIndex = idx;
    renderHeroSlide(currentIndex);
    resetAutoSlide();
  };

  function resetAutoSlide() {
    if (autoSlideTimer) clearInterval(autoSlideTimer);
    if (featuredMovies.length > 1) {
      autoSlideTimer = setInterval(() => {
        currentIndex = (currentIndex + 1) % featuredMovies.length;
        renderHeroSlide(currentIndex);
      }, 9000);
    }
  }

  renderHeroSlide(0);
  resetAutoSlide();
}

/**
 * Trailer Teaser Popup Modal
 */
window.openTrailerModal = function(encodedUrl, encodedTitle) {
  const url = decodeURIComponent(encodedUrl);
  const title = decodeURIComponent(encodedTitle);
  const overlay = document.getElementById('movieModalOverlay');
  const content = document.getElementById('modalDynamicContent');
  if (!overlay || !content) return;

  let embedUrl = url;
  if (url.includes('youtube.com/watch?v=')) {
    const videoId = url.split('v=')[1]?.split('&')[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  } else if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1]?.split('?')[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  content.innerHTML = `
    <div style="padding: 20px;">
      <h3 style="font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 14px;">
        🎬 Trailer: ${title}
      </h3>
      <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; background: #000; box-shadow: 0 10px 30px rgba(0,0,0,0.8);">
        <iframe src="${embedUrl}" style="position: absolute; top:0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
      </div>
    </div>
  `;

  overlay.classList.add('show');
  document.getElementById('modalCloseBtn').onclick = () => {
    overlay.classList.remove('show');
    content.innerHTML = '';
  };
};

/**
 * Render Top 10 Row with Giant 3D Numbers
 */
function renderTop10Row(containerId, title, movies) {
  const container = document.getElementById(containerId);
  if (!container || !movies || movies.length === 0) return;

  const rowId = `track_${containerId}`;
  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">
        <span>${title}</span>
        <span style="font-size: 11px; font-weight: 800; background: linear-gradient(135deg, #f59e0b 0%, #ff1738 100%); color: #fff; padding: 2px 10px; border-radius: 20px; box-shadow: 0 2px 10px rgba(245, 158, 11, 0.4);">
          TOP 10
        </span>
      </h2>
      <a href="search.html" class="section-more-link">Xem bảng đầy đủ →</a>
    </div>

    <div class="carousel-wrap">
      <button onclick="scrollRow('${rowId}', -1)" class="carousel-nav-btn carousel-prev" aria-label="Cuộn trái">❮</button>
      <div id="${rowId}" class="carousel-track no-scrollbar" style="padding: 16px 8px 24px;">
        ${movies.map((m, idx) => `
          <div class="top10-card-wrap">
            <div class="rank-number-3d">${idx + 1}</div>
            ${createMovieCardHtml(m, false, null)}
          </div>
        `).join('')}
      </div>
      <button onclick="scrollRow('${rowId}', 1)" class="carousel-nav-btn carousel-next" aria-label="Cuộn phải">❯</button>
    </div>
  `;
}

/**
 * Render Horizontal Movie Row
 */
function renderMovieRow(containerId, title, movies, isLandscape = false, progressMap = null) {
  const container = document.getElementById(containerId);
  if (!container || !movies || movies.length === 0) return;

  const rowId = `track_${containerId}`;
  container.innerHTML = `
    <div class="section-header">
      <h2 class="section-title">
        <span>${title}</span>
        <span style="font-size: 11px; font-weight: 800; background: rgba(255, 23, 56, 0.15); color: #ff304f; border: 1px solid rgba(255, 23, 56, 0.3); padding: 2px 8px; border-radius: 20px;">
          ${movies.length} phim
        </span>
      </h2>
      <a href="search.html" class="section-more-link">Xem tất cả →</a>
    </div>

    <div class="carousel-wrap">
      <button onclick="scrollRow('${rowId}', -1)" class="carousel-nav-btn carousel-prev" aria-label="Cuộn trái">❮</button>
      <div id="${rowId}" class="carousel-track no-scrollbar">
        ${movies.map(m => createMovieCardHtml(m, isLandscape, progressMap ? progressMap[m.id] : null)).join('')}
      </div>
      <button onclick="scrollRow('${rowId}', 1)" class="carousel-nav-btn carousel-next" aria-label="Cuộn phải">❯</button>
    </div>
  `;
}

/**
 * Generate MotChill 3D Movie Card HTML (Badges & Dual Titles)
 */
function createMovieCardHtml(movie, isLandscape = false, progress = null) {
  const posterImg = isLandscape ? (movie.backdrop || movie.poster) : movie.poster;
  const progressHtml = progress ? `
    <div class="card-progress-bar">
      <div class="card-progress-fill" style="width: ${progress.progressPercent}%;"></div>
    </div>
  ` : '';

  let epBadgeText = 'HD VIETSUB';
  let badgeColorClass = '';
  if (movie.type === 'series') {
    const totalEps = movie.seasons?.[0]?.episodes?.length || 0;
    if (totalEps > 0) {
      epBadgeText = `Tập ${totalEps} VietSub`;
      badgeColorClass = totalEps > 50 ? 'blue' : '';
    } else {
      epBadgeText = 'Phim Bộ';
    }
  } else {
    epBadgeText = movie.quality === '4K Ultra HD' ? '4K VietSub' : 'Full HD';
    badgeColorClass = 'green';
  }

  return `
    <div class="movie-card ${isLandscape ? 'landscape' : ''}" data-movie-id="${movie.id}" onclick="window.location.href='movie.html?id=${movie.id}'">
      <div class="card-poster">
        <img src="${posterImg}" alt="${movie.title}" loading="lazy" decoding="async">
        <div class="card-glare"></div>

        <!-- MotChill Signature Badges -->
        <span class="card-badge-ep ${badgeColorClass}">${epBadgeText}</span>
        <span class="card-badge-year">${movie.releaseYear || 2026}</span>
        ${progressHtml}

        <div class="card-hover-overlay">
          <!-- MotChill Center Play Disc Button -->
          <div style="display: flex; align-items: center; justify-content: center; height: 100%;">
            <div style="width: 48px; height: 48px; border-radius: 50%; background: linear-gradient(135deg, #ff304f, #ff1738); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 20px rgba(255, 23, 56, 0.7); font-size: 20px; color: #fff;">
              ▶
            </div>
          </div>

          <div class="card-action-bar" style="position: absolute; bottom: 8px; left: 8px; right: 8px; margin-top: 0;">
            <button onclick="event.stopPropagation(); window.location.href='watch.html?id=${movie.id}'" class="btn-card-circle btn-play-red" title="Phát phim ngay">▶</button>
            <button onclick="event.stopPropagation(); toggleWatchlistCard('${movie.id}', this)" class="btn-card-circle" title="Thêm vào danh sách yêu thích">+</button>
            <button onclick="event.stopPropagation(); window.location.href='movie.html?id=${movie.id}'" class="btn-card-circle" style="margin-left: auto;" title="Xem chi tiết phim">ℹ</button>
          </div>
        </div>
      </div>

      <div class="card-info">
        <!-- MotChill Dual Title (Tên Việt & Tên Gốc) -->
        <div class="card-title" title="${movie.title}">${movie.title}</div>
        <div class="card-title-sub" title="${movie.originalTitle || movie.title}">
          ${movie.originalTitle || movie.title}
        </div>
        <div class="card-submeta" style="margin-top: 3px;">
          <span>${movie.releaseYear}</span>
          <span class="card-rating">★ ${(movie.rating || 9.0).toFixed(1)}</span>
          <span>${movie.country}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * 3D Tilt Effect on Movie Cards
 */
function setup3DCardTilt() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }
  // Disable on mobile/touch screens to save battery and performance
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) return;

  const cards = document.querySelectorAll('.movie-card');
  cards.forEach(card => {
    let ticking = false;
    let cardRect = null;
    const glare = card.querySelector('.card-glare');

    card.addEventListener('mouseenter', () => {
      cardRect = card.getBoundingClientRect();
    }, { passive: true });

    card.addEventListener('mousemove', (e) => {
      if (!cardRect) cardRect = card.getBoundingClientRect();
      if (!ticking) {
        requestAnimationFrame(() => {
          if (!cardRect) return;
          const x = e.clientX - cardRect.left;
          const y = e.clientY - cardRect.top;
          const centerX = cardRect.width / 2;
          const centerY = cardRect.height / 2;

          const rotateX = ((centerY - y) / centerY) * 8;
          const rotateY = ((x - centerX) / centerX) * 8;

          card.style.transform = `perspective(800px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(8px) scale3d(1.025, 1.025, 1.025)`;

          if (glare) {
            glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.18) 0%, transparent 65%)`;
            glare.style.opacity = '1';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    card.addEventListener('mouseleave', () => {
      cardRect = null;
      card.style.transform = '';
      if (glare) {
        glare.style.opacity = '0';
      }
    }, { passive: true });
  });
}

/**
 * Setup Live Search Autocomplete with Instant Results Dropdown
 */
function setupLiveSearchAutocomplete(movies) {
  const searchInput = document.getElementById('navSearchInput');
  const dropdown = document.getElementById('navSearchDropdown');
  if (!searchInput || !dropdown) return;

  let debounceTimer = null;

  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim().toLowerCase();

    if (!query) {
      dropdown.classList.remove('show');
      dropdown.innerHTML = '';
      return;
    }

    debounceTimer = setTimeout(() => {
      const matches = movies.filter(m => 
        (m.title && m.title.toLowerCase().includes(query)) ||
        (m.originalTitle && m.originalTitle.toLowerCase().includes(query)) ||
        (m.director && m.director.toLowerCase().includes(query)) ||
        (m.genres && m.genres.some(g => g.toLowerCase().includes(query))) ||
        (m.cast && m.cast.some(c => c.toLowerCase().includes(query)))
      ).slice(0, 6);

      if (matches.length === 0) {
        dropdown.innerHTML = `
          <div style="padding: 16px; text-align: center; color: var(--text-muted); font-size: 13px;">
            Không tìm thấy phim phù hợp với "<b>${query}</b>"
          </div>
        `;
        dropdown.classList.add('show');
        return;
      }

      dropdown.innerHTML = `
        <div style="padding: 4px 8px 6px; font-size: 11px; font-weight: 800; color: var(--red-hover); text-transform: uppercase;">
          Kết quả nhanh (${matches.length})
        </div>
        ${matches.map(m => `
          <div class="search-dropdown-item" onclick="window.location.href='movie.html?id=${m.id}'">
            <img src="${m.poster || m.backdrop}" alt="${m.title}" class="search-dropdown-thumb">
            <div class="search-dropdown-info">
              <div class="search-dropdown-title">${m.title}</div>
              <div class="search-dropdown-sub">
                <span style="color: #f59e0b; font-weight: 700;">★ ${(m.rating || 9.0).toFixed(1)}</span>
                <span>•</span>
                <span>${m.releaseYear}</span>
                <span>•</span>
                <span style="color: #60a5fa;">${m.type === 'series' ? 'Phim bộ' : 'Phim lẻ'}</span>
              </div>
            </div>
            <span onclick="event.stopPropagation(); window.location.href='watch.html?id=${m.id}'" style="font-size: 13px; color: var(--red-hover); font-weight: 800; padding: 6px; cursor: pointer;" title="Phát ngay">▶</span>
          </div>
        `).join('')}
        <div style="border-top: 1px solid rgba(255,255,255,0.08); padding-top: 6px; margin-top: 4px;">
          <a href="search.html?q=${encodeURIComponent(query)}" style="display: block; text-align: center; font-size: 12px; font-weight: 700; color: #60a5fa; padding: 6px;">
            Xem tất cả kết quả cho "${query}" →
          </a>
        </div>
      `;
      dropdown.classList.add('show');
    }, 180);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = `search.html?q=${encodeURIComponent(searchInput.value.trim())}`;
    } else if (e.key === 'Escape') {
      dropdown.classList.remove('show');
    }
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('show');
    }
  });
}

/**
 * Category Filter Tabs (phimmotchill.mom style)
 */
function setupCategoryFilterTabs() {
  const bar = document.getElementById('categoryFilterBar');
  if (!bar) return;

  const buttons = bar.querySelectorAll('.filter-tab-btn');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      handleCategoryFilter(filter);
    });
  });
}

function handleCategoryFilter(filter) {
  const sections = {
    all: ['rowTrending', 'rowTop10', 'rowRecent', 'rowPopular', 'rowKorea', 'rowAnime', 'rowVietnam', 'rowAction', 'rowChina', 'rowHorror', 'rowRomance'],
    top10: ['rowTop10'],
    cinema: ['rowTrending', 'rowAction', 'rowPopular'],
    series: ['rowKorea', 'rowChina', 'rowAnime'],
    movie: ['rowRecent', 'rowVietnam', 'rowHorror', 'rowRomance'],
    anime: ['rowAnime'],
    vietnam: ['rowVietnam']
  };

  const allSections = document.querySelectorAll('.movie-section');
  if (filter === 'all') {
    allSections.forEach(s => s.style.display = 'block');
    return;
  }

  const targetIds = sections[filter] || [];
  allSections.forEach(s => {
    if (targetIds.includes(s.id)) {
      s.style.display = 'block';
    } else {
      s.style.display = 'none';
    }
  });

  // Smooth scroll to the first active section
  const firstTarget = document.getElementById(targetIds[0]);
  if (firstTarget) {
    firstTarget.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

// Global Horizontal Scroll Function
window.scrollRow = function(trackId, direction) {
  const track = document.getElementById(trackId);
  if (!track) return;
  const amount = track.clientWidth * 0.75 * direction;
  track.scrollBy({ left: amount, behavior: 'smooth' });
};

// Global Card Watchlist Toggle
window.toggleWatchlistCard = async function(movieId, btnElement) {
  const isAdded = await window.CineAPI.toggleWatchlist(movieId);
  const updatedList = await window.CineAPI.getWatchlist();
  updateWatchlistBadge(updatedList.length);

  if (btnElement) {
    btnElement.textContent = isAdded ? '✓' : '+';
    btnElement.style.color = isAdded ? '#10b981' : '#fff';
  }
  window.showToast(isAdded ? 'Đã thêm vào danh sách yêu thích!' : 'Đã xóa khỏi danh sách!', 'success');
};

// Hero Watchlist Toggle
window.toggleWatchlistHero = async function(movieId, btnElement) {
  const isAdded = await window.CineAPI.toggleWatchlist(movieId);
  const updatedList = await window.CineAPI.getWatchlist();
  updateWatchlistBadge(updatedList.length);

  if (btnElement) {
    btnElement.textContent = isAdded ? '✓ Đã Thêm' : '➕ Thêm Vào Danh Sách';
  }
  window.showToast(isAdded ? 'Đã thêm vào danh sách yêu thích!' : 'Đã xóa khỏi danh sách!', 'success');
};

function updateWatchlistBadge(count) {
  const badge = document.getElementById('navWatchlistBadge');
  if (badge) {
    badge.textContent = count;
    badge.style.display = count > 0 ? 'inline-block' : 'none';
  }
}

/**
 * Setup MotChill Sidebar (Bảng Xếp Hạng & Trailers Teaser)
 */
async function setupMotChillSidebar(allMovies) {
  const bxhContainer = document.getElementById('bxhListContainer');
  const tabsBar = document.getElementById('bxhTabsBar');
  const trailersContainer = document.getElementById('upcomingTrailersList');

  // 1. Leaderboard logic with tabs [Hôm Nay / Tuần / Tháng]
  async function loadLeaderboard(period = 'day') {
    if (!bxhContainer) return;
    bxhContainer.innerHTML = `
      <div style="padding: 24px; text-align: center; color: var(--text-muted); font-size: 13px;">
        <div class="spinner-ring" style="width: 24px; height: 24px; margin: 0 auto 8px;"></div>
        Đang cập nhật bảng xếp hạng...
      </div>
    `;

    try {
      const res = await fetch(`/api/leaderboard?period=${period}`);
      const list = await res.json();
      if (!list || list.length === 0) {
        bxhContainer.innerHTML = '<div style="padding: 16px; color: var(--text-muted); font-size: 12px;">Chưa có dữ liệu xếp hạng</div>';
        return;
      }

      bxhContainer.innerHTML = list.map((m, idx) => {
        let rankClass = 'bxh-rank-other';
        if (idx === 0) rankClass = 'bxh-rank-1';
        else if (idx === 1) rankClass = 'bxh-rank-2';
        else if (idx === 2) rankClass = 'bxh-rank-3';

        return `
          <a href="movie.html?id=${m.id}" class="bxh-item">
            <div class="bxh-rank-badge ${rankClass}">${idx + 1}</div>
            <img src="${m.poster}" alt="${m.title}" class="bxh-thumb" loading="lazy">
            <div class="bxh-info">
              <div class="bxh-title-vi" title="${m.title}">${m.title}</div>
              <div class="bxh-title-en" title="${m.originalTitle || ''}">${m.originalTitle || m.title}</div>
              <div class="bxh-meta">
                <span class="bxh-views">👁️ ${(m.views || 1000).toLocaleString('vi-VN')}</span>
                <span class="bxh-rating">★ ${(m.rating || 9.0).toFixed(1)}</span>
                <span>${m.releaseYear}</span>
              </div>
            </div>
          </a>
        `;
      }).join('');
    } catch (err) {
      console.error('Lỗi tải BXH:', err);
    }
  }

  if (tabsBar) {
    const tabBtns = tabsBar.querySelectorAll('.bxh-tab-btn');
    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const period = btn.getAttribute('data-period') || 'day';
        loadLeaderboard(period);
      });
    });
  }

  // Initial load
  loadLeaderboard('day');

  // 2. Trailers & Sắp Chiếu Teasers
  if (trailersContainer && allMovies && allMovies.length > 0) {
    const trailerCandidates = allMovies.filter(m => m.trailerUrl && m.trailerUrl.trim());
    const displayTrailers = trailerCandidates.slice(0, 5);

    trailersContainer.innerHTML = displayTrailers.map(m => `
      <div class="teaser-item" onclick="window.openTrailerModal('${encodeURIComponent(m.trailerUrl)}', '${encodeURIComponent(m.title)}')">
        <div class="teaser-thumb-box">
          <img src="${m.backdrop || m.poster}" alt="${m.title}" loading="lazy">
          <div class="teaser-play-overlay">▶</div>
        </div>
        <div class="teaser-info">
          <div class="teaser-title" title="${m.title}">${m.title}</div>
          <div class="teaser-date">Trailer 4K • ${(m.genres || []).slice(0, 2).join(', ')}</div>
        </div>
      </div>
    `).join('');
  }
}
