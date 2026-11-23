/**
 * CINESTREAM - TÌM KIẾM & BỘ LỌC NÂNG CAO (SEARCH JS)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const movies = await window.CineAPI.getMovies();
  window.CineModal.init(movies);

  const searchInput = document.getElementById('searchInput');
  const typeFilter = document.getElementById('filterType');
  const genreFilter = document.getElementById('filterGenre');
  const countryFilter = document.getElementById('filterCountry');
  const yearFilter = document.getElementById('filterYear');
  const ratingFilter = document.getElementById('filterRating');
  const sortFilter = document.getElementById('filterSort');
  const resultsContainer = document.getElementById('searchResultsGrid');
  const countDisplay = document.getElementById('resultCount');
  const emptyState = document.getElementById('searchEmptyState');
  const resetBtn = document.getElementById('resetFiltersBtn');

  // Pre-fill from URL params
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get('q')) searchInput.value = urlParams.get('q');
  if (urlParams.get('genre') && genreFilter) genreFilter.value = urlParams.get('genre');
  if (urlParams.get('country') && countryFilter) countryFilter.value = urlParams.get('country');
  if (urlParams.get('type') && typeFilter) typeFilter.value = urlParams.get('type');

  function applyFilters() {
    const q = searchInput.value.toLowerCase().trim();
    const typeVal = typeFilter.value;
    const genreVal = genreFilter.value;
    const countryVal = countryFilter.value;
    const yearVal = yearFilter.value;
    const minRating = parseFloat(ratingFilter.value) || 0;
    const sortBy = sortFilter.value;

    const filtered = movies.filter(m => {
      // Keyword
      if (q) {
        const matchesTitle = m.title.toLowerCase().includes(q);
        const matchesOrig = (m.originalTitle || '').toLowerCase().includes(q);
        const matchesDir = (m.director || '').toLowerCase().includes(q);
        const matchesCast = (m.cast || []).some(c => c.toLowerCase().includes(q));
        if (!matchesTitle && !matchesOrig && !matchesDir && !matchesCast) return false;
      }

      // Type
      if (typeVal !== 'all' && m.type !== typeVal) return false;

      // Genre
      if (genreVal !== 'all' && !(m.genres || []).includes(genreVal)) return false;

      // Country
      if (countryVal !== 'all' && m.country !== countryVal) return false;

      // Year
      if (yearVal !== 'all') {
        if (yearVal === 'before_2023') {
          if (m.releaseYear >= 2023) return false;
        } else if (m.releaseYear !== parseInt(yearVal, 10)) {
          return false;
        }
      }

      // Min Rating
      if (minRating > 0 && m.rating < minRating) return false;

      return true;
    });

    // Sorting
    filtered.sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'newest') return b.releaseYear - a.releaseYear;
      if (sortBy === 'views') return b.views - a.views;
      return (b.isTrending ? 1 : 0) - (a.isTrending ? 1 : 0) || b.rating - a.rating;
    });

    // Render results
    countDisplay.textContent = filtered.length;

    if (filtered.length > 0) {
      emptyState.style.display = 'none';
      resultsContainer.style.display = 'grid';
      resultsContainer.innerHTML = filtered.map(m => `
        <div class="movie-card" onclick="window.location.href='movie.html?id=${m.id}'">
          <div class="card-poster">
            <img src="${m.poster}" alt="${m.title}" loading="lazy">
            <div class="card-glare"></div>
            <span class="card-quality-badge">${(m.sources && m.sources.some(s => s.sourceType === 'hls')) || (m.videoUrl && m.videoUrl.includes('.m3u8')) ? 'HLS VIP' : (m.quality === '4K Ultra HD' ? '4K' : 'HD')}</span>
            <div class="card-hover-overlay">
              <div class="card-action-bar">
                <button onclick="event.stopPropagation(); window.location.href='watch.html?id=${m.id}'" class="btn-card-circle btn-play-red" title="Phát phim">▶</button>
                <button onclick="event.stopPropagation(); window.toggleWatchlistCard('${m.id}')" class="btn-card-circle" title="Yêu thích">+</button>
                <button onclick="event.stopPropagation(); window.location.href='movie.html?id=${m.id}'" class="btn-card-circle" style="margin-left: auto;" title="Chi tiết phim">ℹ</button>
              </div>
              <div style="font-size: 11px; font-weight: 700; color: #10b981;">98% Phù hợp • ★ ${(m.rating || 9.0).toFixed(1)}</div>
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
      `).join('');
      setup3DCardTilt();
    } else {
      resultsContainer.style.display = 'none';
      emptyState.style.display = 'flex';
      // Suggested popular movies
      const suggestedEl = document.getElementById('emptySuggestions');
      if (suggestedEl) {
        suggestedEl.innerHTML = movies.slice(0, 6).map(m => `
          <div class="movie-card" onclick="window.location.href='movie.html?id=${m.id}'">
            <div class="card-poster">
              <img src="${m.poster}" loading="lazy">
              <div class="card-glare"></div>
            </div>
            <div class="card-info">
              <div class="card-title">${m.title}</div>
              <div class="card-submeta"><span>${m.releaseYear}</span><span class="card-rating">★ ${(m.rating || 9.0).toFixed(1)}</span></div>
            </div>
          </div>
        `).join('');
        setup3DCardTilt();
      }
    }
  }

  function setup3DCardTilt() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelectorAll('.movie-card').forEach(card => {
      const glare = card.querySelector('.card-glare');
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const rotX = ((rect.height / 2 - y) / (rect.height / 2)) * 10;
        const rotY = ((x - rect.width / 2) / (rect.width / 2)) * 10;
        card.style.transform = `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(8px) scale3d(1.03, 1.03, 1.03)`;
        if (glare) {
          glare.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,0.18) 0%, transparent 65%)`;
          glare.style.opacity = '1';
        }
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale(1)';
        if (glare) glare.style.opacity = '0';
      });
    });
  }


  // Bind live debounce search & filter change events
  let debounceTimer = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applyFilters, 250);
  });

  [typeFilter, genreFilter, countryFilter, yearFilter, ratingFilter, sortFilter].forEach(el => {
    if (el) el.addEventListener('change', applyFilters);
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      searchInput.value = '';
      typeFilter.value = 'all';
      genreFilter.value = 'all';
      countryFilter.value = 'all';
      yearFilter.value = 'all';
      ratingFilter.value = '0';
      sortFilter.value = 'trending';
      applyFilters();
    });
  }

  // Initial Run
  applyFilters();
});
