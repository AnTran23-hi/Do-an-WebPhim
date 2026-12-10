/**
 * CINESTREAM - TRÌNH PHÁT VIDEO ĐA NGUỒN 3D CINEMA (PLAYER JS)
 * Nâng cấp: Chế độ Rạp Chiếu (Theater Dimmer), Lưới Tập Phim Đầy Đủ (phimmotchill style),
 * Ambilight Đồng Bộ Thời Gian Thực, Server Switcher Ngoài & Trong, Phím Tắt Tiện Ích
 */

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const movieId = urlParams.get('id') || 'tien-nghich';
  const episodeNum = parseInt(urlParams.get('ep') || '1', 10);
  const preferredServerIdx = parseInt(urlParams.get('server') || '0', 10);

  // 1. Fetch movie details
  const movie = await window.CineAPI.getMovieById(movieId);
  if (!movie) {
    alert('Không tìm thấy thông tin bộ phim!');
    window.location.href = 'index.html';
    return;
  }

  // Update Page Title
  document.title = `${movie.title} • CineStream 3D Player`;

  // 2. DOM Elements
  const video = document.getElementById('mainVideo');
  const embedFrame = document.getElementById('embedPlayerFrame');
  const playerWrap = document.getElementById('playerWrapper');
  const ambientGlow = document.getElementById('ambientGlow');
  const playBtn = document.getElementById('btnPlay');
  const prevEpBtn = document.getElementById('btnPrevEp');
  const nextEpBtn = document.getElementById('btnNextEp');
  const rewindBtn = document.getElementById('btnRewind');
  const forwardBtn = document.getElementById('btnForward');
  const muteBtn = document.getElementById('btnMute');
  const volumeSlider = document.getElementById('volumeSlider');
  const fullscreenBtn = document.getElementById('btnFullscreen');
  const timeDisplay = document.getElementById('timeDisplay');
  const progressWrap = document.getElementById('progressWrap');
  const progressFill = document.getElementById('progressFill');
  const bufferBar = document.getElementById('bufferBar');
  const seekTooltip = document.getElementById('seekTooltip');
  const spinner = document.getElementById('bufferingSpinner');
  const topBar = document.getElementById('playerTopBar');
  const bottomBar = document.getElementById('playerBottomBar');
  const settingsBtn = document.getElementById('btnSettings');
  const settingsPopup = document.getElementById('settingsPopup');
  const ambientBtn = document.getElementById('btnAmbientToggle');
  const drawerBtn = document.getElementById('btnEpisodesDrawer');
  const drawer = document.getElementById('episodeDrawer');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const autoNextPrompt = document.getElementById('autoNextPrompt');
  const autoNextTitle = document.getElementById('autoNextTitle');
  const btnPlayNextNow = document.getElementById('btnPlayNextNow');
  const btnCancelNextPrompt = document.getElementById('btnCancelNextPrompt');
  const errorOverlay = document.getElementById('playerErrorOverlay');
  const errorHeading = document.getElementById('errorHeading');
  const errorDesc = document.getElementById('errorDescription');
  const errorServerList = document.getElementById('errorServerList');
  const btnRetryCurrent = document.getElementById('btnRetryCurrentSource');
  const btnOpenSourceUrl = document.getElementById('btnOpenSourceUrl');
  const serverPillsContainer = document.getElementById('serverPillsContainer');
  const pageServerPills = document.getElementById('pageServerPills');
  const qualityBadge = document.getElementById('playerQualityBadge');
  const headingEl = document.getElementById('playerHeading');
  const subEl = document.getElementById('playerSub');

  // 3. Determine Episode & Episode List
  let currentEpisode = null;
  let allEpisodes = [];

  if (movie.type === 'series' && movie.seasons && movie.seasons.length > 0) {
    movie.seasons.forEach(s => {
      if (s.episodes) allEpisodes.push(...s.episodes);
    });
    currentEpisode = allEpisodes.find(e => e.episodeNumber === episodeNum) || allEpisodes[0];
  }

  // Update Breadcrumb & Heading
  const breadcrumbCategory = document.getElementById('breadcrumbCategory');
  const breadcrumbTitle = document.getElementById('breadcrumbTitle');
  const breadcrumbEp = document.getElementById('breadcrumbEp');
  const breadcrumbEpSep = document.getElementById('breadcrumbEpSep');

  if (breadcrumbCategory) breadcrumbCategory.textContent = movie.type === 'series' ? 'Phim Bộ' : 'Phim Lẻ';
  if (breadcrumbTitle) {
    breadcrumbTitle.innerHTML = `<a href="movie.html?id=${movie.id}" style="color: #d1d5db; transition: color 0.2s;">${movie.title}</a>`;
  }
  if (currentEpisode && breadcrumbEp && breadcrumbEpSep) {
    breadcrumbEpSep.style.display = 'inline';
    breadcrumbEp.style.display = 'inline';
    breadcrumbEp.textContent = `Tập ${currentEpisode.episodeNumber}`;
  }

  function formatEpisodeHeading(ep) {
    if (!ep) return '';
    const num = ep.episodeNumber;
    const rawTitle = (ep.title || '').trim();
    const cleaned = rawTitle.replace(/^(?:tập\s*)+/i, '').trim();
    if (!cleaned || cleaned === String(num) || cleaned === String(num).padStart(2, '0')) {
      return `Tập ${num}`;
    }
    return `Tập ${num}: ${rawTitle.replace(/^(?:tập\s*)+/i, 'Tập ')}`;
  }

  if (headingEl) {
    headingEl.textContent = currentEpisode
      ? `${movie.title} • ${formatEpisodeHeading(currentEpisode)}`
      : movie.title;
  }
  if (subEl) {
    subEl.textContent = `${movie.quality || '1080p Full HD'} • ${movie.country} • Âm thanh vòm Dolby 5.1`;
  }

  // 4. Fetch Available Video Sources
  let availableSources = [];
  try {
    availableSources = await window.CineAPI.getVideoSources(movie.id, currentEpisode ? currentEpisode.episodeNumber : 1);
  } catch (e) {
    console.warn('Error fetching sources:', e);
  }

  if (!availableSources || availableSources.length === 0) {
    const rawUrl = (currentEpisode && currentEpisode.videoUrl) ? currentEpisode.videoUrl : movie.videoUrl;
    if (rawUrl) {
      const isHls = rawUrl.includes('.m3u8');
      const isYt = rawUrl.includes('youtube.com') || rawUrl.includes('youtu.be');
      availableSources = [{
        id: 'vs_primary',
        serverName: isHls ? 'Server VIP #1 (HLS 1080p)' : isYt ? 'Server YouTube Trailer' : 'Server VIP #1 (MP4)',
        sourceType: isHls ? 'hls' : isYt ? 'youtube' : 'mp4',
        sourceUrl: rawUrl,
        quality: movie.quality || '1080p Full HD',
        language: 'Vietsub',
        status: 'active',
        priority: 1,
      }];
    }
  }

  let activeSourceIndex = (preferredServerIdx >= 0 && preferredServerIdx < availableSources.length) 
    ? preferredServerIdx 
    : 0;
  let currentHlsInstance = null;
  let countdownTimer = null;
  let ambientEnabled = true;

  // 5. Render Server Switcher Pills (both inside player & outside on page)
  function renderAllServerPills() {
    // Inside Player Top Bar
    if (serverPillsContainer) {
      if (availableSources.length <= 1) {
        serverPillsContainer.innerHTML = availableSources[0]
          ? `<span class="server-pill-btn active">${availableSources[0].serverName}</span>`
          : `<span class="server-pill-btn active">Server Chính</span>`;
      } else {
        serverPillsContainer.innerHTML = availableSources.map((src, idx) => `
          <button class="server-pill-btn ${idx === activeSourceIndex ? 'active' : ''}" data-idx="${idx}">
            ${src.serverName}
          </button>
        `).join('');

        serverPillsContainer.querySelectorAll('.server-pill-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx, 10);
            if (idx !== activeSourceIndex) switchSource(idx);
          });
        });
      }
    }

    // Outside Player Row
    if (pageServerPills) {
      pageServerPills.innerHTML = availableSources.map((src, idx) => `
        <button class="action-btn-pill ${idx === activeSourceIndex ? 'active' : ''}" data-idx="${idx}" style="font-size: 12px; padding: 6px 14px;">
          ${idx === activeSourceIndex ? '🟢 ' : '⚪ '}${src.serverName}
        </button>
      `).join('');

      pageServerPills.querySelectorAll('button').forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = parseInt(btn.dataset.idx, 10);
          if (idx !== activeSourceIndex) switchSource(idx);
        });
      });
    }
  }

  // 6. Load & Play Video Stream Function
  function loadActiveStream() {
    hideError();
    const source = availableSources[activeSourceIndex];
    if (!source || !source.sourceUrl) {
      showError('Chưa có nguồn phát khả dụng cho tập này.', 'Vui lòng kiểm tra lại cấu hình hoặc chọn server khác.');
      return;
    }

    const streamUrl = source.sourceUrl.trim();
    const type = source.sourceType || detectSourceType(streamUrl);

    if (qualityBadge) {
      qualityBadge.textContent = type.toUpperCase();
    }

    if (currentHlsInstance) {
      currentHlsInstance.destroy();
      currentHlsInstance = null;
    }

    // YouTube Check
    const ytId = getYouTubeVideoId(streamUrl);
    if (ytId || type === 'youtube') {
      setupEmbedPlayer(`https://www.youtube-nocookie.com/embed/${ytId || streamUrl}?autoplay=1&rel=0&playsinline=1`);
      return;
    }

    // Generic Embed Check
    if (type === 'embed') {
      setupEmbedPlayer(streamUrl);
      return;
    }

    // Direct HLS or MP4 Playback
    embedFrame.style.display = 'none';
    embedFrame.src = 'about:blank';
    video.style.display = 'block';
    video.poster = movie.backdrop || movie.poster;

    bottomBar.querySelector('.player-progress-wrap').style.display = 'block';
    bottomBar.querySelector('.player-controls-left').style.display = 'flex';

    if (type === 'hls' || streamUrl.includes('.m3u8')) {
      if (window.Hls && window.Hls.isSupported()) {
        const hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90,
        });

        hls.loadSource(streamUrl);
        hls.attachMedia(video);

        hls.on(window.Hls.Events.MANIFEST_PARSED, (event, data) => {
          spinner.classList.remove('show');
          buildHlsQualityOptions(hls, data.levels);
          video.play().catch(e => console.log('Auto-play prevented:', e));
        });

        hls.on(window.Hls.Events.ERROR, (event, data) => {
          console.warn('HLS Event Error:', data);
          if (data.fatal) {
            switch (data.type) {
              case window.Hls.ErrorTypes.NETWORK_ERROR:
                hls.startLoad();
                break;
              case window.Hls.ErrorTypes.MEDIA_ERROR:
                hls.recoverMediaError();
                break;
              default:
                hls.destroy();
                showError('Lỗi kết nối luồng phát HLS', 'Không thể kết nối đến máy chủ stream. Bạn có thể đổi sang Server Dự Phòng Embed.');
                break;
            }
          }
        });

        currentHlsInstance = hls;
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = streamUrl;
        video.play().catch(() => {});
      } else {
        showError('Trình duyệt không hỗ trợ HLS', 'Vui lòng sử dụng trình duyệt hiện đại hoặc chuyển sang Server Dự Phòng Embed.');
      }
    } else {
      video.src = streamUrl;
      video.load();
      video.play().catch(() => {});
    }

    renderAllServerPills();
  }

  function setupEmbedPlayer(embedUrl) {
    if (currentHlsInstance) {
      currentHlsInstance.destroy();
      currentHlsInstance = null;
    }
    video.pause();
    video.style.display = 'none';
    embedFrame.style.display = 'block';
    embedFrame.src = embedUrl;
    spinner.classList.remove('show');

    bottomBar.querySelector('.player-progress-wrap').style.display = 'none';
    timeDisplay.textContent = 'Trình phát nhúng';
    playBtn.textContent = '📺';

    renderAllServerPills();
  }

  function detectSourceType(url) {
    if (!url) return 'mp4';
    if (url.includes('.m3u8')) return 'hls';
    if (url.includes('youtube.com') || url.includes('youtu.be')) return 'youtube';
    if (url.includes('/player/') || url.includes('embed') || url.includes('iframe')) return 'embed';
    return 'mp4';
  }

  function switchSource(newIndex) {
    if (newIndex < 0 || newIndex >= availableSources.length) return;
    activeSourceIndex = newIndex;
    window.showToast?.(`Đang chuyển sang: ${availableSources[newIndex].serverName}`, 'info');
    loadActiveStream();
  }

  function showError(title, message) {
    spinner.classList.remove('show');
    errorHeading.textContent = title;
    errorDesc.textContent = message;

    if (availableSources.length > 1) {
      errorServerList.innerHTML = availableSources
        .map((s, idx) => `
          <button class="error-server-btn" data-idx="${idx}">
            ${idx === activeSourceIndex ? '• ' : ''}${s.serverName}
          </button>
        `).join('');

      errorServerList.querySelectorAll('.error-server-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          switchSource(parseInt(btn.dataset.idx, 10));
        });
      });
      errorServerList.style.display = 'flex';
    } else {
      errorServerList.style.display = 'none';
    }

    const sourceWeb = movie.sourceWebsiteUrl || availableSources[activeSourceIndex]?.sourceUrl || '#';
    btnOpenSourceUrl.href = sourceWeb;
    btnOpenSourceUrl.style.display = sourceWeb !== '#' ? 'inline-flex' : 'none';

    errorOverlay.style.display = 'flex';
  }

  function hideError() {
    errorOverlay.style.display = 'none';
  }

  if (btnRetryCurrent) {
    btnRetryCurrent.addEventListener('click', () => {
      loadActiveStream();
    });
  }

  // 7. Render Episode Side Drawer & Prev/Next Buttons
  if (movie.type === 'series' && allEpisodes.length > 0) {
    if (drawerBtn) drawerBtn.style.display = 'flex';

    const epList = document.getElementById('drawerEpisodeList');
    if (epList) {
      epList.innerHTML = allEpisodes.map(ep => `
        <div class="episode-item ${ep.episodeNumber === (currentEpisode?.episodeNumber || 1) ? 'active' : ''}" 
             onclick="window.location.href='watch.html?id=${movie.id}&ep=${ep.episodeNumber}'">
          <div class="ep-thumb-wrap">
            <img src="${ep.thumbnail || movie.backdrop || movie.poster}" alt="Tập ${ep.episodeNumber}" loading="lazy">
          </div>
          <div style="display: flex; flex-direction: column; justify-content: center; min-width: 0;">
            <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              ${formatEpisodeHeading(ep)}
            </div>
            <div style="font-size: 11px; color: var(--text-muted); margin-top: 2px;">${ep.duration || '45 phút'}</div>
          </div>
        </div>
      `).join('');
    }

    const prevEp = allEpisodes.find(e => e.episodeNumber === episodeNum - 1);
    if (prevEpBtn) {
      if (prevEp) {
        prevEpBtn.style.display = 'flex';
        prevEpBtn.addEventListener('click', () => {
          window.location.href = `watch.html?id=${movie.id}&ep=${prevEp.episodeNumber}`;
        });
      } else {
        prevEpBtn.style.display = 'none';
      }
    }

    const nextEp = allEpisodes.find(e => e.episodeNumber === episodeNum + 1);
    if (nextEpBtn) {
      if (nextEp) {
        nextEpBtn.style.display = 'flex';
        nextEpBtn.addEventListener('click', () => {
          window.location.href = `watch.html?id=${movie.id}&ep=${nextEp.episodeNumber}`;
        });
      } else {
        nextEpBtn.style.display = 'none';
      }
    }
  }

  // 8. Render Outside Episodes Grid (phimmotchill style with range tabs)
  setupOutsideEpisodeGrid(movie, allEpisodes, currentEpisode);

  // 9. Render Movie Metadata Section
  setupMovieMetadata(movie, currentEpisode);

  // 10. Render Related Movies Carousel
  setupRelatedMovies(movie);

  // 11. Custom Video Controls Logic
  function togglePlay() {
    if (video.paused || video.ended) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  video.addEventListener('play', () => {
    playBtn.textContent = '❚❚';
    playBtn.title = 'Tạm dừng (Space / K)';
    spinner.classList.remove('show');
  });

  video.addEventListener('pause', () => {
    playBtn.textContent = '▶';
    playBtn.title = 'Phát (Space / K)';
  });

  video.addEventListener('waiting', () => {
    spinner.classList.add('show');
  });

  video.addEventListener('canplay', () => {
    spinner.classList.remove('show');
  });

  video.addEventListener('timeupdate', () => {
    if (video.duration) {
      const pct = (video.currentTime / video.duration) * 100;
      progressFill.style.width = `${pct}%`;
      timeDisplay.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;

      // Auto-Next countdown in final 15 seconds for series
      if (movie.type === 'series' && allEpisodes.length > 0) {
        const nextEp = allEpisodes.find(e => e.episodeNumber === episodeNum + 1);
        if (nextEp && video.duration - video.currentTime <= 15 && !countdownTimer) {
          showAutoNextPrompt(nextEp);
        }
      }
    }
  });

  video.addEventListener('progress', () => {
    if (video.buffered.length > 0 && video.duration) {
      const bufEnd = video.buffered.end(video.buffered.length - 1);
      const bufPct = (bufEnd / video.duration) * 100;
      bufferBar.style.width = `${bufPct}%`;
    }
  });

  playBtn.addEventListener('click', togglePlay);
  video.addEventListener('click', togglePlay);

  rewindBtn.addEventListener('click', () => {
    video.currentTime = Math.max(0, video.currentTime - 10);
    window.showToast?.('↺ Tua lùi 10s', 'info');
  });

  forwardBtn.addEventListener('click', () => {
    video.currentTime = Math.min(video.duration || 10000, video.currentTime + 10);
    window.showToast?.('↻ Tua tới 10s', 'info');
  });

  // Volume & Mute
  function updateVolume(val) {
    video.volume = val;
    video.muted = (val === 0);
    muteBtn.textContent = video.muted ? '🔇' : (val > 0.5 ? '🔊' : '🔉');
  }

  muteBtn.addEventListener('click', () => {
    video.muted = !video.muted;
    muteBtn.textContent = video.muted ? '🔇' : '🔊';
  });

  volumeSlider.addEventListener('input', (e) => {
    updateVolume(parseFloat(e.target.value));
  });

  // Progress Seek
  let isSeeking = false;
  function handleSeek(e) {
    const rect = progressWrap.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (video.duration) {
      video.currentTime = pos * video.duration;
    }
  }

  progressWrap.addEventListener('mousedown', (e) => {
    isSeeking = true;
    handleSeek(e);
  });
  window.addEventListener('mousemove', (e) => {
    if (isSeeking) handleSeek(e);
  });
  window.addEventListener('mouseup', () => {
    isSeeking = false;
  });

  progressWrap.addEventListener('mousemove', (e) => {
    const rect = progressWrap.getBoundingClientRect();
    const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    if (video.duration) {
      const targetSec = pos * video.duration;
      seekTooltip.textContent = formatTime(targetSec);
      seekTooltip.style.left = `${pos * 100}%`;
      seekTooltip.style.display = 'block';
    }
  });

  progressWrap.addEventListener('mouseleave', () => {
    seekTooltip.style.display = 'none';
  });

  // Fullscreen Toggle
  fullscreenBtn.addEventListener('click', () => {
    const stage = document.getElementById('cinemaTheaterStage');
    if (!document.fullscreenElement) {
      if (stage?.requestFullscreen) {
        stage.requestFullscreen();
      } else if (playerWrap.requestFullscreen) {
        playerWrap.requestFullscreen();
      }
      fullscreenBtn.textContent = '✕';
    } else {
      if (document.exitFullscreen) document.exitFullscreen();
      fullscreenBtn.textContent = '⛶';
    }
  });

  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) {
      fullscreenBtn.textContent = '⛶';
    }
  });

  // Ambient Glow Toggle
  ambientBtn.addEventListener('click', () => {
    ambientEnabled = !ambientEnabled;
    ambientGlow.classList.toggle('off', !ambientEnabled);
    ambientBtn.style.opacity = ambientEnabled ? '1' : '0.5';
    window.showToast?.(`Hiệu ứng đèn rạp: ${ambientEnabled ? 'BẬT' : 'TẮT'}`, 'info');
  });

  // Auto-Next Prompt
  function showAutoNextPrompt(nextEp) {
    let remaining = 6;
    autoNextTitle.textContent = formatEpisodeHeading(nextEp);
    autoNextPrompt.classList.add('show');

    countdownTimer = setInterval(() => {
      remaining -= 1;
      const secEl = document.getElementById('autoNextSec');
      if (secEl) secEl.textContent = remaining;

      if (remaining <= 0) {
        clearInterval(countdownTimer);
        window.location.href = `watch.html?id=${movie.id}&ep=${nextEp.episodeNumber}`;
      }
    }, 1000);

    btnPlayNextNow.onclick = () => {
      clearInterval(countdownTimer);
      window.location.href = `watch.html?id=${movie.id}&ep=${nextEp.episodeNumber}`;
    };

    btnCancelNextPrompt.onclick = () => {
      clearInterval(countdownTimer);
      autoNextPrompt.classList.remove('show');
    };
  }

  // HLS Quality Switcher
  function buildHlsQualityOptions(hls, levels) {
    const container = document.getElementById('qualityOptionsContainer');
    if (!container || !levels || levels.length === 0) return;

    let html = `<button class="settings-option-btn quality-opt active" data-level="-1">Tự động (Auto HLS) ✓</button>`;
    levels.forEach((lvl, idx) => {
      const height = lvl.height || 'HD';
      html += `<button class="settings-option-btn quality-opt" data-level="${idx}">${height}p</button>`;
    });

    container.innerHTML = html;
    container.querySelectorAll('.quality-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        container.querySelectorAll('.quality-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const levelIdx = parseInt(btn.dataset.level, 10);
        hls.currentLevel = levelIdx;
        window.showToast?.(`Chất lượng: ${btn.textContent}`, 'info');
        settingsPopup.classList.remove('show');
      });
    });
  }

  // Settings popup toggle
  settingsBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    settingsPopup.classList.toggle('show');
  });
  document.addEventListener('click', (e) => {
    if (!settingsPopup.contains(e.target) && e.target !== settingsBtn) {
      settingsPopup.classList.remove('show');
    }
  });

  // Speed selection
  document.querySelectorAll('.speed-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.speed-opt').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const spd = parseFloat(btn.dataset.speed);
      video.playbackRate = spd;
      window.showToast?.(`Tốc độ phát: ${spd}x`, 'info');
      settingsPopup.classList.remove('show');
    });
  });

  // Drawer
  if (drawerBtn) {
    drawerBtn.addEventListener('click', () => drawer.classList.add('open'));
  }
  if (closeDrawerBtn) {
    closeDrawerBtn.addEventListener('click', () => drawer.classList.remove('open'));
  }

  // Auto Hide Controls on Inactivity
  let hideTimer = null;
  function resetControlsTimeout() {
    topBar.classList.remove('player-controls-hidden');
    bottomBar.classList.remove('player-controls-hidden');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!video.paused && !settingsPopup.classList.contains('show') && !drawer.classList.contains('open') && errorOverlay.style.display === 'none') {
        topBar.classList.add('player-controls-hidden');
        bottomBar.classList.add('player-controls-hidden');
      }
    }, 3500);
  }

  playerWrap.addEventListener('mousemove', resetControlsTimeout);
  playerWrap.addEventListener('touchstart', resetControlsTimeout);

  // Resume saved watch progress
  try {
    const progressMap = await window.CineAPI.getProgressMap();
    const saved = progressMap[movie.id];
    if (saved && saved.currentTime > 5 && saved.currentTime < (saved.duration || 10000) * 0.95) {
      video.addEventListener('loadedmetadata', () => {
        video.currentTime = saved.currentTime;
        window.showToast?.(`Tiếp tục xem từ ${formatTime(saved.currentTime)}`, 'info');
      }, { once: true });
    }
  } catch (e) {}

  // Periodic Progress Save
  function saveProgressNow() {
    if (video.duration > 0 && !isNaN(video.currentTime)) {
      const cur = Math.floor(video.currentTime);
      const dur = Math.floor(video.duration);
      const pct = Math.round((cur / dur) * 100);
      window.CineAPI.saveProgress({
        movieId: movie.id,
        seasonNumber: 1,
        episodeNumber: currentEpisode ? currentEpisode.episodeNumber : 1,
        currentTime: cur,
        duration: dur,
        progressPercent: pct,
      });
    }
  }
  setInterval(saveProgressNow, 5000);

  // 12. Keyboard Shortcuts Handler
  document.addEventListener('keydown', (e) => {
    if (['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase())) return;

    switch (e.key.toLowerCase()) {
      case ' ':
      case 'k':
        e.preventDefault();
        togglePlay();
        break;
      case 'f':
        e.preventDefault();
        fullscreenBtn.click();
        break;
      case 'm':
        e.preventDefault();
        muteBtn.click();
        break;
      case 'arrowleft':
        e.preventDefault();
        rewindBtn.click();
        break;
      case 'arrowright':
        e.preventDefault();
        forwardBtn.click();
        break;
      case 'arrowup':
        e.preventDefault();
        updateVolume(Math.min(1, video.volume + 0.1));
        volumeSlider.value = video.volume;
        break;
      case 'arrowdown':
        e.preventDefault();
        updateVolume(Math.max(0, video.volume - 0.1));
        volumeSlider.value = video.volume;
        break;
      case 'c':
        e.preventDefault();
        window.toggleTheaterDimmer();
        break;
      case 's':
      case 't':
        e.preventDefault();
        window.skipIntro();
        break;
      case '?':
        e.preventDefault();
        window.toggleShortcutsModal();
        break;
      case 'escape':
        if (drawer.classList.contains('open')) {
          drawer.classList.remove('open');
        } else if (document.getElementById('shortcutsModal')?.classList.contains('show')) {
          window.toggleShortcutsModal();
        } else if (document.getElementById('theaterDimmerOverlay')?.classList.contains('active')) {
          window.toggleTheaterDimmer();
        }
        break;
    }
  });

  // Global Action Functions
  window.toggleTheaterDimmer = function() {
    const overlay = document.getElementById('theaterDimmerOverlay');
    const stage = document.getElementById('cinemaTheaterStage');
    const btn = document.getElementById('btnTheaterDimmer');
    if (!overlay || !stage) return;

    const isActive = overlay.classList.toggle('active');
    stage.classList.toggle('theater-focused', isActive);
    if (btn) btn.classList.toggle('active', isActive);

    window.showToast?.(isActive ? 'Đã bật chế độ rạp chiếu (Tắt đèn)' : 'Đã bật lại đèn phòng', 'info');
  };

  window.skipIntro = function() {
    if (video) {
      video.currentTime = Math.min(video.duration || 10000, video.currentTime + 85);
      window.showToast?.('⏩ Đã bỏ qua 85 giây mở đầu', 'info');
    }
  };

  window.togglePiP = async function() {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
      } else if (video && video.requestPictureInPicture) {
        await video.requestPictureInPicture();
      }
    } catch (e) {
      window.showToast?.('Trình duyệt không cho phép Picture-in-Picture', 'error');
    }
  };

  window.toggleShortcutsModal = function() {
    const modal = document.getElementById('shortcutsModal');
    modal?.classList.toggle('show');
  };

  window.toggleWatchlistCurrent = async function() {
    const isAdded = await window.CineAPI.toggleWatchlist(movie.id);
    const btn = document.getElementById('btnWatchlistToggle');
    if (btn) {
      btn.textContent = isAdded ? '✓ Đã Yêu Thích' : '❤️ Yêu Thích';
      btn.classList.toggle('active', isAdded);
    }
    window.showToast?.(isAdded ? 'Đã thêm vào danh sách yêu thích!' : 'Đã xóa khỏi danh sách!', 'success');
  };

  window.shareCurrentUrl = function() {
    navigator.clipboard.writeText(window.location.href);
    window.showToast?.('🔗 Đã sao chép liên kết vào bộ nhớ tạm!', 'success');
  };

  window.goToDetail = function() {
    window.location.href = `movie.html?id=${movie.id}`;
  };

  // Helper Formatter
  function formatTime(sec) {
    if (isNaN(sec) || sec < 0) return '00:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function getYouTubeVideoId(value) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase().replace(/^www\./, '');
      let id = '';
      if (host === 'youtu.be') {
        id = url.pathname.split('/').filter(Boolean)[0] || '';
      } else if (host.includes('youtube.com') || host.includes('youtube-nocookie.com')) {
        id = url.searchParams.get('v') || url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || '';
      }
      return /^[\w-]{11}$/.test(id) ? id : null;
    } catch {
      return null;
    }
  }

  // 13. Setup Metadata, Related Movies & Comments
  setupMovieMetadata(movie, currentEpisode);
  setupRelatedMovies(movie);
  setupWatchComments(movie, currentEpisode ? currentEpisode.episodeNumber : 1);

  // 14. Initial Stream Launch
  loadActiveStream();
});

/**
 * Setup Outside Episode Grid (phimmotchill style with range pagination tabs)
 */
function setupOutsideEpisodeGrid(movie, allEpisodes, currentEpisode) {
  const section = document.getElementById('pageEpisodesSection');
  const grid = document.getElementById('pageEpisodesGrid');
  const tabsContainer = document.getElementById('epRangeTabsContainer');
  const countEl = document.getElementById('pageTotalEpCount');
  const searchInput = document.getElementById('epQuickSearch');

  if (!section || !grid || !allEpisodes || allEpisodes.length === 0) return;

  section.style.display = 'block';
  if (countEl) countEl.textContent = `${allEpisodes.length} tập`;

  const chunkSize = 40;
  const currentEpNum = currentEpisode?.episodeNumber || 1;
  let activeRangeIdx = Math.floor((currentEpNum - 1) / chunkSize);

  function renderGrid(episodesSubset) {
    grid.innerHTML = episodesSubset.map(ep => `
      <button class="ep-grid-btn ${ep.episodeNumber === currentEpNum ? 'active' : ''}"
              onclick="window.location.href='watch.html?id=${movie.id}&ep=${ep.episodeNumber}'"
              title="${ep.title}">
        <span>Tập ${ep.episodeNumber}</span>
        <span style="font-size: 10px; opacity: 0.75;">${ep.duration || 'Full HD'}</span>
      </button>
    `).join('');
  }

  // If more than 40 episodes (e.g. Tiên Nghịch has 163 episodes), create tabs
  if (allEpisodes.length > chunkSize && tabsContainer) {
    const totalChunks = Math.ceil(allEpisodes.length / chunkSize);
    tabsContainer.innerHTML = Array.from({ length: totalChunks }).map((_, idx) => {
      const start = idx * chunkSize + 1;
      const end = Math.min((idx + 1) * chunkSize, allEpisodes.length);
      return `
        <button class="ep-range-tab ${idx === activeRangeIdx ? 'active' : ''}" data-chunk="${idx}">
          Tập ${start} - ${end}
        </button>
      `;
    }).join('');

    tabsContainer.querySelectorAll('.ep-range-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        tabsContainer.querySelectorAll('.ep-range-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        activeRangeIdx = parseInt(tab.dataset.chunk, 10);
        const subset = allEpisodes.slice(activeRangeIdx * chunkSize, (activeRangeIdx + 1) * chunkSize);
        renderGrid(subset);
      });
    });

    const initialSubset = allEpisodes.slice(activeRangeIdx * chunkSize, (activeRangeIdx + 1) * chunkSize);
    renderGrid(initialSubset);
  } else {
    if (tabsContainer) tabsContainer.style.display = 'none';
    renderGrid(allEpisodes);
  }

  // Episode Fast Search Input
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        const subset = allEpisodes.slice(activeRangeIdx * chunkSize, (activeRangeIdx + 1) * chunkSize);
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
 * Setup Movie Metadata on Watch Page
 */
function setupMovieMetadata(movie, currentEpisode) {
  const poster = document.getElementById('watchMoviePoster');
  const title = document.getElementById('watchMovieTitle');
  const origTitle = document.getElementById('watchMovieOriginalTitle');
  const rating = document.getElementById('watchMovieRating');
  const year = document.getElementById('watchMovieYear');
  const duration = document.getElementById('watchMovieDuration');
  const country = document.getElementById('watchMovieCountry');
  const quality = document.getElementById('watchMovieQuality');
  const genresBox = document.getElementById('watchMovieGenres');
  const overview = document.getElementById('watchMovieOverview');
  const director = document.getElementById('watchMovieDirector');
  const cast = document.getElementById('watchMovieCast');

  if (poster) poster.src = movie.poster || movie.backdrop;
  if (title) title.textContent = movie.title;
  if (origTitle) origTitle.textContent = movie.originalTitle || '';
  if (rating) rating.textContent = `★ ${(movie.rating || 9.0).toFixed(1)}`;
  if (year) year.textContent = movie.releaseYear || '2026';
  if (duration) duration.textContent = currentEpisode ? (currentEpisode.duration || movie.duration) : movie.duration;
  if (country) country.textContent = movie.country || 'Quốc tế';
  if (quality) quality.textContent = movie.quality || '1080p';
  if (overview) overview.textContent = movie.overview;
  if (director) director.textContent = movie.director || 'Đang cập nhật';
  if (cast) cast.textContent = (movie.cast || []).join(', ') || 'Đang cập nhật';

  if (genresBox && movie.genres) {
    genresBox.innerHTML = movie.genres.map(g => `
      <span style="font-size: 11px; font-weight: 700; background: rgba(255,255,255,0.08); color: #e5e7eb; padding: 2px 8px; border-radius: 4px;">
        ${g}
      </span>
    `).join('');
  }
}

/**
 * Setup Related Movies Carousel
 */
async function setupRelatedMovies(movie) {
  const row = document.getElementById('rowRelatedMovies');
  if (!row) return;

  try {
    const all = await window.CineAPI.getMovies();
    const related = all.filter(m => m.id !== movie.id && (
      m.country === movie.country || 
      (m.genres && movie.genres && m.genres.some(g => movie.genres.includes(g)))
    )).slice(0, 10);

    if (related.length === 0) return;

    row.innerHTML = `
      <div class="section-header">
        <h2 class="section-title">
          <span>🎬 Phim Liên Quan & Đề Cử Cho Bạn</span>
        </h2>
      </div>
      <div class="carousel-wrap">
        <button onclick="window.scrollRow('relatedTrack', -1)" class="carousel-nav-btn carousel-prev" aria-label="Cuộn trái">❮</button>
        <div id="relatedTrack" class="carousel-track no-scrollbar">
          ${related.map(m => `
            <div class="movie-card" onclick="window.location.href='movie.html?id=${m.id}'">
              <div class="card-poster">
                <img src="${m.poster || m.backdrop}" alt="${m.title}" loading="lazy">
                <div class="card-glare"></div>
                <span class="card-quality-badge">${m.quality || 'FULL HD'}</span>
                <div class="card-hover-overlay">
                  <div class="card-action-bar">
                    <button onclick="event.stopPropagation(); window.location.href='watch.html?id=${m.id}'" class="btn-card-circle btn-play-red" title="Phát phim">▶</button>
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
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        <button onclick="window.scrollRow('relatedTrack', 1)" class="carousel-nav-btn carousel-next" aria-label="Cuộn phải">❯</button>
      </div>
    `;
  } catch (e) {
    console.warn('Error setting up related movies:', e);
  }
}

/**
 * Setup MotChill Comments on Watch Page
 */
async function setupWatchComments(movie, episodeNum) {
  const container = document.getElementById('watchCommentsList');
  const countPill = document.getElementById('watchCommentsCountPill');
  const authorInput = document.getElementById('watchCommentAuthor');
  const contentInput = document.getElementById('watchCommentContent');
  const submitBtn = document.getElementById('btnSubmitWatchComment');
  const starBtns = document.querySelectorAll('#watchCommentStars .comment-star-btn');
  const scoreDisplay = document.getElementById('watchCommentSelectedScore');
  if (!container) return;

  const activeUser = window.CineAuth?.getUser?.();
  if (authorInput) {
    authorInput.value = activeUser?.name || '';
  }
  const watchAvatarEl = document.getElementById('watchCommentAvatar');
  if (watchAvatarEl && activeUser?.avatar) {
    watchAvatarEl.src = activeUser.avatar;
  }

  let chosenRating = 10;
  starBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      chosenRating = parseInt(btn.getAttribute('data-score'), 10);
      starBtns.forEach((b, idx) => {
        if (idx < chosenRating) b.classList.add('active');
        else b.classList.remove('active');
      });
      if (scoreDisplay) scoreDisplay.textContent = `${chosenRating}/10`;
    });
  });

  async function loadWatchComments() {
    try {
      const res = await fetch(`/api/movies/${movie.id}/comments`);
      const comments = await res.json();
      if (countPill) countPill.textContent = comments.length;

      if (!comments || comments.length === 0) {
        container.innerHTML = `
          <div style="padding: 20px; text-align: center; color: var(--text-dim); font-size: 13px;">
            Chưa có bình luận nào. Hãy là người đầu tiên để lại ý kiến cho tập này!
          </div>
        `;
        return;
      }

      container.innerHTML = comments.map(c => `
        <div class="comment-item" id="w_cmt_${c.id}">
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
              <button class="comment-like-btn" onclick="window.likeCommentWatch('${c.id}')">
                👍 <span id="w_like_${c.id}">${c.likes}</span> Thích
              </button>
            </div>
          </div>
        </div>
      `).join('');
    } catch (err) {
      console.error('Error loading comments on watch page:', err);
    }
  }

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
            episodeNumber: episodeNum || 1
          })
        });

        const data = await res.json();
        if (data.success && data.comment) {
          contentInput.value = '';
          window.showToast?.('Đã gửi bình luận thành công!', 'success');
          loadWatchComments();
        } else {
          window.showToast?.(data.error || 'Lỗi khi gửi bình luận', 'error');
        }
      } catch (err) {
        window.showToast?.('Lỗi kết nối máy chủ', 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = '💬 Gửi Bình Luận';
      }
    });
  }

  loadWatchComments();
}

window.likeCommentWatch = async function(commentId) {
  try {
    const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' });
    const data = await res.json();
    if (data.success) {
      const el = document.getElementById(`w_like_${commentId}`);
      if (el) el.textContent = data.likes;
      window.showToast?.('Cảm ơn bạn đã thích bình luận!', 'info');
    }
  } catch (err) {
    console.error('Error liking comment:', err);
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
