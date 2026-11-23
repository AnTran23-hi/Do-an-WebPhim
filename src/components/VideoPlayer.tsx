import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  Volume2,
  Volume1,
  VolumeX,
  Maximize,
  Minimize,
  Settings,
  SkipForward,
  ArrowLeft,
  Tv,
  AlertCircle,
  RefreshCw,
  Sliders,
  Check,
} from 'lucide-react';
import { Movie, Episode, WatchProgress } from '../types';
import { saveWatchProgress, getWatchProgressMap } from '../services/storage';
import { useToast } from '../context/ToastContext';
import { getYouTubeEmbedUrl, getYouTubeVideoId } from '../utils/video';

interface VideoPlayerProps {
  movie: Movie;
  seasonNumber?: number;
  episodeNumber?: number;
  onNextEpisode?: () => void;
  onSelectEpisode?: (seasonNum: number, episodeNum: number) => void;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  movie,
  seasonNumber = 1,
  episodeNumber = 1,
  onNextEpisode,
  onSelectEpisode,
}) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const hideControlsTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Player State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [volume, setVolume] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [quality, setQuality] = useState('1080p Full HD');
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showEpisodeDrawer, setShowEpisodeDrawer] = useState(false);
  const [autoNextCountdown, setAutoNextCountdown] = useState<number | null>(null);

  // Find current episode if series
  const currentSeason = movie.seasons?.find(s => s.seasonNumber === seasonNumber) || movie.seasons?.[0];
  const currentEpisode: Episode | undefined = currentSeason?.episodes.find(
    e => e.episodeNumber === episodeNumber
  ) || currentSeason?.episodes[0];

  const activeVideoUrl =
    movie.type === 'series' && currentEpisode?.videoUrl
      ? currentEpisode.videoUrl
      : movie.videoUrl;
  const youtubeVideoId = getYouTubeVideoId(activeVideoUrl);

  const currentTitle =
    movie.type === 'series' && currentEpisode
      ? `${movie.title} • Mùa ${currentSeason?.seasonNumber || 1} Tập ${currentEpisode.episodeNumber}: ${currentEpisode.title}`
      : movie.title;

  // Has next episode?
  const hasNextEpisode =
    movie.type === 'series' &&
    currentSeason &&
    currentSeason.episodes.some(e => e.episodeNumber === (currentEpisode?.episodeNumber || 1) + 1);

  // Resume playback from saved progress
  useEffect(() => {
    const progressMap = getWatchProgressMap();
    const saved = progressMap[movie.id];
    if (!youtubeVideoId && saved && saved.currentTime > 5 && videoRef.current) {
      // If within 95% of duration, resume
      if (saved.duration && saved.currentTime < saved.duration * 0.95) {
        videoRef.current.currentTime = saved.currentTime;
        setCurrentTime(saved.currentTime);
        showToast(`Đã tiếp tục xem từ ${formatTime(saved.currentTime)}`, 'info');
      }
    }
  }, [movie.id, youtubeVideoId]);

  // Autohide controls on mouse idle
  const handleMouseMove = () => {
    setShowControls(true);
    if (hideControlsTimer.current) clearTimeout(hideControlsTimer.current);
    hideControlsTimer.current = setTimeout(() => {
      if (isPlaying && !showSettingsMenu && !showEpisodeDrawer) {
        setShowControls(false);
      }
    }, 3200);
  };

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if focus is on inputs
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return;

      switch (e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
        case 'arrowleft':
          e.preventDefault();
          skip(-10);
          break;
        case 'arrowright':
          e.preventDefault();
          skip(10);
          break;
        case 'arrowup':
          e.preventDefault();
          changeVolume(Math.min(1, volume + 0.1));
          break;
        case 'arrowdown':
          e.preventDefault();
          changeVolume(Math.max(0, volume - 0.1));
          break;
        case 'escape':
          if (isFullscreen) {
            document.exitFullscreen().catch(() => {});
          } else {
            navigate(-1);
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, isFullscreen, volume, isMuted]);

  // Save progress periodically and on unmount
  const saveCurrentProgress = useCallback(() => {
    if (!youtubeVideoId && videoRef.current && duration > 0) {
      const cur = videoRef.current.currentTime;
      const progressPercent = Math.round((cur / duration) * 100);
      const progress: WatchProgress = {
        movieId: movie.id,
        currentTime: Math.floor(cur),
        duration: Math.floor(duration),
        progressPercent,
        seasonNumber,
        episodeNumber,
        updatedAt: Date.now(),
      };
      saveWatchProgress(progress);
    }
  }, [movie.id, duration, seasonNumber, episodeNumber, youtubeVideoId]);

  useEffect(() => {
    const interval = setInterval(saveCurrentProgress, 5000);
    return () => {
      clearInterval(interval);
      saveCurrentProgress();
    };
  }, [saveCurrentProgress]);

  // Video Event Handlers
  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
      saveCurrentProgress();
    }
  };

  const skip = (seconds: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = Math.min(
      duration,
      Math.max(0, videoRef.current.currentTime + seconds)
    );
    setShowControls(true);
  };

  const changeVolume = (newVol: number) => {
    if (!videoRef.current) return;
    videoRef.current.volume = newVol;
    setVolume(newVol);
    setIsMuted(newVol === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.muted = false;
      setIsMuted(false);
      videoRef.current.volume = volume > 0 ? volume : 0.5;
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);

    // Calculate buffer
    if (videoRef.current.buffered.length > 0) {
      const bufferedEnd = videoRef.current.buffered.end(videoRef.current.buffered.length - 1);
      setBufferedPercent((bufferedEnd / (videoRef.current.duration || 1)) * 100);
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
    setIsLoading(false);
    setHasError(false);
  };

  const handleEnded = () => {
    setIsPlaying(false);
    saveCurrentProgress();
    if (hasNextEpisode && onNextEpisode) {
      // Start 5-second countdown to auto next episode
      setAutoNextCountdown(5);
    }
  };

  // Auto-next countdown ticker
  useEffect(() => {
    if (autoNextCountdown === null) return;
    if (autoNextCountdown <= 0) {
      setAutoNextCountdown(null);
      if (onNextEpisode) onNextEpisode();
      return;
    }
    const timer = setTimeout(() => {
      setAutoNextCountdown(prev => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [autoNextCountdown, onNextEpisode]);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!progressBarRef.current || !videoRef.current || duration === 0) return;
    const rect = progressBarRef.current.getBoundingClientRect();
    const pos = (e.clientX - rect.left) / rect.width;
    const seekTime = Math.max(0, Math.min(duration, pos * duration));
    videoRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
    }
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleSpeedChange = (speed: number) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = speed;
    setPlaybackSpeed(speed);
    setShowSettingsMenu(false);
    showToast(`Tốc độ phát: ${speed}x`, 'info');
  };

  const handleQualityChange = (q: string) => {
    setQuality(q);
    setShowSettingsMenu(false);
    showToast(`Đã chuyển sang chất lượng: ${q}`, 'info');
  };

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(() => {});
    }
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative w-full h-screen bg-black overflow-hidden select-none flex items-center justify-center font-sans"
    >
      {youtubeVideoId ? (
        <iframe
          src={getYouTubeEmbedUrl(youtubeVideoId)}
          title={`YouTube player: ${currentTitle}`}
          className="w-full h-full border-0 bg-black"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <video
          ref={videoRef}
          src={activeVideoUrl}
          poster={movie.backdrop}
          onClick={togglePlay}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onWaiting={() => setIsLoading(true)}
          onPlaying={() => {
            setIsLoading(false);
            setIsPlaying(true);
          }}
          onEnded={handleEnded}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
          className="w-full h-full object-contain cursor-pointer"
          playsInline
        />
      )}

      {/* Buffering Loading Spinner */}
      {isLoading && !hasError && !youtubeVideoId && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 pointer-events-none z-20">
          <div className="flex flex-col items-center gap-3">
            <div className="w-14 h-14 border-4 border-red-600/30 border-t-red-600 rounded-full animate-spin" />
            <span className="text-xs tracking-wider uppercase font-semibold text-neutral-300">
              Đang tải luồng phát...
            </span>
          </div>
        </div>
      )}

      {/* Error State with Retry Button */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/85 z-30 p-6 text-center">
          <div className="max-w-md flex flex-col items-center gap-4 bg-neutral-900/90 border border-neutral-800 p-8 rounded-2xl shadow-2xl backdrop-blur-md">
            <AlertCircle className="w-12 h-12 text-red-500" />
            <h3 className="text-lg font-bold text-white">Lỗi Nguồn Phát Video</h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Không thể kết nối đến nguồn dữ liệu video mẫu. Vui lòng kiểm tra lại kết nối mạng hoặc thử phát lại.
            </p>
            <div className="flex items-center gap-3 mt-2">
              <button
                onClick={handleRetry}
                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Thử lại ngay</span>
              </button>
              <button
                onClick={() => navigate(-1)}
                className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-semibold px-4 py-2.5 rounded-xl transition-all"
              >
                Quay lại
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Auto Next Episode Countdown Overlay */}
      {autoNextCountdown !== null && (
        <div className="absolute bottom-24 right-8 z-40 bg-neutral-900/95 border border-red-500/50 p-5 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col gap-3 max-w-xs animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-500 uppercase tracking-wider">Tập tiếp theo</span>
            <span className="text-xs text-neutral-400">Tự động phát sau {autoNextCountdown}s</span>
          </div>
          <p className="text-sm font-semibold text-white truncate">
            Tập {(currentEpisode?.episodeNumber || 1) + 1}
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => {
                setAutoNextCountdown(null);
                if (onNextEpisode) onNextEpisode();
              }}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-lg transition-all"
            >
              Phát ngay
            </button>
            <button
              onClick={() => setAutoNextCountdown(null)}
              className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs px-3 py-2 rounded-lg transition-all"
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* TOP BAR: Back button & Title (Auto hides) */}
      <div
        className={`absolute top-0 left-0 right-0 z-30 p-4 sm:p-6 bg-gradient-to-b from-black/90 via-black/40 to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 sm:p-2.5 rounded-full bg-black/60 hover:bg-neutral-800/80 text-white border border-neutral-700 backdrop-blur-md transition-all duration-200"
              aria-label="Quay lại"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-bold text-white tracking-tight drop-shadow truncate max-w-md sm:max-w-xl">
                {currentTitle}
              </span>
              <span className="text-[11px] text-neutral-400 hidden sm:inline">
                {movie.quality} • Âm thanh Dolby 5.1
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-red-600/80 text-white border border-red-500/40 uppercase">
              {youtubeVideoId ? 'YouTube' : quality}
            </span>
            {youtubeVideoId && movie.type === 'series' && movie.seasons && (
              <button
                onClick={() => setShowEpisodeDrawer(!showEpisodeDrawer)}
                className="p-1.5 rounded-lg border border-neutral-700 bg-black/60 text-white"
                title="Danh sách tập phim"
                aria-label="Danh sách tập phim"
              >
                <Tv className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* BOTTOM CONTROLS BAR (Auto hides) */}
      <div
        className={`${youtubeVideoId ? 'hidden' : ''} absolute bottom-0 left-0 right-0 z-30 p-4 sm:p-6 bg-gradient-to-t from-black/95 via-black/60 to-transparent transition-opacity duration-300 flex flex-col gap-3 ${
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex flex-col gap-3">
          {/* Seek Progress Bar */}
          <div
            ref={progressBarRef}
            onClick={handleSeek}
            className="group/seek relative w-full h-1.5 hover:h-3 bg-neutral-700/60 rounded-full cursor-pointer transition-all duration-200"
          >
            {/* Buffered Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-neutral-500/40 rounded-full"
              style={{ width: `${bufferedPercent}%` }}
            />
            {/* Current Played Bar */}
            <div
              className="absolute left-0 top-0 bottom-0 bg-red-600 rounded-full relative"
              style={{ width: `${progressPercent}%` }}
            >
              {/* Scrubber Knob */}
              <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white shadow-md opacity-0 group-hover/seek:opacity-100 transition-opacity" />
            </div>
          </div>

          {/* Control Buttons Row */}
          <div className="flex items-center justify-between">
            {/* Left Controls: Play, Skip, Volume, Time */}
            <div className="flex items-center gap-3 sm:gap-4">
              {/* Play / Pause */}
              <button
                onClick={togglePlay}
                className="text-white hover:text-red-500 transition-colors p-1"
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát'}
              >
                {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white ml-0.5" />}
              </button>

              {/* Rewind 10s */}
              <button
                onClick={() => skip(-10)}
                className="text-neutral-300 hover:text-white transition-colors p-1"
                title="Tua lùi 10 giây (←)"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              {/* Forward 10s */}
              <button
                onClick={() => skip(10)}
                className="text-neutral-300 hover:text-white transition-colors p-1"
                title="Tua tới 10 giây (→)"
              >
                <RotateCw className="w-5 h-5" />
              </button>

              {/* Volume & Mute */}
              <div className="flex items-center gap-2 group/vol">
                <button
                  onClick={toggleMute}
                  className="text-neutral-300 hover:text-white transition-colors p-1"
                  aria-label="Âm lượng"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-5 h-5 text-red-400" />
                  ) : volume < 0.5 ? (
                    <Volume1 className="w-5 h-5" />
                  ) : (
                    <Volume2 className="w-5 h-5" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={e => changeVolume(parseFloat(e.target.value))}
                  className="w-16 sm:w-20 accent-red-600 h-1 bg-neutral-600 rounded-lg cursor-pointer hidden sm:block opacity-70 group-hover/vol:opacity-100 transition-opacity"
                />
              </div>

              {/* Time Display */}
              <div className="text-xs text-neutral-300 font-mono font-medium ml-2">
                <span>{formatTime(currentTime)}</span>
                <span className="text-neutral-500 mx-1">/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Controls: Series Drawer, Next Ep, Speed/Quality Settings, Fullscreen */}
            <div className="flex items-center gap-3 sm:gap-4 relative">
              {/* Next Episode button (for TV series) */}
              {hasNextEpisode && onNextEpisode && (
                <button
                  onClick={onNextEpisode}
                  className="flex items-center gap-1.5 text-xs font-semibold text-neutral-300 hover:text-white bg-neutral-800/80 hover:bg-neutral-700 px-3 py-1.5 rounded-lg border border-neutral-700 transition-colors"
                  title="Tập tiếp theo"
                >
                  <span>Tập kế tiếp</span>
                  <SkipForward className="w-4 h-4" />
                </button>
              )}

              {/* Episode selector drawer button (for TV series) */}
              {movie.type === 'series' && movie.seasons && (
                <button
                  onClick={() => setShowEpisodeDrawer(!showEpisodeDrawer)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    showEpisodeDrawer
                      ? 'bg-red-600 text-white border-red-500'
                      : 'text-neutral-300 hover:text-white border-transparent hover:bg-neutral-800'
                  }`}
                  title="Danh sách tập phim"
                >
                  <Tv className="w-5 h-5" />
                </button>
              )}

              {/* Settings Menu Button (Quality & Speed) */}
              <div className="relative">
                <button
                  onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                  className={`p-1.5 rounded-lg border transition-colors ${
                    showSettingsMenu
                      ? 'bg-neutral-800 text-white border-neutral-600'
                      : 'text-neutral-300 hover:text-white border-transparent hover:bg-neutral-800'
                  }`}
                  title="Cài đặt tốc độ và chất lượng"
                >
                  <Settings className="w-5 h-5" />
                </button>

                {/* Settings Popup Menu */}
                {showSettingsMenu && (
                  <div className="absolute right-0 bottom-full mb-3 w-64 bg-[#0e1017]/95 border border-neutral-800 rounded-2xl p-4 shadow-2xl backdrop-blur-2xl flex flex-col gap-4 text-xs z-50">
                    {/* Quality section */}
                    <div>
                      <span className="font-semibold text-neutral-400 uppercase tracking-wider block mb-2 text-[10px]">
                        Chất lượng hình ảnh
                      </span>
                      <div className="flex flex-col gap-1">
                        {['4K Ultra HD', '1080p Full HD', '720p HD', 'Tự động (Auto)'].map(q => (
                          <button
                            key={q}
                            onClick={() => handleQualityChange(q)}
                            className={`flex items-center justify-between p-2 rounded-lg text-left transition-colors ${
                              quality === q
                                ? 'bg-red-600/20 text-red-400 font-bold'
                                : 'text-neutral-300 hover:bg-neutral-800'
                            }`}
                          >
                            <span>{q}</span>
                            {quality === q && <Check className="w-3.5 h-3.5 text-red-500" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Playback speed section */}
                    <div className="pt-2 border-t border-neutral-800">
                      <span className="font-semibold text-neutral-400 uppercase tracking-wider block mb-2 text-[10px]">
                        Tốc độ phát
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                          <button
                            key={speed}
                            onClick={() => handleSpeedChange(speed)}
                            className={`p-1.5 rounded-lg font-semibold text-center transition-colors ${
                              playbackSpeed === speed
                                ? 'bg-red-600 text-white'
                                : 'bg-neutral-800 text-neutral-300 hover:text-white'
                            }`}
                          >
                            {speed}x
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Fullscreen Toggle */}
              <button
                onClick={toggleFullscreen}
                className="text-neutral-300 hover:text-white transition-colors p-1"
                aria-label={isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình (F)'}
                title="Toàn màn hình (F)"
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Episode Drawer Modal (Side Drawer) */}
      {showEpisodeDrawer && movie.type === 'series' && currentSeason && (
        <div className="absolute right-0 top-0 bottom-0 w-80 sm:w-96 bg-[#0e1017]/95 border-l border-neutral-800 z-50 p-6 flex flex-col gap-4 backdrop-blur-2xl animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
            <h4 className="text-base font-bold text-white font-['Outfit']">Chọn tập phim</h4>
            <button
              onClick={() => setShowEpisodeDrawer(false)}
              className="text-neutral-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="overflow-y-auto no-scrollbar flex flex-col gap-2.5 flex-1">
            {currentSeason.episodes.map(ep => (
              <div
                key={ep.episodeNumber}
                onClick={() => {
                  setShowEpisodeDrawer(false);
                  if (onSelectEpisode) {
                    onSelectEpisode(currentSeason.seasonNumber, ep.episodeNumber);
                  }
                }}
                className={`p-3 rounded-xl border cursor-pointer flex gap-3 transition-all ${
                  ep.episodeNumber === (currentEpisode?.episodeNumber || 1)
                    ? 'bg-red-600/20 border-red-500/60 text-white'
                    : 'bg-neutral-900/60 hover:bg-neutral-800 border-neutral-800 text-neutral-300'
                }`}
              >
                <div className="w-20 aspect-video rounded overflow-hidden shrink-0 relative bg-neutral-950">
                  <img src={ep.thumbnail || movie.backdrop} alt={ep.title} className="w-full h-full object-cover" />
                  <span className="absolute bottom-0.5 right-0.5 bg-black/80 text-[9px] px-1 rounded text-neutral-300">
                    {ep.duration}
                  </span>
                </div>
                <div className="flex flex-col min-w-0 justify-center">
                  <span className="text-xs font-bold truncate">
                    Tập {ep.episodeNumber}: {ep.title}
                  </span>
                  <p className="text-[10px] text-neutral-400 line-clamp-1 mt-0.5">
                    {ep.overview}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
