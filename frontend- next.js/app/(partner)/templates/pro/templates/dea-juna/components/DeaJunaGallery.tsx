"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, X, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const BACKGROUND_PHOTOS = [
  '/assets/dea-juna/couple-bg-1.jpg',
  '/assets/dea-juna/couple-bg-2.jpg',
  '/assets/dea-juna/couple-bg-3.jpg',
  '/assets/dea-juna/gallery-4.png',
  '/assets/dea-juna/gallery-5.png',
];

interface DeaJunaGalleryProps {
  tagline?: string;
  title?: string;
  gallery?: Array<{ url?: string; src?: string; alt?: string }>;
}

export const DeaJunaGallery: React.FC<DeaJunaGalleryProps> = ({
  tagline = 'Momen Bahagia Kami',
  title = 'Galeri Foto & Video',
  gallery,
}) => {
  const defaultPhotos = [
    { src: '/assets/dea-juna/gallery-1.png', alt: 'Caesar Hito & Felicya - Castle Romance' },
    { src: '/assets/dea-juna/gallery-2.png', alt: 'Caesar Hito & Felicya - Sweet Portrait' },
    { src: '/assets/dea-juna/gallery-3.png', alt: 'Caesar Hito & Felicya - Lake Serenade' },
    { src: '/assets/dea-juna/gallery-4.png', alt: 'Caesar Hito & Felicya - Pure Embrace' },
    { src: '/assets/dea-juna/gallery-5.png', alt: 'Caesar Hito & Felicya - Gentle Whispers' },
  ];
  const photos =
    Array.isArray(gallery) && gallery.length > 0
      ? gallery.map((g, i) => ({
          src: g.src || g.url || defaultPhotos[i % defaultPhotos.length].src,
          alt: g.alt || `Galeri #${i + 1}`,
        }))
      : defaultPhotos;

  // Background slideshow state (Dark Theme like Section 3)
  const [currentBgIdx, setCurrentBgIdx] = useState(0);

  // Top banner seamless infinite auto-slide state (Slides right-to-left continuously every 3s)
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);
  const [isBannerTransitioning, setIsBannerTransitioning] = useState(true);

  // Extended photos array with cloned first slide for seamless infinite looping
  const extendedPhotos = [...photos, photos[0]];

  // Lightbox state
  const [activePhotoIdx, setActivePhotoIdx] = useState<number | null>(null);

  // Video states (4 conditions: loading, playing, paused, error/fallback)
  const [videoStatus, setVideoStatus] = useState<'loading' | 'playing' | 'paused' | 'error'>('paused');
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // 1. Background Slideshow Timer (Every 4.5s)
  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIdx((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);
    return () => clearInterval(bgTimer);
  }, []);

  // 2. Top Banner Auto-Slide Timer (Continuous loop every 3s)
  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setCurrentBannerIdx((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(bannerTimer);
  }, []);

  // 3. Infinite Seamless Reset when reaching the cloned slide
  const handleBannerTransitionEnd = () => {
    if (currentBannerIdx >= photos.length) {
      setIsBannerTransitioning(false);
      setCurrentBannerIdx(0);
    }
  };

  useEffect(() => {
    if (!isBannerTransitioning) {
      const timer = setTimeout(() => {
        setIsBannerTransitioning(true);
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isBannerTransitioning]);

  const handleTogglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      setVideoStatus('loading');
      videoRef.current
        .play()
        .then(() => setVideoStatus('playing'))
        .catch(() => setVideoStatus('error'));
    } else {
      videoRef.current.pause();
      setVideoStatus('paused');
    }
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIdx === null) return;
    setActivePhotoIdx((activePhotoIdx - 1 + photos.length) % photos.length);
  };

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIdx === null) return;
    setActivePhotoIdx((activePhotoIdx + 1) % photos.length);
  };

  return (
    <section className="relative w-full py-16 px-6 text-white rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.7)] border-t-2 border-[#c6a36a]/80 z-20 overflow-hidden">
      
      {/* 1. Auto-sliding Prewedding Background (Dark Theme like Section 3) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#180306]">
        {BACKGROUND_PHOTOS.map((bgUrl, bgIdx) => (
          <div
            key={bgIdx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              bgIdx === currentBgIdx ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={bgUrl}
              alt="Prewedding Backdrop"
              className={`w-full h-full object-cover object-center transform transition-transform duration-[7000ms] ease-out ${
                bgIdx === currentBgIdx ? 'scale-105' : 'scale-100'
              }`}
            />
          </div>
        ))}

        {/* Cinematic Scrim Gradient Overlays for High Legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/65 to-black/85 z-[1]" />
        {/* Subtle Warm Burgundy Tint to Match Royal Velvet Theme */}
        <div className="absolute inset-0 bg-[#2b050a]/25 mix-blend-multiply z-[2]" />
        {/* Radial Vignette for Depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.7)_100%)] z-[3]" />
      </div>

      {/* 2. Top Right Floating Crimson Butterfly */}
      <div className="absolute top-6 right-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      {/* 3. Bottom Left Floating Crimson Butterfly */}
      <div className="absolute bottom-6 left-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-left">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <div className="text-center mb-8 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#e3cfa0] font-semibold uppercase mb-1.5 drop-shadow-sm">
            {tagline}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{title}</h2>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#e3cfa0] shadow-sm" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>
        </div>

        {/* 1. Prewedding Video Player (Same Video as Section 1) */}
        <div className="w-full mb-8">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-[0_12px_35px_rgba(0,0,0,0.6)] bg-black/60 border border-[#c6a36a]/50 group backdrop-blur-sm">
            <video
              ref={videoRef}
              src="/assets/dea-juna/greeting-video.mp4"
              poster="/assets/dea-juna/gallery-1.png"
              loop
              playsInline
              muted={isMuted}
              onWaiting={() => setVideoStatus('loading')}
              onPlaying={() => setVideoStatus('playing')}
              onPause={() => setVideoStatus('paused')}
              onError={() => setVideoStatus('error')}
              className="w-full h-full object-cover"
            />

            {/* Dark Overlay for Play State controls */}
            <div
              onClick={handleTogglePlay}
              className={`absolute inset-0 flex items-center justify-center transition-all cursor-pointer ${
                videoStatus === 'playing' ? 'bg-transparent hover:bg-black/30' : 'bg-black/50 backdrop-blur-[1px]'
              }`}
            >
              {videoStatus === 'loading' && (
                <div className="w-12 h-12 rounded-full border-4 border-[#e3cfa0]/30 border-t-[#e3cfa0] animate-spin" />
              )}

              {videoStatus === 'paused' && (
                <div className="w-16 h-16 rounded-full bg-gradient-to-r from-[#8e1220] to-[#ad1529] text-white flex items-center justify-center shadow-[0_6px_20px_rgba(142,18,32,0.6)] border border-[#e3cfa0]/60 hover:scale-110 active:scale-95 transition-all">
                  <Play className="w-7 h-7 ml-1 fill-current text-[#fdfaf5]" />
                </div>
              )}

              {videoStatus === 'playing' && (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity w-14 h-14 rounded-full bg-black/65 text-white flex items-center justify-center shadow-lg border border-white/20">
                  <Pause className="w-6 h-6 fill-current text-[#e3cfa0]" />
                </div>
              )}

              {videoStatus === 'error' && (
                <div className="p-4 text-center bg-black/80 text-white rounded-2xl max-w-[260px] border border-white/10">
                  <p className="text-xs font-semibold mb-2">Video Tidak Dapat Dimuat</p>
                  <button
                    onClick={handleTogglePlay}
                    className="px-3.5 py-1.5 rounded-full bg-[#8e1220] border border-[#c6a36a]/40 text-xs font-medium cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                </div>
              )}
            </div>

            {/* Video Controls Bar */}
            <div className="absolute bottom-3 right-3 flex items-center gap-2 z-20">
              <button
                onClick={handleToggleMute}
                aria-label={isMuted ? 'Nyalakan Suara Video' : 'Bisukan Suara Video'}
                className="w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-sm transition-all cursor-pointer border border-white/15"
              >
                {isMuted ? <VolumeX className="w-4 h-4 text-[#e3cfa0]" /> : <Volume2 className="w-4 h-4 text-[#e3cfa0]" />}
              </button>
            </div>

            {/* Video Title Tag */}
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-sm border border-[#c6a36a]/30 text-[#e3cfa0] text-[10px] font-sans tracking-wider uppercase font-semibold pointer-events-none">
              Prewedding Teaser
            </div>
          </div>
          <p className="text-[11px] text-[#e3cfa0]/80 text-center mt-2.5 italic">
            Sentuh video untuk memutar cuplikan romantis Caesar Hito &amp; Felicya
          </p>
        </div>

        {/* 2. Photo Gallery Layout */}
        <div className="w-full flex flex-col gap-3.5">
          
          {/* Main Top Banner: Infinite Seamless Slide Right-to-Left every 3 Seconds */}
          <div className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden shadow-[0_12px_35px_rgba(0,0,0,0.6)] border border-[#c6a36a]/50 bg-black/50 group">
            {/* Sliding Track: moves continuously from right to left without rewind */}
            <div
              onTransitionEnd={handleBannerTransitionEnd}
              className={`flex w-full h-full ${
                isBannerTransitioning ? 'transition-transform duration-700 ease-in-out' : ''
              }`}
              style={{ transform: `translateX(-${currentBannerIdx * 100}%)` }}
            >
              {extendedPhotos.map((photo, pIdx) => (
                <div
                  key={pIdx}
                  onClick={() => setActivePhotoIdx(pIdx % photos.length)}
                  className="w-full h-full shrink-0 relative cursor-pointer"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle Gradient & Hover Preview Cue */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <div className="w-11 h-11 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center shadow-lg border border-[#e3cfa0]/50">
                      <Maximize2 className="w-4 h-4 text-[#e3cfa0]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination dots & counter badge have been removed completely as requested */}
          </div>

          {/* 2x2 Grid for Photos with Frosted Glass Border */}
          <div className="grid grid-cols-2 gap-3.5">
            {photos.slice(1).map((photo, index) => {
              const realIdx = index + 1;
              return (
                <div
                  key={realIdx}
                  onClick={() => setActivePhotoIdx(realIdx)}
                  className="group relative aspect-square rounded-2xl overflow-hidden shadow-lg border border-[#c6a36a]/45 cursor-pointer bg-black/40 backdrop-blur-xs transition-all duration-300 hover:border-[#e3cfa0] hover:scale-[1.02]"
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="w-8 h-8 rounded-full bg-black/60 backdrop-blur-sm text-white flex items-center justify-center shadow-lg border border-[#e3cfa0]/50">
                      <Maximize2 className="w-3.5 h-3.5 text-[#e3cfa0]" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Lightbox Fullscreen Modal */}
        {activePhotoIdx !== null && (
          <div
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between items-center p-4 backdrop-blur-md animate-fadeIn"
            onClick={() => setActivePhotoIdx(null)}
          >
            {/* Header: Close Button & Counter */}
            <div className="w-full flex items-center justify-between text-white z-10 px-2 py-3">
              <span className="font-sans text-xs tracking-wider text-[#e3cfa0] font-semibold">
                {activePhotoIdx + 1} / {photos.length}
              </span>
              <button
                onClick={() => setActivePhotoIdx(null)}
                aria-label="Tutup Galeri"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all cursor-pointer"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Image Preview with Arrows */}
            <div className="relative w-full max-w-[500px] flex-1 flex items-center justify-center my-auto">
              <button
                onClick={handlePrevPhoto}
                aria-label="Foto Sebelumnya"
                className="absolute left-2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer active:scale-95"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <img
                src={photos[activePhotoIdx].src}
                alt={photos[activePhotoIdx].alt}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl animate-scaleUp"
              />

              <button
                onClick={handleNextPhoto}
                aria-label="Foto Berikutnya"
                className="absolute right-2 z-20 w-11 h-11 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition-all cursor-pointer active:scale-95"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Caption */}
            <div className="w-full text-center py-2 text-white/80 text-xs font-sans">
              {photos[activePhotoIdx].alt}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};