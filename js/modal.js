/**
 * CINESTREAM - CỬA SỔ CHI TIẾT PHIM 3D CINEMA (DETAIL MODAL JS)
 */

window.CineModal = {
  currentMovie: null,
  allMovies: [],
  activeTrailerHls: null,

  formatEpisodeLabel(ep) {
    if (!ep) return '';
    const num = ep.episodeNumber;
    const rawTitle = (ep.title || '').trim();
    const cleaned = rawTitle.replace(/^(?:tập\s*)+/i, '').trim();
    if (!cleaned || cleaned === String(num) || cleaned === String(num).padStart(2, '0')) {
      return `Tập ${num}`;
    }
    return `Tập ${num}: ${rawTitle.replace(/^(?:tập\s*)+/i, 'Tập ')}`;
  },

  init(movies) {
    this.allMovies = movies;
    this.bindEvents();
  },

  bindEvents() {
    if (this._eventsBound) return;
    this._eventsBound = true;
    const modalOverlay = document.getElementById('movieModalOverlay');
    const closeBtn = document.getElementById('modalCloseBtn');

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.close());
    }

    if (modalOverlay) {
      modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) this.close();
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.close();
    });
  },

  openTrailer(url, title = 'Trailer') {
    const overlay = document.getElementById('movieModalOverlay');
    const content = document.getElementById('modalDynamicContent');
    if (!overlay || !content || !url) return;

    this.bindEvents();

    if (this.activeTrailerHls) {
      this.activeTrailerHls.destroy();
      this.activeTrailerHls = null;
    }

    let playerHtml = '';
    let isHlsStream = false;
    const cleanUrl = url.trim();

    if (cleanUrl.includes('youtube.com/watch?v=')) {
      const videoId = cleanUrl.split('v=')[1]?.split('&')[0];
      const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      playerHtml = `<iframe src="${embedUrl}" referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top:0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else if (cleanUrl.includes('youtu.be/')) {
      const videoId = cleanUrl.split('youtu.be/')[1]?.split('?')[0];
      const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
      playerHtml = `<iframe src="${embedUrl}" referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top:0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    } else if (cleanUrl.includes('.m3u8')) {
      isHlsStream = true;
      playerHtml = `<video id="trailerModalVideo" controls autoplay playsinline style="position: absolute; top:0; left: 0; width: 100%; height: 100%; background: #000;"></video>`;
    } else if (cleanUrl.includes('.mp4')) {
      playerHtml = `<video id="trailerModalVideo" src="${cleanUrl}" controls autoplay playsinline style="position: absolute; top:0; left: 0; width: 100%; height: 100%; background: #000;"></video>`;
    } else {
      playerHtml = `<iframe src="${cleanUrl}" style="position: absolute; top:0; left: 0; width: 100%; height: 100%; border: 0;" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    }

    content.innerHTML = `
      <div style="padding: 22px;">
        <h3 style="font-family: var(--font-heading); font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 14px; padding-right: 40px;">
          🎬 Trailer: ${title}
        </h3>
        <div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; background: #000; box-shadow: 0 10px 30px rgba(0,0,0,0.8);">
          ${playerHtml}
        </div>
      </div>
    `;

    overlay.classList.add('active');

    if (isHlsStream) {
      const videoEl = document.getElementById('trailerModalVideo');
      if (videoEl) {
        if (window.Hls && window.Hls.isSupported()) {
          const hls = new window.Hls();
          hls.loadSource(cleanUrl);
          hls.attachMedia(videoEl);
          hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
            videoEl.play().catch(() => {});
          });
          this.activeTrailerHls = hls;
        } else if (videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          videoEl.src = cleanUrl;
          videoEl.play().catch(() => {});
        }
      }
    }
  },

  async open(movieId) {
    const movie = await window.CineAPI.getMovieById(movieId);
    if (!movie) return;
    this.currentMovie = movie;

    const overlay = document.getElementById('movieModalOverlay');
    const content = document.getElementById('modalDynamicContent');
    if (!overlay || !content) return;

    const watchlist = await window.CineAPI.getWatchlist();
    const inList = watchlist.includes(movie.id);

    // Filter similar movies
    const similar = this.allMovies
      .filter(m => m.id !== movie.id && m.genres?.some(g => movie.genres?.includes(g)))
      .slice(0, 6);

    // Build episodes list
    let episodesHtml = '';
    if (movie.type === 'series' && movie.seasons && movie.seasons.length > 0) {
      const s1 = movie.seasons[0];
      episodesHtml = `
        <div style="margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--border-subtle);">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
            <h4 style="font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: #fff; display: flex; align-items: center; gap: 8px;">
              <span>📺 Danh Sách Tập Phim</span>
              <span style="font-size: 11px; background: rgba(255,23,56,0.15); color: #ff304f; padding: 2px 8px; border-radius: 12px; font-weight: 700;">
                ${s1.episodes.length} tập
              </span>
            </h4>
            <span style="font-size: 11px; color: var(--text-muted);">Âm thanh vòm • Thuyết minh / Vietsub</span>
          </div>

          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px;">
            ${s1.episodes.map(ep => {
              const isHls = (ep.sources && ep.sources.some(s => s.sourceType === 'hls')) || (ep.videoUrl && ep.videoUrl.includes('.m3u8'));
              return `
                <div onclick="window.location.href='watch.html?id=${movie.id}&ep=${ep.episodeNumber}'" style="display: flex; gap: 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border-subtle); border-radius: 12px; padding: 10px; cursor: pointer; transition: all 0.25s ease;" onmouseenter="this.style.background='rgba(255,23,56,0.1)'; this.style.borderColor='rgba(255,23,56,0.4)';" onmouseleave="this.style.background='rgba(255,255,255,0.04)'; this.style.borderColor='var(--border-subtle)';">
                  <div style="width: 86px; aspect-ratio: 16/9; border-radius: 6px; overflow: hidden; position: relative; background: #000; flex-shrink: 0;">
                    <img src="${ep.thumbnail || movie.backdrop || movie.poster}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy">
                    <span style="position: absolute; bottom: 2px; right: 2px; background: rgba(0,0,0,0.85); font-size: 9px; padding: 1px 4px; border-radius: 3px; color: #fff;">${ep.duration || '45p'}</span>
                  </div>
                  <div style="display: flex; flex-direction: column; justify-content: center; min-width: 0;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <div style="font-size: 12px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                        ${this.formatEpisodeLabel(ep)}
                      </div>
                      ${isHls ? '<span style="font-size: 9px; font-weight: 800; background: rgba(16,185,129,0.2); color: #10b981; padding: 1px 4px; border-radius: 3px;">HLS</span>' : ''}
                    </div>
                    <div style="font-size: 11px; color: var(--text-muted); line-height: 1.3; margin-top: 3px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">${ep.overview || 'Xem ngay để khám phá diễn biến tập.'}</div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    // Similar movies
    let similarHtml = '';
    if (similar.length > 0) {
      similarHtml = `
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid var(--border-subtle);">
          <h4 style="font-family: var(--font-heading); font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 14px;">
            🎬 Phim Tương Tự
          </h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 14px;">
            ${similar.map(item => `
              <div onclick="window.CineModal.open('${item.id}')" style="background: #14151b; border-radius: 10px; overflow: hidden; border: 1px solid var(--border-subtle); cursor: pointer; transition: transform 0.2s;" onmouseenter="this.style.transform='translateY(-4px)'" onmouseleave="this.style.transform='translateY(0)'">
                <div style="aspect-ratio: 2/3; width: 100%; overflow: hidden;">
                  <img src="${item.poster}" alt="${item.title}" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy">
                </div>
                <div style="padding: 8px;">
                  <div style="font-size: 11px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${item.title}</div>
                  <div style="font-size: 10px; color: var(--amber-gold); margin-top: 2px;">★ ${(item.rating || 9.0).toFixed(1)}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    const hasValidVideo = (movie.sources && movie.sources.length > 0) || movie.videoUrl;
    const isHls = (movie.sources && movie.sources.some(s => s.sourceType === 'hls')) || (movie.videoUrl && movie.videoUrl.includes('.m3u8'));

    content.innerHTML = `
      <div class="modal-hero">
        <img src="${movie.backdrop || movie.poster}" alt="${movie.title}">
        <div class="modal-hero-vignette"></div>
        <div class="modal-hero-content">
          <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span class="badge-tag">${isHls ? 'HLS VIP' : (movie.quality || '4K')}</span>
            <span class="badge-rating">★ ${(movie.rating || 9.0).toFixed(1)} / 10</span>
            <span style="font-size: 12px; color: #d1d5db; background: rgba(0,0,0,0.6); padding: 2px 8px; border-radius: 4px; border: 1px solid rgba(255,255,255,0.2);">${movie.ageRating || '16+'}</span>
            <span style="font-size: 12px; color: #10b981; font-weight: 700;">Full HD 1080p</span>
          </div>
          <h2 style="font-family: var(--font-heading); font-size: 32px; font-weight: 900; color: #fff; text-shadow: 0 4px 15px rgba(0,0,0,0.9); line-height: 1.15; letter-spacing: -0.5px;">
            ${movie.title}
          </h2>
          <p style="font-size: 13px; color: var(--text-muted); font-style: italic; margin-top: 4px;">
            ${movie.originalTitle || ''}
          </p>
        </div>
      </div>

      <div class="modal-body">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 12px; padding-bottom: 20px; border-bottom: 1px solid var(--border-subtle);">
          ${hasValidVideo ? `
            <button onclick="window.location.href='watch.html?id=${movie.id}'" class="btn-primary" style="padding: 11px 26px; font-size: 14px;">
              ▶ Xem Phim Ngay
            </button>
          ` : `
            <a href="${movie.sourceWebsiteUrl || '#'}" target="_blank" class="btn-secondary" style="padding: 11px 20px; font-size: 14px; color: #f59e0b; border-color: rgba(245,158,11,0.4);">
              🌐 Mở trang nguồn phim (Chưa có luồng phát)
            </a>
          `}
          <button id="modalWatchlistBtn" onclick="window.CineModal.toggleWatchlist()" class="btn-secondary" style="padding: 11px 18px; font-size: 13px;">
            ${inList ? '✓ Đã Lưu Yêu Thích' : '+ Danh Sách Của Tôi'}
          </button>
          <button onclick="window.CineModal.shareMovie('${movie.title}')" class="btn-secondary" style="padding: 11px 16px; font-size: 13px;">
            🔗 Chia Sẻ
          </button>
          <div style="margin-left: auto; display: flex; align-items: center; gap: 4px; background: rgba(0,0,0,0.5); padding: 6px 12px; border-radius: 8px; border: 1px solid var(--border-subtle); font-size: 12px; color: var(--text-muted);">
            <span>Đánh giá:</span>
            ${[1, 2, 3, 4, 5].map(star => `
              <span onclick="window.showToast('Cảm ơn bạn đã đánh giá ${star * 2}/10 sao!', 'success')" style="cursor: pointer; font-size: 15px; color: var(--amber-gold);" title="${star * 2} sao">★</span>
            `).join('')}
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 24px; margin-top: 20px;">
          <div>
            <h4 style="font-size: 11px; font-weight: 800; text-transform: uppercase; color: var(--text-muted); margin-bottom: 8px; letter-spacing: 0.5px;">Cốt Truyện Điện Ảnh</h4>
            <p style="font-size: 14px; color: #d1d5db; line-height: 1.65;">${movie.overview || 'Đang cập nhật nội dung chi tiết cho bộ phim này.'}</p>
            <div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px;">
              ${(movie.genres || []).map(g => `
                <span style="font-size: 11px; font-weight: 700; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); padding: 4px 10px; border-radius: 6px; color: #e5e7eb;">${g}</span>
              `).join('')}
            </div>
          </div>

          <div style="background: rgba(20, 21, 27, 0.6); border: 1px solid var(--border-subtle); border-radius: 14px; padding: 18px; font-size: 12px; display: flex; flex-direction: column; gap: 10px;">
            <div><span style="color: var(--text-muted);">Năm phát hành:</span> <strong style="color: #fff; margin-left: 4px;">${movie.releaseYear}</strong></div>
            <div><span style="color: var(--text-muted);">Quốc gia:</span> <strong style="color: #fff; margin-left: 4px;">${movie.country}</strong></div>
            <div><span style="color: var(--text-muted);">Thời lượng:</span> <strong style="color: #fff; margin-left: 4px;">${movie.duration}</strong></div>
            <div><span style="color: var(--text-muted);">Đạo diễn:</span> <strong style="color: #fff; margin-left: 4px;">${movie.director || 'Chưa rõ'}</strong></div>
            <div><span style="color: var(--text-muted);">Diễn viên:</span> <strong style="color: #d1d5db; margin-left: 4px;">${(movie.cast || []).join(', ') || 'Đang cập nhật'}</strong></div>
            ${movie.sourceWebsiteUrl ? `
              <div style="border-top: 1px solid var(--border-subtle); padding-top: 8px; margin-top: 2px;">
                <span style="color: var(--text-muted);">Nguồn tham khảo:</span>
                <a href="${movie.sourceWebsiteUrl}" target="_blank" style="color: #60a5fa; display: block; font-family: monospace; font-size: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-top: 2px;">${movie.sourceWebsiteUrl}</a>
              </div>
            ` : ''}
          </div>
        </div>

        ${episodesHtml}
        ${similarHtml}
      </div>
    `;

    overlay.classList.add('active');
  },

  close() {
    if (this.activeTrailerHls) {
      this.activeTrailerHls.destroy();
      this.activeTrailerHls = null;
    }
    const overlay = document.getElementById('movieModalOverlay');
    const content = document.getElementById('modalDynamicContent');
    if (overlay) overlay.classList.remove('active');
    if (content) content.innerHTML = '';
    this.currentMovie = null;
  },

  async toggleWatchlist() {
    if (!this.currentMovie) return;
    const isAdded = await window.CineAPI.toggleWatchlist(this.currentMovie.id);
    const btn = document.getElementById('modalWatchlistBtn');
    if (btn) {
      btn.innerHTML = isAdded ? '✓ Đã Lưu Yêu Thích' : '+ Danh Sách Của Tôi';
    }
    window.showToast(isAdded ? `Đã thêm "${this.currentMovie.title}" vào danh sách!` : `Đã xóa khỏi danh sách yêu thích.`, 'success');
  },

  shareMovie(title) {
    navigator.clipboard.writeText(window.location.href);
    window.showToast(`Đã sao chép liên kết chia sẻ phim "${title}"!`, 'success');
  }
};
