/**
 * CINESTREAM - BẢNG ĐIỀU KHIỂN QUẢN TRỊ VIÊN & CÔNG CỤ NHẬP PHIM (ADMIN CMS JS)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const adminGuard = document.getElementById('adminGuard');
  const adminContent = document.getElementById('adminContent');

  // Check Admin Role
  function checkAuth() {
    if (!window.CineAuth.isAdmin()) {
      adminGuard.style.display = 'flex';
      adminContent.style.display = 'none';
    } else {
      adminGuard.style.display = 'none';
      adminContent.style.display = 'block';
      loadAdminDashboard();
    }
  }

  checkAuth();
});

let adminMoviesList = [];
let currentManagingMovie = null;
let currentImportPreview = null;

async function loadAdminDashboard() {
  adminMoviesList = await window.CineAPI.getMovies();
  window.CineModal?.init?.(adminMoviesList);

  renderStats();
  renderTable();
  bindAdminEvents();
  bindImporterEvents();
  bindSourcesModalEvents();
}

function renderStats() {
  const totalMovies = adminMoviesList.filter(m => m.type === 'movie').length;
  const totalSeries = adminMoviesList.filter(m => m.type === 'series').length;
  const validSources = adminMoviesList.filter(m => (m.sources && m.sources.length > 0) || m.videoUrl).length;
  const avgRating = (adminMoviesList.reduce((acc, m) => acc + (m.rating || 0), 0) / (adminMoviesList.length || 1)).toFixed(1);

  document.getElementById('statMoviesCount').textContent = totalMovies;
  document.getElementById('statSeriesCount').textContent = totalSeries;
  document.getElementById('statValidSourcesCount').textContent = validSources;
  document.getElementById('statAvgRating').textContent = avgRating + ' ⭐';
}

function renderTable(filterType = 'all', searchKeyword = '') {
  const tableBody = document.getElementById('adminTableBody');
  if (!tableBody) return;

  const filtered = adminMoviesList.filter(m => {
    if (filterType !== 'all' && m.type !== filterType) return false;
    if (searchKeyword) {
      const q = searchKeyword.toLowerCase();
      return m.title.toLowerCase().includes(q) || (m.originalTitle || '').toLowerCase().includes(q);
    }
    return true;
  });

  tableBody.innerHTML = filtered.map(m => {
    const hasSources = (m.sources && m.sources.length > 0) || m.videoUrl;
    const sourcesCount = (m.sources && m.sources.length) || (m.videoUrl ? 1 : 0);
    const isHls = (m.sources && m.sources.some(s => s.sourceType === 'hls')) || (m.videoUrl && m.videoUrl.includes('.m3u8'));

    const safeTitleAttr = (m.title || '').replace(/"/g, '&quot;');
    return `
      <tr style="border-bottom: 1px solid var(--border-subtle); transition: background 0.2s;">
        <td style="padding: 10px 12px; max-width: 240px;">
          <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
            <img src="${m.poster}" alt="${safeTitleAttr}" style="width: 38px; height: 52px; border-radius: 6px; object-fit: cover; background: #000; flex-shrink: 0;" loading="lazy">
            <div style="min-width: 0;">
              <div style="font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" title="${safeTitleAttr}">${m.title}</div>
              <div style="font-size: 11px; color: var(--text-muted); font-style: italic; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${m.originalTitle || ''}</div>
            </div>
          </div>
        </td>
        <td style="padding: 10px 10px; white-space: nowrap;">
          <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 3px 8px; border-radius: 4px; background: ${m.type === 'movie' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(245, 158, 11, 0.15)'}; color: ${m.type === 'movie' ? '#60a5fa' : '#f59e0b'};">
            ${m.type === 'movie' ? 'Phim lẻ' : 'Phim bộ'}
          </span>
        </td>
        <td style="padding: 10px 10px; color: #d1d5db; white-space: nowrap;">${m.country}</td>
        <td style="padding: 10px 10px; color: #d1d5db; white-space: nowrap;">${m.releaseYear}</td>
        <td style="padding: 10px 10px; white-space: nowrap;">
          <span style="display: inline-flex; align-items: center; gap: 4px; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 12px; background: ${hasSources ? (isHls ? 'rgba(16, 185, 129, 0.15)' : 'rgba(59, 130, 246, 0.15)') : 'rgba(239, 68, 68, 0.15)'}; color: ${hasSources ? (isHls ? '#10b981' : '#60a5fa') : '#ef4444'};">
            ${hasSources ? (isHls ? `🟢 HLS (${sourcesCount})` : `🔵 MP4 (${sourcesCount})`) : '⚪ Chưa có'}
          </span>
        </td>
        <td style="padding: 10px 10px; white-space: nowrap;"><span style="color: var(--amber-gold); font-weight: 700;">★ ${(m.rating || 0).toFixed(1)}</span></td>
        <td style="padding: 10px 12px; text-align: right; white-space: nowrap;">
          <button onclick="window.location.href='watch.html?id=${m.id}'" class="btn-action-sm" style="background: rgba(255, 23, 56, 0.15); color: #ff304f;" title="Phát phim">
            ▶ Xem
          </button>
          <button onclick="openSourcesManagementModal('${m.id}')" class="btn-action-sm" style="background: rgba(16, 185, 129, 0.15); color: #10b981;" title="Quản lý nguồn stream">
            📡 Nguồn
          </button>
          <button onclick="openEditMovieModal('${m.id}')" class="btn-action-sm" style="background: rgba(59, 130, 246, 0.15); color: #60a5fa;" title="Chỉnh sửa">
            ✎ Sửa
          </button>
          <button data-delete-id="${m.id}" data-delete-title="${safeTitleAttr}" onclick="confirmDeleteMovie(this.dataset.deleteId, this.dataset.deleteTitle)" class="btn-action-sm" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;" title="Xóa">
            🗑
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function bindAdminEvents() {
  const searchInput = document.getElementById('adminSearchInput');
  const typeFilter = document.getElementById('adminTypeFilter');
  const btnAdd = document.getElementById('btnAddNewMovie');
  const btnReset = document.getElementById('btnResetDatabase');
  const formModal = document.getElementById('adminFormModal');
  const closeFormBtn = document.getElementById('closeFormModalBtn');
  const movieForm = document.getElementById('movieAdminForm');

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      renderTable(typeFilter.value, searchInput.value.trim());
    });
  }

  if (typeFilter) {
    typeFilter.addEventListener('change', () => {
      renderTable(typeFilter.value, searchInput.value.trim());
    });
  }

  if (btnAdd) {
    btnAdd.addEventListener('click', () => {
      document.getElementById('formModalTitle').textContent = 'Thêm Phim Mới Vào Nền Tảng';
      movieForm.reset();
      document.getElementById('formId').value = 'movie_' + Date.now();
      formModal.style.display = 'flex';
    });
  }

  if (closeFormBtn) {
    closeFormBtn.addEventListener('click', () => {
      formModal.style.display = 'none';
    });
  }

  if (btnReset) {
    btnReset.addEventListener('click', async () => {
      if (confirm('Khôi phục toàn bộ kho phim về dữ liệu SQL gốc kèm theo đầy đủ nguồn phát HLS?')) {
        adminMoviesList = await window.CineAPI.resetDatabase();
        renderStats();
        renderTable();
        window.showToast('Đã khôi phục cơ sở dữ liệu mẫu thành công!', 'success');
      }
    });
  }

  if (movieForm) {
    movieForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const movieData = {
        id: document.getElementById('formId').value,
        title: document.getElementById('formTitle').value.trim(),
        originalTitle: document.getElementById('formOriginalTitle').value.trim(),
        overview: document.getElementById('formOverview').value.trim(),
        poster: document.getElementById('formPoster').value.trim(),
        backdrop: document.getElementById('formBackdrop').value.trim(),
        videoUrl: document.getElementById('formVideoUrl').value.trim(),
        type: document.getElementById('formType').value,
        country: document.getElementById('formCountry').value,
        releaseYear: parseInt(document.getElementById('formReleaseYear').value, 10),
        duration: document.getElementById('formDuration').value,
        rating: parseFloat(document.getElementById('formRating').value),
        ageRating: document.getElementById('formAgeRating').value,
        quality: document.getElementById('formQuality').value,
        director: document.getElementById('formDirector').value.trim(),
        cast: document.getElementById('formCast').value.split(',').map(s => s.trim()).filter(Boolean),
        genres: document.getElementById('formGenres').value.split(',').map(s => s.trim()).filter(Boolean),
        views: 65000,
        isTrending: true,
      };

      await window.CineAPI.saveMovie(movieData);
      formModal.style.display = 'none';
      adminMoviesList = await window.CineAPI.getMovies();
      renderStats();
      renderTable();
      window.showToast(`Đã lưu phim "${movieData.title}" vào SQL thành công!`, 'success');
    });
  }
}

// --- MOVIE IMPORTER EVENTS ---
function bindImporterEvents() {
  const btnOpenImporter = document.getElementById('btnOpenImporterModal');
  const importerModal = document.getElementById('importerModal');
  const closeImporterBtn = document.getElementById('closeImporterBtn');
  const btnCancelImport = document.getElementById('btnCancelImport');
  const btnFetchPreview = document.getElementById('btnFetchImportPreview');
  const btnConfirmSave = document.getElementById('btnConfirmSaveImport');
  const importInput = document.getElementById('importInput');
  const previewArea = document.getElementById('importPreviewArea');

  if (btnOpenImporter) {
    btnOpenImporter.addEventListener('click', () => {
      importerModal.style.display = 'flex';
      previewArea.style.display = 'none';
      btnConfirmSave.style.display = 'none';
      importInput.value = '';
      currentImportPreview = null;
    });
  }

  function closeImporter() {
    importerModal.style.display = 'none';
    currentImportPreview = null;
  }

  if (closeImporterBtn) closeImporterBtn.addEventListener('click', closeImporter);
  if (btnCancelImport) btnCancelImport.addEventListener('click', closeImporter);

  if (btnFetchPreview) {
    btnFetchPreview.addEventListener('click', async () => {
      const val = importInput.value.trim();
      if (!val) {
        window.showToast('Vui lòng nhập URL phim hoặc mã slug!', 'warning');
        return;
      }

      btnFetchPreview.disabled = true;
      btnFetchPreview.textContent = '⏳ Đang nạp...';

      try {
        const preview = await window.CineAPI.previewImport({ url: val, slug: val });
        currentImportPreview = preview;

        // Render preview
        document.getElementById('prevPoster').src = preview.movie.poster || preview.movie.backdrop;
        document.getElementById('prevTitle').textContent = preview.movie.title;
        document.getElementById('prevSub').textContent = preview.movie.originalTitle;
        document.getElementById('prevYear').textContent = preview.movie.releaseYear;
        document.getElementById('prevCountry').textContent = preview.movie.country;
        document.getElementById('prevType').textContent = preview.movie.type === 'series' ? 'Phim bộ' : 'Phim lẻ';
        document.getElementById('prevQuality').textContent = preview.movie.quality;
        document.getElementById('prevOverview').textContent = preview.movie.overview || 'Chưa có tóm tắt';
        document.getElementById('prevEpCount').textContent = `${preview.episodes.length} tập`;
        document.getElementById('prevSourceCount').textContent = `${preview.sources.length} nguồn phát`;

        const badge = document.getElementById('prevDuplicateBadge');
        if (preview.isExisting) {
          badge.textContent = '⚠️ Phim đã có trong SQL (sẽ cập nhật)';
          badge.style.background = 'rgba(245, 158, 11, 0.2)';
          badge.style.color = '#f59e0b';
        } else {
          badge.textContent = '✨ Phim mới sẵn sàng';
          badge.style.background = 'rgba(16, 185, 129, 0.2)';
          badge.style.color = '#10b981';
        }

        previewArea.style.display = 'block';
        btnConfirmSave.style.display = 'inline-flex';
        window.showToast('Đã nạp bản xem trước thành công!', 'success');
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        btnFetchPreview.disabled = false;
        btnFetchPreview.textContent = '🔍 Lấy Thông Tin';
      }
    });
  }

  if (btnConfirmSave) {
    btnConfirmSave.addEventListener('click', async () => {
      if (!currentImportPreview) return;
      btnConfirmSave.disabled = true;
      btnConfirmSave.textContent = '⏳ Đang lưu vào SQL...';

      try {
        await window.CineAPI.saveImportedMovie(currentImportPreview);
        window.showToast(`Đã nhập thành công phim "${currentImportPreview.movie.title}" vào SQL!`, 'success');
        closeImporter();
        adminMoviesList = await window.CineAPI.getMovies();
        renderStats();
        renderTable();
      } catch (err) {
        window.showToast(err.message, 'error');
      } finally {
        btnConfirmSave.disabled = false;
        btnConfirmSave.textContent = '💾 Xác Nhận Lưu Vào SQL';
      }
    });
  }
}

// --- SOURCES MANAGEMENT MODAL EVENTS ---
function bindSourcesModalEvents() {
  const sourcesModal = document.getElementById('sourcesModal');
  const closeBtn = document.getElementById('closeSourcesModalBtn');
  const btnSubmit = document.getElementById('btnSubmitNewSource');
  const btnTest = document.getElementById('btnTestNewSource');

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      sourcesModal.style.display = 'none';
      currentManagingMovie = null;
    });
  }

  if (btnTest) {
    btnTest.addEventListener('click', async () => {
      const url = document.getElementById('newSourceUrl').value.trim();
      if (!url) {
        window.showToast('Vui lòng nhập URL nguồn để kiểm tra!', 'warning');
        return;
      }
      btnTest.disabled = true;
      btnTest.textContent = '⏳ Đang kiểm tra...';
      const res = await window.CineAPI.testStream(url);
      btnTest.disabled = false;
      btnTest.textContent = '🩺 Kiểm tra nguồn trước';

      if (res.valid) {
        window.showToast(`Nguồn phản hồi tốt! Trạng thái: ${res.status} (${res.detectedType?.toUpperCase() || 'OK'})`, 'success');
      } else {
        window.showToast(`Lỗi nguồn phát: ${res.error || res.message}`, 'error');
      }
    });
  }

  if (btnSubmit) {
    btnSubmit.addEventListener('click', async () => {
      if (!currentManagingMovie) return;
      const url = document.getElementById('newSourceUrl').value.trim();
      const serverName = document.getElementById('newServerName').value.trim() || 'Server Bổ Sung';
      const sourceType = document.getElementById('newSourceType').value;

      if (!url) {
        window.showToast('Vui lòng nhập URL nguồn!', 'warning');
        return;
      }

      await window.CineAPI.saveVideoSource(currentManagingMovie.id, {
        serverName,
        sourceType,
        sourceUrl: url,
        quality: '1080p Full HD',
        language: 'Vietsub',
        episodeNumber: 1,
      });

      document.getElementById('newSourceUrl').value = '';
      document.getElementById('newServerName').value = '';
      window.showToast('Đã thêm nguồn phát mới!', 'success');
      openSourcesManagementModal(currentManagingMovie.id);
    });
  }
}

window.openSourcesManagementModal = async function(movieId) {
  const movie = adminMoviesList.find(x => x.id === movieId);
  if (!movie) return;
  currentManagingMovie = movie;

  const modal = document.getElementById('sourcesModal');
  document.getElementById('sourcesModalTitle').textContent = `Quản Lý Nguồn Phát: ${movie.title}`;
  document.getElementById('sourcesModalSub').textContent = `${movie.type === 'series' ? 'Phim bộ' : 'Phim lẻ'} • ${movie.releaseYear} • ${movie.country}`;

  const sources = await window.CineAPI.getVideoSources(movieId, 1);
  const container = document.getElementById('sourcesListContainer');

  if (sources.length === 0) {
    container.innerHTML = `
      <div style="padding: 30px; text-align: center; color: var(--text-muted); font-size: 13px;">
        Chưa có nguồn phát riêng biệt trong bảng video_sources. (Đang dùng link mặc định: ${movie.videoUrl})
      </div>
    `;
  } else {
    container.innerHTML = sources.map(s => `
      <div style="display: flex; align-items: center; justify-content: space-between; gap: 12px; background: rgba(255,255,255,0.04); border: 1px solid var(--border-subtle); border-radius: 8px; padding: 12px 14px; margin-bottom: 8px;">
        <div style="min-width: 0; flex: 1;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <strong style="color: #fff; font-size: 13px;">${s.serverName}</strong>
            <span style="font-size: 10px; font-weight: 800; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: rgba(255,23,56,0.2); color: #ff304f;">${s.sourceType}</span>
            <span style="font-size: 11px; color: var(--text-muted);">${s.quality}</span>
          </div>
          <div style="font-size: 11px; color: var(--text-muted); font-family: monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; margin-top: 4px;">
            ${s.sourceUrl}
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 6px; flex-shrink: 0;">
          <button onclick="testSpecificSource('${s.sourceUrl}')" class="btn-action-sm" style="background: rgba(16, 185, 129, 0.15); color: #10b981;" title="Kiểm tra nguồn">
            🩺 Test
          </button>
          <button onclick="deleteSpecificSource('${s.id}')" class="btn-action-sm" style="background: rgba(239, 68, 68, 0.15); color: #ef4444;" title="Xóa nguồn">
            🗑
          </button>
        </div>
      </div>
    `).join('');
  }

  modal.style.display = 'flex';
};

window.testSpecificSource = async function(sourceUrl) {
  window.showToast('Đang kiểm tra kết nối nguồn phát...', 'info');
  const res = await window.CineAPI.testStream(sourceUrl);
  if (res.valid) {
    window.showToast(`Nguồn kết nối tốt! Mã HTTP ${res.status}`, 'success');
  } else {
    window.showToast(`Lỗi nguồn: ${res.error || res.message}`, 'error');
  }
};

window.deleteSpecificSource = async function(sourceId) {
  if (confirm('Bạn có chắc muốn xóa nguồn phát này?')) {
    await window.CineAPI.deleteVideoSource(sourceId);
    window.showToast('Đã xóa nguồn phát!', 'success');
    if (currentManagingMovie) {
      openSourcesManagementModal(currentManagingMovie.id);
    }
  }
};

window.openEditMovieModal = function(movieId) {
  const m = adminMoviesList.find(x => x.id === movieId);
  if (!m) return;

  document.getElementById('formModalTitle').textContent = 'Chỉnh Sửa Phim: ' + m.title;
  document.getElementById('formId').value = m.id;
  document.getElementById('formTitle').value = m.title;
  document.getElementById('formOriginalTitle').value = m.originalTitle || '';
  document.getElementById('formOverview').value = m.overview || '';
  document.getElementById('formPoster').value = m.poster || '';
  document.getElementById('formBackdrop').value = m.backdrop || '';
  document.getElementById('formVideoUrl').value = m.videoUrl || '';
  document.getElementById('formType').value = m.type;
  document.getElementById('formCountry').value = m.country;
  document.getElementById('formReleaseYear').value = m.releaseYear;
  document.getElementById('formDuration').value = m.duration;
  document.getElementById('formRating').value = m.rating;
  document.getElementById('formAgeRating').value = m.ageRating;
  document.getElementById('formQuality').value = m.quality;
  document.getElementById('formDirector').value = m.director || '';
  document.getElementById('formCast').value = (m.cast || []).join(', ');
  document.getElementById('formGenres').value = (m.genres || []).join(', ');

  document.getElementById('adminFormModal').style.display = 'flex';
};

window.confirmDeleteMovie = async function(id, title) {
  if (confirm(`Bạn có chắc chắn muốn xóa bộ phim "${title}" khỏi hệ thống SQL?`)) {
    await window.CineAPI.deleteMovie(id);
    adminMoviesList = await window.CineAPI.getMovies();
    renderStats();
    renderTable();
    window.showToast(`Đã xóa phim "${title}" thành công!`, 'success');
  }
};
