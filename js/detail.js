/**
 * CINESTREAM - TRANG CHI TIẾT PHIM (DETAIL JS)
 * Xử lý dữ liệu metadata, danh sách tập, bộ chuyển server, trailer và phim liên quan
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('id') || 'tien-nghich';

  // 1. Fetch Movie by ID
  const movie = await window.CineAPI.getMovieById(movieId);
  if (!movie) {
    alert('Không tìm thấy thông tin bộ phim!');
    window.location.href = 'index.html';
    return;
  }

  // Update Page Title
  document.title = `${movie.title} (${movie.releaseYear || 2026}) • Chi Tiết Phim CineStream`;

  // 2. Fetch User Watchlist & Progress
  const watchlist = await window.CineAPI.getWatchlist();
  const progressMap = await window.CineAPI.getProgressMap();
  const userProgress = progressMap[movie.id];

  // Update Watchlist Nav Badge
  const navBadge = document.getElementById('navWatchlistBadge');
  if (navBadge) {
    navBadge.textContent = watchlist.length;
    navBadge.style.display = watchlist.length > 0 ? 'inline-block' : 'none';
  }

  // 3. Render Breadcrumb & Backdrop
  const breadcrumbCat = document.getElementById('detailBreadcrumbCat');
  const breadcrumbTitle = document.getElementById('detailBreadcrumbTitle');
  const backdropImg = document.getElementById('detailBackdropImg');

  if (breadcrumbCat) breadcrumbCat.textContent = movie.type === 'series' ? 'Phim Bộ' : 'Phim Lẻ';
  if (breadcrumbTitle) breadcrumbTitle.textContent = movie.title;
  if (backdropImg) {
    backdropImg.src = movie.backdrop || movie.poster;
  }

  // 4. Render Poster & Watch CTA
  const posterImg = document.getElementById('detailPosterImg');
  const qualityBadge = document.getElementById('detailQualityBadge');
  const btnWatchNow = document.getElementById('btnWatchNow');
  const btnWatchTrailer = document.getElementById('btnWatchTrailer');
  const btnToggleWatchlist = document.getElementById('btnToggleWatchlist');

  if (posterImg) posterImg.src = movie.poster || movie.backdrop;
  if (qualityBadge) qualityBadge.textContent = movie.quality || '1080P VIP';

  // Determine starting episode
  let targetEp = 1;
  let watchBtnText = '▶ Xem Phim Ngay';
  if (userProgress && userProgress.episodeNumber) {
    targetEp = userProgress.episodeNumber;
    watchBtnText = `▶ Tiếp Tục Xem Tập ${targetEp}`;
  } else if (movie.type === 'series' && movie.seasons?.[0]?.episodes?.[0]) {
    targetEp = movie.seasons[0].episodes[0].episodeNumber || 1;
    watchBtnText = `▶ Xem Phim (Tập ${targetEp})`;
  }

  if (btnWatchNow) {
    btnWatchNow.textContent = watchBtnText;
    btnWatchNow.onclick = () => {
      window.location.href = `watch.html?id=${movie.id}&ep=${targetEp}`;
    };
  }

  // Trailer Teaser
  if (btnWatchTrailer) {
    if (movie.trailerUrl) {
      btnWatchTrailer.onclick = () => {
        openTrailerPopup(movie.trailerUrl, movie.title);
      };
    } else {
      btnWatchTrailer.style.display = 'none';
    }
  }

  // Watchlist Toggle
  let isSaved = watchlist.includes(movie.id);
  updateWatchlistBtnState(btnToggleWatchlist, isSaved);

  if (btnToggleWatchlist) {
    btnToggleWatchlist.onclick = async () => {
      isSaved = await window.CineAPI.toggleWatchlist(movie.id);
      updateWatchlistBtnState(btnToggleWatchlist, isSaved);
      const updatedList = await window.CineAPI.getWatchlist();
      if (navBadge) {
        navBadge.textContent = updatedList.length;
        navBadge.style.display = updatedList.length > 0 ? 'inline-block' : 'none';
      }
      window.showToast?.(isSaved ? 'Đã thêm vào danh sách yêu thích!' : 'Đã xóa khỏi danh sách!', 'success');
    };
  }

  // 5. Render Titles, Pills & Metadata Table
  const titleVi = document.getElementById('detailTitleVi');
  const titleEn = document.getElementById('detailTitleEn');
  const ratingPill = document.getElementById('detailRatingPill');
  const statusPill = document.getElementById('detailStatusPill');
  const qualityPill = document.getElementById('detailQualityPill');
  const yearPill = document.getElementById('detailYearPill');
  const durationPill = document.getElementById('detailDurationPill');
  const countryPill = document.getElementById('detailCountryPill');
  const agePill = document.getElementById('detailAgePill');
  const genresBox = document.getElementById('detailGenresBox');

  if (titleVi) titleVi.textContent = movie.title;
  if (titleEn) titleEn.textContent = movie.originalTitle || '';
  if (ratingPill) ratingPill.textContent = `★ ${(movie.rating || 9.0).toFixed(1)} IMDb`;
  
  // Calculate status text
  let allEpisodes = [];
  if (movie.type === 'series' && movie.seasons) {
    movie.seasons.forEach(s => {
      if (s.episodes) allEpisodes.push(...s.episodes);
    });
  }

  if (statusPill) {
    statusPill.textContent = movie.type === 'series'
      ? (allEpisodes.length > 0 ? `Hoàn tất (${allEpisodes.length}/${allEpisodes.length} Tập)` : 'Đang phát sóng')
      : 'Bản Đẹp Chuẩn Rạp';
  }

  if (qualityPill) qualityPill.textContent = `${movie.quality || '1080p Full HD'} • Vietsub`;
  if (yearPill) yearPill.textContent = movie.releaseYear || '2026';
  if (durationPill) durationPill.textContent = movie.duration || (movie.type === 'series' ? `${allEpisodes.length} tập` : '120 phút');
  if (countryPill) countryPill.textContent = movie.country || 'Quốc tế';
  if (agePill) agePill.textContent = movie.ageRating || '16+';

  // Genres Pills
  if (genresBox && movie.genres) {
    genresBox.innerHTML = movie.genres.map(g => `
      <a href="search.html?genre=${encodeURIComponent(g)}" class="genre-tag-pill">
        ${g}
      </a>
    `).join('');
  }

  // Definition Table
  const directorEl = document.getElementById('detailDirector');
  const countryEl = document.getElementById('detailCountry');
  const castEl = document.getElementById('detailCast');
  const durationEl = document.getElementById('detailDuration');
  const typeEl = document.getElementById('detailType');
  const viewsEl = document.getElementById('detailViews');
  const overviewEl = document.getElementById('detailOverview');

  if (directorEl) directorEl.textContent = movie.director || 'Đang cập nhật';
  if (countryEl) countryEl.textContent = movie.country || 'Quốc tế';
  if (castEl) {
    castEl.innerHTML = (movie.cast && movie.cast.length > 0)
      ? movie.cast.map(c => `<a href="search.html?q=${encodeURIComponent(c)}">${c}</a>`).join(', ')
      : 'Đang cập nhật';
  }
  if (durationEl) durationEl.textContent = movie.duration || 'Đang cập nhật';
  if (typeEl) typeEl.textContent = movie.type === 'series' ? 'Phim bộ dài tập' : 'Phim lẻ điện ảnh';
  if (viewsEl) viewsEl.textContent = `${(movie.views || 18450).toLocaleString()} lượt xem`;
  if (overviewEl) overviewEl.textContent = movie.overview || 'Nội dung phim đang được cập nhật.';

  // 6. Render Episode Selector Block (MotChill Signature)
  setupEpisodesBlock(movie, allEpisodes);

  // 7. Render Stream Servers Preview
  setupServersPreview(movie);

  // 8. Render Related Movies
  setupRelatedMovies(movie);

  // 9. Setup Interactive Star Rating
  setupStarRating(movie);

  // 10. Setup MotChill Comments & Reviews (SQLite Backed)
  setupCommentsSection(movie);

  // 11. Setup Live Search Autocomplete on Navbar
  setupLiveSearch();
});

function updateWatchlistBtnState(btn, isSaved) {
  if (!btn) return;
  btn.textContent = isSaved ? '✓ Đã Yêu Thích' : '❤️ Yêu Thích';
  btn.classList.toggle('active', isSaved);
}

/**
 * Setup Episode Selector Block
 */
function setupEpisodesBlock(movie, allEpisodes) {
  const section = document.getElementById('detailEpisodesSection');
  const totalEpBadge = document.getElementById('detailTotalEpBadge');
  const rangeTabs = document.getElementById('detailEpRangeTabs');
  const epGrid = document.getElementById('detailEpGrid');
  const searchInput = document.getElementById('detailEpSearchInput');

  if (!section || !epGrid) return;

  if (movie.type !== 'series' || allEpisodes.length === 0) {
    if (totalEpBadge) totalEpBadge.textContent = '1 tập';
    if (searchInput) searchInput.style.display = 'none';
    if (rangeTabs) rangeTabs.style.display = 'none';

    epGrid.innerHTML = `
      <button class="detail-ep-btn" onclick="window.location.href='watch.html?id=${movie.id}'" style="grid-column: span 3; padding: 12px 18px;">
        <span style="font-size: 14px; font-weight: 800; color: #ff304f;">▶ Xem Bản Đầy Đủ</span>
        <span style="font-size: 11px; opacity: 0.8;">Full HD 1080p • Vietsub</span>
      </button>
    `;
    return;
  }

  if (totalEpBadge) totalEpBadge.textContent = `${allEpisodes.length} tập`;

  const chunkSize = 40;
  let activeChunk = 0;

  function renderGrid(episodesSubset) {
    epGrid.innerHTML = episodesSubset.map(ep => `
      <button class="detail-ep-btn" 
              onclick="window.location.href='watch.html?id=${movie.id}&ep=${ep.episodeNumber}'"
              title="${ep.title}">
        <span>Tập ${ep.episodeNumber < 10 ? '0' + ep.episodeNumber : ep.episodeNumber}</span>
        <span style="font-size: 10px; color: var(--text-muted);">${ep.duration || 'Full HD'}</span>
      </button>
    `).join('');
  }

  if (allEpisodes.length > chunkSize && rangeTabs) {
    rangeTabs.style.display = 'flex';
    const totalChunks = Math.ceil(allEpisodes.length / chunkSize);
    rangeTabs.innerHTML = Array.from({ length: totalChunks }).map((_, idx) => {
      const start = idx * chunkSize + 1;
      const end = Math.min((idx + 1) * chunkSize, allEpisodes.length);
      return `
        <button class="ep-range-tab ${idx === activeChunk ? 'active' : ''}" data-chunk="${idx}">
          Tập ${start} - ${end}
        </button>
      `;
    }).join('');

    rangeTabs.querySelectorAll('.ep-range-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        rangeTabs.querySelectorAll('.ep-range-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeChunk = parseInt(tab.dataset.chunk, 10);
        const subset = allEpisodes.slice(activeChunk * chunkSize, (activeChunk + 1) * chunkSize);
        renderGrid(subset);
      });
    });

    const initialSubset = allEpisodes.slice(0, chunkSize);
    renderGrid(initialSubset);
  } else {
    if (rangeTabs) rangeTabs.style.display = 'none';
    renderGrid(allEpisodes);
  }

  // Fast Episode Search
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        const subset = allEpisodes.slice(activeChunk * chunkSize, (activeChunk + 1) * chunkSize);
        renderGrid(subset);
        return;
      }
      const filtered = allEpisodes.filter(e => 
        e.episodeNumber.toString().includes(q) || e.title.toLowerCase().includes(q)
      );
      renderGrid(filtered);
    });
  }
}

/**
 * Setup Stream Servers Preview
 */
async function setupServersPreview(movie) {
  const container = document.getElementById('detailServersList');
  if (!container) return;

  try {
    const sources = await window.CineAPI.getVideoSources(movie.id, 1);
    if (!sources || sources.length === 0) {
      container.innerHTML = `
        <span style="font-size: 13px; color: var(--text-muted);">
          🟢 Server Mặc Định (HLS 1080p VIP Stream)
        </span>
      `;
      return;
    }

    container.innerHTML = sources.map((s, idx) => `
      <div style="background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); padding: 8px 16px; border-radius: 8px; font-size: 12px; font-weight: 700; color: #f5f5f7; display: flex; align-items: center; gap: 8px;">
        <span style="color: ${s.sourceType === 'hls' ? '#10b981' : '#60a5fa'};">●</span>
        <span>${s.serverName}</span>
        <span style="font-size: 10px; background: rgba(255,23,56,0.15); color: #ff304f; padding: 1px 6px; border-radius: 4px;">
          ${(s.sourceType || 'hls').toUpperCase()}
        </span>
      </div>
    `).join('');
  } catch (e) {
    console.warn('Error loading servers preview:', e);
  }
}

/**
 * Setup Related Movies Section
 */
async function setupRelatedMovies(movie) {
  const section = document.getElementById('detailRelatedSection');
  if (!section) return;

  try {
    const all = await window.CineAPI.getMovies();
    const related = all.filter(m => m.id !== movie.id && (
      m.country === movie.country ||
      (m.genres && movie.genres && m.genres.some(g => movie.genres.includes(g)))
    )).slice(0, 10);

    if (related.length === 0) return;

    section.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">
          <span>🎬 Phim Cùng Thể Loại & Đề Cử</span>
        </h2>
        <a href="search.html?genre=${encodeURIComponent(movie.genres?.[0] || '')}" class="section-more-link">
          Xem tất cả →
        </a>
      </div>

      <div class="carousel-wrap">
        <button onclick="window.scrollRow('detailRelatedTrack', -1)" class="carousel-nav-btn carousel-prev" aria-label="Cuộn trái">❮</button>
        <div id="detailRelatedTrack" class="carousel-track no-scrollbar">
          ${related.map(m => `
            <div class="movie-card" onclick="window.location.href='movie.html?id=${m.id}'">
              <div class="card-poster">
                <img src="${m.poster || m.backdrop}" alt="${m.title}" loading="lazy">
                <div class="card-glare"></div>
                <span class="card-quality-badge">${m.quality || '1080P'}</span>
                <div class="card-hover-overlay">
                  <div class="card-action-bar">
                    <button class="btn-card-circle btn-play-red">▶</button>
                  </div>
                  <div style="font-size: 11px; font-weight: 700; color: #10b981;">
                    ★ ${(m.rating || 9.0).toFixed(1)}
                  </div>
                </div>
              </div>
              <div class="card-info">
                <div class="card-title">${m.title}</div>
                <div class="card-submeta">
                  <span>${m.releaseYear}</span>
                  <span class="card-rating">★ ${(m.rating || 9.0).toFixed(1)}</span>
                  <span>${m.country}</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        <button onclick="window.scrollRow('detailRelatedTrack', 1)" class="carousel-nav-btn carousel-next" aria-label="Cuộn phải">❯</button>
      </div>
    `;
  } catch (e) {
    console.warn('Error loading related movies:', e);
  }
}

/**
 * Trailer Teaser Popup Modal
 */
function openTrailerPopup(url, title) {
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
    <div style="padding: 22px;">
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
}

/**
 * Setup Live Search Autocomplete on Navbar
 */
function setupLiveSearch() {
  const searchInput = document.getElementById('navSearchInput');
  const dropdown = document.getElementById('navSearchDropdown');
  if (!searchInput || !dropdown) return;

  let debounceTimer = null;
  searchInput.addEventListener('input', async () => {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim().toLowerCase();
    if (!query) {
      dropdown.classList.remove('show');
      return;
    }

    debounceTimer = setTimeout(async () => {
      const all = await window.CineAPI.getMovies();
      const matches = all.filter(m => 
        m.title.toLowerCase().includes(query) ||
        (m.originalTitle && m.originalTitle.toLowerCase().includes(query))
      ).slice(0, 5);

      if (matches.length === 0) {
        dropdown.innerHTML = `
          <div style="padding: 14px; text-align: center; color: var(--text-muted); font-size: 13px;">
            Không tìm thấy phim phù hợp
          </div>
        `;
      } else {
        dropdown.innerHTML = matches.map(m => `
          <div class="search-dropdown-item" onclick="window.location.href='movie.html?id=${m.id}'">
            <img src="${m.poster || m.backdrop}" alt="${m.title}" class="search-dropdown-thumb">
            <div class="search-dropdown-info">
              <div class="search-dropdown-title">${m.title}</div>
              <div class="search-dropdown-sub">
                <span style="color: #f59e0b; font-weight: 700;">★ ${(m.rating || 9.0).toFixed(1)}</span>
                <span>•</span>
                <span>${m.releaseYear}</span>
                <span>•</span>
                <span>${m.country}</span>
              </div>
            </div>
          </div>
        `).join('');
      }
      dropdown.classList.add('show');
    }, 180);
  });

  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && searchInput.value.trim()) {
      window.location.href = `search.html?q=${encodeURIComponent(searchInput.value.trim())}`;
    }
  });

  document.addEventListener('click', (e) => {
    if (!searchInput.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.remove('show');
    }
  });
}

// Global Horizontal Scroll Function
window.scrollRow = function(trackId, direction) {
  const track = document.getElementById(trackId);
  if (!track) return;
  const amount = track.clientWidth * 0.75 * direction;
  track.scrollBy({ left: amount, behavior: 'smooth' });
};

/**
 * Setup MotChill Star Rating Widget
 */
function setupStarRating(movie) {
  const container = document.getElementById('interactiveStarPicker');
  const scoreDisplay = document.getElementById('detailRatingScoreDisplay');
  const votesDisplay = document.getElementById('detailRatingVotesDisplay');
  if (!container) return;

  // Render 10 stars
  container.innerHTML = Array.from({ length: 10 }, (_, i) => `
    <span class="comment-star-btn" data-val="${i + 1}" style="cursor: pointer; padding: 2px;">★</span>
  `).join('');

  const stars = container.querySelectorAll('.comment-star-btn');
  const currentRating = Math.round(movie.rating || 9);

  function highlightStars(val) {
    stars.forEach((s, idx) => {
      if (idx < val) {
        s.classList.add('active');
      } else {
        s.classList.remove('active');
      }
    });
  }

  highlightStars(currentRating);
  if (votesDisplay) {
    votesDisplay.textContent = `${(movie.views ? Math.round(movie.views / 28) : 520).toLocaleString()} lượt đánh giá`;
  }

  stars.forEach(star => {
    star.addEventListener('mouseenter', () => {
      const val = parseInt(star.getAttribute('data-val'), 10);
      highlightStars(val);
    });

    star.addEventListener('mouseleave', () => {
      highlightStars(currentRating);
    });

    star.addEventListener('click', async () => {
      const score = parseInt(star.getAttribute('data-val'), 10);
      try {
        const res = await fetch(`/api/movies/${movie.id}/rate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ score, userId: 'user_vietnam_01' })
        });
        const data = await res.json();
        if (data.success && data.result) {
          movie.rating = data.result.rating;
          if (scoreDisplay) scoreDisplay.innerHTML = `★ ${data.result.rating.toFixed(1)} <span style="font-size: 13px; color: #9ca3af; font-weight: 400;">/ 10</span>`;
          if (votesDisplay) votesDisplay.textContent = `${data.result.totalVotes} lượt đánh giá thực tế`;
          highlightStars(Math.round(data.result.rating));
          window.showToast?.(`Cảm ơn bạn đã chấm ${score}/10 sao cho phim!`, 'success');
        }
      } catch (err) {
        console.error('Lỗi vote sao:', err);
      }
    });
  });
}

/**
 * Setup MotChill Comments Section (SQLite Backed)
 */
async function setupCommentsSection(movie) {
  const container = document.getElementById('commentsListContainer');
  const countPill = document.getElementById('commentsCountPill');
  const form = document.getElementById('commentForm');
  const authorInput = document.getElementById('commentAuthorInput');
  const contentInput = document.getElementById('commentContentInput');
  const submitBtn = document.getElementById('btnSubmitComment');
  const starBtns = document.querySelectorAll('#commentFormStars .comment-star-btn');
  const selectedScoreDisplay = document.getElementById('commentSelectedScore');
  if (!container) return;

  let chosenRating = 10;

  // Star selector in form
  starBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      chosenRating = parseInt(btn.getAttribute('data-score'), 10);
      starBtns.forEach((b, idx) => {
        if (idx < chosenRating) b.classList.add('active');
        else b.classList.remove('active');
      });
      if (selectedScoreDisplay) selectedScoreDisplay.textContent = `${chosenRating}/10`;
    });
  });

  // Fetch comments
  async function loadComments() {
    try {
      const res = await fetch(`/api/movies/${movie.id}/comments`);
      const comments = await res.json();
      if (countPill) countPill.textContent = comments.length;

      if (!comments || comments.length === 0) {
        container.innerHTML = `
          <div style="padding: 24px; text-align: center; color: var(--text-dim); font-size: 13px;">
            Chưa có bình luận nào cho bộ phim này. Hãy là người đầu tiên chia sẻ cảm nghĩ!
          </div>
        `;
        return;
      }

      container.innerHTML = comments.map(c => `
        <div class="comment-item" id="comment_${c.id}">
          <img src="${c.userAvatar}" alt="${c.userName}" class="comment-user-avatar" style="width: 38px; height: 38px;">
          <div class="comment-body">
            <div class="comment-top-row">
              <div class="comment-author-name">
                <span>${c.userName}</span>
                ${c.episodeNumber ? `<span class="comment-author-ep">Tập ${c.episodeNumber}</span>` : ''}
                <span style="color: #f59e0b; font-size: 11px; margin-left: 4px;">★ ${c.rating}/10</span>
              </div>
              <span class="comment-time">${formatTimeAgo(c.createdAt)}</span>
            </div>
            <div class="comment-text">${escapeHtml(c.content)}</div>
            <div class="comment-footer-actions">
              <button class="comment-like-btn" onclick="window.likeComment('${c.id}')">
                👍 <span id="like_count_${c.id}">${c.likes}</span> Thích
              </button>
              <button class="comment-like-btn" onclick="document.getElementById('commentContentInput')?.focus()">
                💬 Trả lời
              </button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (err) {
      console.error('Lỗi tải bình luận:', err);
    }
  }

  // Submit comment
  if (submitBtn) {
    submitBtn.addEventListener('click', async () => {
      const content = contentInput.value.trim();
      const userName = authorInput.value.trim() || 'Khán Giả CineStream';
      if (!content) {
        window.showToast?.('Vui lòng nhập nội dung bình luận!', 'warning');
        contentInput.focus();
        return;
      }

      submitBtn.disabled = true;
      submitBtn.textContent = 'Đang gửi...';

      try {
        const res = await fetch(`/api/movies/${movie.id}/comments`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userName,
            userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80',
            rating: chosenRating,
            content,
            episodeNumber: movie.type === 'series' ? 1 : null
          })
        });

        const data = await res.json();
        if (data.success && data.comment) {
          contentInput.value = '';
          window.showToast?.('Bình luận của bạn đã được đăng thành công!', 'success');
          loadComments();
        } else {
          window.showToast?.(data.error || 'Lỗi khi gửi bình luận', 'error');
        }
      } catch (err) {
        console.error('Lỗi gửi comment:', err);
        window.showToast?.('Không thể kết nối máy chủ để lưu bình luận', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '💬 Gửi Bình Luận';
      }
    });
  }

  loadComments();
}

// Global Like Comment function
window.likeComment = async function(commentId) {
  try {
    const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      const el = document.getElementById(`like_count_${commentId}`);
      if (el) el.textContent = data.likes;
      window.showToast?.('Cảm ơn bạn đã thích bình luận!', 'info');
    }
  } catch (err) {
    console.error('Lỗi thích bình luận:', err);
  }
};

function formatTimeAgo(dateStr) {
  if (!dateStr) return 'Vừa xong';
  const diffSec = Math.floor((new Date() - new Date(dateStr)) / 1000);
  if (diffSec < 60) return 'Vừa xong';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} phút trước`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} giờ trước`;
  return `${Math.floor(diffSec / 86400)} ngày trước`;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
