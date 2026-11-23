/**
 * CINESTREAM - CINEMATIC 3D EMBERS & PARTICLES CANVAS (HIGH-PERFORMANCE OPTIMIZED)
 * Hiệu ứng hạt bụi phát sáng rạp chiếu phim (Crimson, Gold, Amber Embers)
 * Tối ưu hóa GPU: Dùng Offscreen Sprites, Viewport-only Canvas, Tự động tạm dừng khi cuộn và xem video
 */

(function () {
  'use strict';

  function initCinemaParticles() {
    const canvas = document.getElementById('cinemaEmbersCanvas');
    if (!canvas) return;

    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.style.display = 'none';
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrameId = null;
    let isVisible = true;
    let isScrolling = false;
    let scrollTimeout = null;

    // Palette: Cinema crimson, glowing red, amber gold, and subtle starlight
    const colors = [
      { r: 255, g: 23, b: 56 },   // Red primary
      { r: 255, g: 48, b: 79 },   // Glowing red
      { r: 245, g: 158, b: 11 },  // Amber gold
      { r: 255, g: 200, b: 80 },  // Warm spark
      { r: 240, g: 242, b: 248 }, // Starlight subtle
    ];

    // Pre-render sprite textures once to avoid 5000+ radial gradient creations per second
    const sprites = [];
    function createSprites() {
      sprites.length = 0;
      const size = 32;
      const half = size / 2;
      colors.forEach(col => {
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        const grad = octx.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, 0.95)`);
        grad.addColorStop(0.35, `rgba(${col.r}, ${col.g}, ${col.b}, 0.45)`);
        grad.addColorStop(1, `rgba(${col.r}, ${col.g}, ${col.b}, 0)`);
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
        sprites.push(off);
      });
    }
    createSprites();

    function resize() {
      width = canvas.width = window.innerWidth;
      // Fixed strictly to viewport height, eliminating multi-megapixel VRAM texture bloat
      height = canvas.height = window.innerHeight;
      initParticles();
    }

    function initParticles() {
      const isMobile = window.innerWidth < 768;
      const count = isMobile ? 12 : 26;
      particles = [];

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          size: Math.random() * 8 + 5,
          speedY: -(Math.random() * 0.45 + 0.15),
          speedX: (Math.random() - 0.5) * 0.3,
          spriteIdx: Math.floor(Math.random() * sprites.length),
          alpha: Math.random() * 0.5 + 0.2,
          pulseSpeed: Math.random() * 0.018 + 0.008,
          pulseVal: Math.random() * Math.PI,
          wobbleOffset: Math.random() * Math.PI * 2,
          wobbleSpeed: Math.random() * 0.012 + 0.004,
        });
      }
    }

    let lastTime = 0;
    const targetFps = 35; // 35 FPS ambient particles is ultra-smooth and saves 50% CPU/GPU
    const frameInterval = 1000 / targetFps;

    function update(timestamp) {
      if (!isVisible) return;
      animationFrameId = requestAnimationFrame(update);

      if (timestamp - lastTime < frameInterval) return;
      lastTime = timestamp;

      // Pause drawing while active scrolling to guarantee 60-120fps fluid scrolling
      if (isScrolling) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.wobbleOffset += p.wobbleSpeed;
        p.x += p.speedX + Math.sin(p.wobbleOffset) * 0.2;
        p.y += p.speedY;

        p.pulseVal += p.pulseSpeed;
        const currentAlpha = p.alpha * (0.7 + 0.3 * Math.sin(p.pulseVal));

        if (p.y < -15) {
          p.y = height + 15;
          p.x = Math.random() * width;
        }
        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;

        ctx.globalAlpha = currentAlpha;
        const sprite = sprites[p.spriteIdx];
        if (sprite) {
          ctx.drawImage(sprite, p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
        }
      }
      ctx.globalAlpha = 1;
    }

    // Scroll throttle: pause drawing during scroll burst
    window.addEventListener('scroll', () => {
      isScrolling = true;
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        isScrolling = false;
      }, 100);
    }, { passive: true });

    // Auto pause when tab hidden
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        isVisible = false;
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      } else {
        isVisible = true;
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(update);
      }
    });

    // Auto pause when watching video on watch.html to give 100% GPU power to video
    const video = document.getElementById('mainVideo');
    if (video) {
      video.addEventListener('play', () => { isVisible = false; });
      video.addEventListener('pause', () => {
        isVisible = true;
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(update);
      });
    }

    window.addEventListener('resize', debounce(resize, 180), { passive: true });

    resize();
    animationFrameId = requestAnimationFrame(update);
  }

  function debounce(fn, ms) {
    let timer = null;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCinemaParticles);
  } else {
    initCinemaParticles();
  }
})();
