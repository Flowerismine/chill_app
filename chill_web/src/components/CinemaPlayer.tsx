import React, { useEffect, useRef, useState } from 'react';
import Hls from 'hls.js';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize,
  RotateCcw, RotateCw, Subtitles, Loader2, AlertCircle, RefreshCw
} from 'lucide-react';
import { useFilms } from '../context/FilmContext';

interface CinemaPlayerProps {
  videoUrl: string;
  poster?: string;
  autoPlay?: boolean;
  filmId?: string;
  episodeId?: string;
  subtitleUrl?: string;
}

export const CinemaPlayer: React.FC<CinemaPlayerProps> = ({ 
  videoUrl, 
  poster, 
  autoPlay = true, 
  filmId, 
  episodeId,
  subtitleUrl 
}) => {
  const { saveProgress } = useFilms();
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);

  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showSubtitles, setShowSubtitles] = useState(true);
  
  const controlsTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (!videoUrl) return;

    const video = videoRef.current;
    if (!video) return;

    setHasError(false);
    setErrorMessage('');
    setIsBuffering(true);
    setCurrentTime(0);
    video.currentTime = 0;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    const isHls = videoUrl.includes('.m3u8');

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: false,
      });

      hls.loadSource(videoUrl);
      hls.attachMedia(video);
      hlsRef.current = hls;

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setIsBuffering(false);
        if (autoPlay) {
          video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      });

      hls.on(Hls.Events.ERROR, (_, data) => {
        if (data.fatal) {
          switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
              hls.startLoad();
              break;
            case Hls.ErrorTypes.MEDIA_ERROR:
              hls.recoverMediaError();
              break;
            default:
              setErrorMessage('Gagal memuat format streaming HLS.');
              setHasError(true);
              hls.destroy();
              break;
          }
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = videoUrl;
      video.addEventListener('loadedmetadata', () => {
        setIsBuffering(false);
        if (autoPlay) video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }, { once: true });
    } else {
      video.src = videoUrl;
      video.load();
      setIsBuffering(false);
      if (autoPlay) {
        video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [videoUrl, autoPlay]);

  const togglePlay = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) e.stopPropagation();
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      if (Math.floor(videoRef.current.currentTime) % 10 === 0 && filmId) {
        saveProgress(filmId, episodeId, videoRef.current.currentTime, videoRef.current.duration);
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const skip = (seconds: number, e?: React.MouseEvent | React.TouchEvent) => {
    if (e) e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(0, Math.min(videoRef.current.duration || 0, videoRef.current.currentTime + seconds));
    }
  };

  const toggleMute = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      if (val === 0) setIsMuted(true);
      else setIsMuted(false);
    }
  };

  // FULLSCREEN ENGINE UNTUK SAFARI / IOS / CHROME / DESKTOP
  const toggleFullscreen = (e?: React.MouseEvent | React.TouchEvent) => {
    if (e) {
      e.stopPropagation();
    }

    const container = containerRef.current as any;
    const video = videoRef.current as any;
    if (!container && !video) return;

    const isDocFull = !!(
      document.fullscreenElement ||
      (document as any).webkitFullscreenElement ||
      (document as any).webkitCurrentFullScreenElement ||
      (document as any).mozFullScreenElement ||
      (document as any).msFullscreenElement
    );
    const isVideoFull = !!(video && (video.webkitDisplayingFullscreen || (video as any).webkitFullscreenElement));

    const currentlyFullscreen = isDocFull || isVideoFull || isFullscreen;

    if (currentlyFullscreen) {
      // Keluar dari Fullscreen
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      } else if ((document as any).webkitExitFullscreen) {
        (document as any).webkitExitFullscreen();
      } else if ((document as any).webkitCancelFullScreen) {
        (document as any).webkitCancelFullScreen();
      } else if (video && typeof video.webkitExitFullscreen === 'function') {
        video.webkitExitFullscreen();
      }
      setIsFullscreen(false);
      return;
    }

    // MASUK FULLSCREEN
    // 1. Khusus iOS Safari (iPhone / iPad) -> Wajib panggil video.webkitEnterFullscreen secara sinkron
    const isIOS = typeof navigator !== 'undefined' && (
      /iPad|iPhone|iPod/.test(navigator.userAgent) || 
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );

    if (isIOS && video && typeof video.webkitEnterFullscreen === 'function') {
      try {
        video.webkitEnterFullscreen();
        setIsFullscreen(true);
        return;
      } catch (err) {
        console.warn('iOS video.webkitEnterFullscreen:', err);
      }
    }

    // 2. Desktop Safari / Mac / Chrome / Android / PC
    if (container) {
      if (container.requestFullscreen) {
        container.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {
          if (video && typeof video.webkitEnterFullscreen === 'function') {
            video.webkitEnterFullscreen();
            setIsFullscreen(true);
          }
        });
      } else if (container.webkitRequestFullscreen) {
        container.webkitRequestFullscreen();
        setIsFullscreen(true);
      } else if (container.webkitRequestFullScreen) {
        container.webkitRequestFullScreen();
        setIsFullscreen(true);
      } else if (container.mozRequestFullScreen) {
        container.mozRequestFullScreen();
        setIsFullscreen(true);
      } else if (container.msRequestFullscreen) {
        container.msRequestFullscreen();
        setIsFullscreen(true);
      } else if (video && typeof video.webkitEnterFullscreen === 'function') {
        video.webkitEnterFullscreen();
        setIsFullscreen(true);
      }
    } else if (video && typeof video.webkitEnterFullscreen === 'function') {
      video.webkitEnterFullscreen();
      setIsFullscreen(true);
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      const video = videoRef.current as any;
      const isFull = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).webkitCurrentFullScreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement ||
        (video && video.webkitDisplayingFullscreen)
      );
      setIsFullscreen(isFull);
    };

    const video = videoRef.current as any;
    const onWebkitBegin = () => setIsFullscreen(true);
    const onWebkitEnd = () => setIsFullscreen(false);

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    if (video) {
      video.addEventListener('webkitbeginfullscreen', onWebkitBegin);
      video.addEventListener('webkitendfullscreen', onWebkitEnd);
    }

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
      if (video) {
        video.removeEventListener('webkitbeginfullscreen', onWebkitBegin);
        video.removeEventListener('webkitendfullscreen', onWebkitEnd);
      }
    };
  }, []);

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return "00:00";
    const h = Math.floor(timeInSeconds / 3600);
    const m = Math.floor((timeInSeconds % 3600) / 60);
    const s = Math.floor(timeInSeconds % 60);
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const showControlsTemporarily = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (isPlaying) {
      controlsTimeoutRef.current = setTimeout(() => setShowControls(false), 4000);
    }
  };

  const handleBackdropClick = () => {
    if (!showControls) {
      showControlsTemporarily();
    } else {
      togglePlay();
    }
  };

  if (!videoUrl) return null;

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden"
      onMouseMove={showControlsTemporarily}
      onTouchStart={showControlsTemporarily}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onDoubleClick={(e) => toggleFullscreen(e)}
    >
      {/* Video Element */}
      <video
        ref={videoRef}
        poster={poster}
        className="w-full h-full object-contain"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsBuffering(true)}
        onPlaying={() => setIsBuffering(false)}
        onError={() => {
          setHasError(true);
          setErrorMessage('Video gagal dimuat atau dilarang oleh server.');
        }}
        crossOrigin="anonymous"
        playsInline
        // @ts-ignore
        webkit-playsinline="true"
      >
        {showSubtitles && subtitleUrl && (
          <track
            kind="subtitles"
            src={subtitleUrl}
            srcLang="id"
            label="Indonesia"
            default
          />
        )}
      </video>

      {/* Transparent Clickable Backdrop for Play/Pause and Show Controls */}
      <div 
        className="absolute inset-0 z-10 cursor-pointer"
        onClick={handleBackdropClick}
      />

      {/* Floating Top Bar with Quick Fullscreen Button */}
      <div 
        className={`absolute top-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-b from-black/80 to-transparent z-30 flex items-center justify-between transition-opacity duration-300 pointer-events-auto ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs sm:text-sm font-bold text-white/90 drop-shadow truncate max-w-[200px] sm:max-w-md">
            {filmId ? 'Chill Sinematik' : ''}
          </span>
        </div>

        {/* Top Right Quick Fullscreen Button */}
        <button
          type="button"
          onClick={(e) => toggleFullscreen(e)}
          onTouchEnd={(e) => toggleFullscreen(e)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold shadow-xl backdrop-blur-md transition active:scale-95 cursor-pointer z-40 pointer-events-auto"
          title="Layar Penuh"
        >
          {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          <span>{isFullscreen ? 'Kecilkan' : 'Layar Penuh'}</span>
        </button>
      </div>

      {isBuffering && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-20 pointer-events-none">
          <Loader2 className="w-12 h-12 text-red-600 animate-spin" />
        </div>
      )}

      {hasError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-40 p-4">
          <AlertCircle className="w-16 h-16 text-red-600 mb-4" />
          <h3 className="text-xl font-bold text-white mb-2 text-center">Kendala Memuat Video</h3>
          <p className="text-zinc-400 text-center px-4 max-w-md mb-6 text-sm">{errorMessage}</p>
          <button 
            type="button"
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-3 bg-white text-black font-bold rounded-lg hover:bg-zinc-200 transition cursor-pointer shadow-lg active:scale-95"
          >
            <RefreshCw className="w-5 h-5" /> Coba Muat Ulang
          </button>
        </div>
      )}

      {!isPlaying && !isBuffering && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 z-20 pointer-events-none">
          <button 
            type="button"
            className="w-16 h-16 sm:w-20 sm:h-20 bg-red-600 rounded-full flex items-center justify-center backdrop-blur-sm pointer-events-auto cursor-pointer hover:bg-red-700 hover:scale-110 active:scale-95 transition-all shadow-[0_0_30px_rgba(220,38,38,0.6)]" 
            onClick={(e) => togglePlay(e)}
            onTouchEnd={(e) => togglePlay(e)}
          >
            <Play className="w-8 h-8 sm:w-10 sm:h-10 text-white fill-current ml-1.5" />
          </button>
        </div>
      )}

      {/* Bottom Controls Bar */}
      <div 
        className={`absolute bottom-0 left-0 right-0 p-3 sm:p-4 pt-12 sm:pt-16 bg-gradient-to-t from-black/95 via-black/70 to-transparent z-30 transition-opacity duration-300 pointer-events-auto ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
      >
        {/* Progress Timeline Slider */}
        <div className="flex items-center gap-2 mb-2 sm:mb-3">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-red-600 hover:h-2.5 transition-all"
          />
        </div>

        {/* Action Controls Row */}
        <div className="flex items-center justify-between gap-2">
          
          {/* Left Controls: Play, Skip, Volume, Time */}
          <div className="flex items-center gap-2 sm:gap-4 md:gap-5 min-w-0">
            <button 
              type="button"
              onClick={(e) => togglePlay(e)} 
              onTouchEnd={(e) => togglePlay(e)}
              className="text-white hover:text-red-500 active:scale-90 transition cursor-pointer p-1.5"
            >
              {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />}
            </button>
            <button 
              type="button"
              onClick={(e) => skip(-10, e)} 
              onTouchEnd={(e) => skip(-10, e)}
              className="text-white hover:text-zinc-300 active:scale-90 transition cursor-pointer p-1.5"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <button 
              type="button"
              onClick={(e) => skip(10, e)} 
              onTouchEnd={(e) => skip(10, e)}
              className="text-white hover:text-zinc-300 active:scale-90 transition cursor-pointer p-1.5"
            >
              <RotateCw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Volume */}
            <div className="hidden sm:flex items-center gap-2 group">
              <button 
                type="button"
                onClick={(e) => toggleMute(e)} 
                onTouchEnd={(e) => toggleMute(e)}
                className="text-white hover:text-zinc-300 active:scale-90 transition cursor-pointer p-1.5"
              >
                {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-0 opacity-0 group-hover:w-16 md:group-hover:w-20 group-hover:opacity-100 h-1 bg-zinc-600 rounded-lg appearance-none cursor-pointer accent-white transition-all duration-300 origin-left"
              />
            </div>
            
            {/* Timestamp display */}
            <span className="text-[11px] sm:text-xs md:text-sm font-semibold text-zinc-300 tabular-nums truncate">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {/* Right Controls: Subtitles, Fullscreen (ALWAYS VISIBLE & HIGH Z-INDEX) */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {subtitleUrl && (
              <button 
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowSubtitles(!showSubtitles);
                }} 
                className={`p-1.5 sm:p-2 rounded-lg transition cursor-pointer active:scale-90 ${showSubtitles ? 'text-white bg-white/10' : 'text-zinc-500 hover:text-white'}`}
                title="Subtitle"
              >
                <Subtitles className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Fullscreen Button */}
            <button 
              type="button"
              onClick={(e) => toggleFullscreen(e)} 
              onTouchEnd={(e) => toggleFullscreen(e)}
              className="p-2 sm:p-2.5 rounded-lg bg-red-600 hover:bg-red-700 active:bg-red-800 text-white transition active:scale-90 cursor-pointer flex items-center justify-center shadow-lg"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh (Fullscreen)'}
            >
              {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
