"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, X, ChevronLeft, ChevronRight, Film } from 'lucide-react';
import { ParthaStarData } from '../types';
import { BalineseWaveDivider, FrangipaniIcon } from './ParthaStarIcons';

interface ParthaStarGalleryProps {
  gallery: ParthaStarData['gallery'];
  tagline?: string;
  title?: string;
}

const BG_PHOTOS = [
  '/assets/partha-star/photo-4.jpg',
  '/assets/partha-star/photo-6.jpg',
  '/assets/partha-star/photo-7.jpg',
  '/assets/partha-star/photo-10.jpg',
];

export const ParthaStarGallery: React.FC<ParthaStarGalleryProps> = ({
  gallery,
  tagline = 'Galeri Bahagia',
  title = 'Momen Bahagia',
}) => {
  // 1. Background Ambient Slideshow State
  const [bgIdx, setBgIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBgIdx((prev) => (prev + 1) % BG_PHOTOS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // 2. Video Player State
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const toggleVideoPlay = () => {
    if (videoRef.current) {
      if (isVideoPlaying) {
        videoRef.current.pause();
        setIsVideoPlaying(false);
      } else {
        videoRef.current.play();
        setIsVideoPlaying(true);
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // 3. Featured Photo Slideshow State
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [isAutoSlide, setIsAutoSlide] = useState(true);

  useEffect(() => {
    if (!isAutoSlide) return;
    const timer = setInterval(() => {
      setActivePhotoIdx((prev) => (prev + 1) % gallery.length);
    }, 3800);
    return () => clearInterval(timer);
  }, [isAutoSlide, gallery.length]);

  // 4. Lightbox Modal State
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const openLightbox = (idx: number) => {
    setLightboxIdx(idx);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxIdx(null);
    document.body.style.overflow = 'auto';
  };

  const handleLightboxPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIdx !== null) {
      setLightboxIdx((lightboxIdx - 1 + gallery.length) % gallery.length);
    }
  };

  const handleLightboxNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIdx !== null) {
      setLightboxIdx((lightboxIdx + 1) % gallery.length);
    }
  };

  // 4 Grid Cards beneath the featured slideshow
  const gridCards = gallery.slice(0, 4);

  return (
    <section
      id="gallery"
      className="relative w-full -mt-8 pt-14 pb-20 px-4 sm:px-5 bg-[#07131e] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      {/* ================= 1. CINEMATIC AMBIENT BACKGROUND SLIDESHOW ================= */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#07131e] rounded-t-[46px] sm:rounded-t-[50px]">
        {BG_PHOTOS.map((url, idx) => {
          const isActive = idx === bgIdx;
          return (
            <div
              key={url}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isActive ? 'opacity-35' : 'opacity-0'
              }`}
            >
              <img
                src={url}
                alt="Gallery Backdrop"
                className={`w-full h-full object-cover object-center filter brightness-90 contrast-105 transition-transform duration-[7500ms] ease-out ${
                  isActive ? 'scale-110' : 'scale-100'
                }`}
              />
            </div>
          );
        })}

        {/* Deep Coastal Marine Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07131e]/90 via-[#07131e]/70 to-[#07131e]/95" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#07131e]/30 to-[#07131e]/80" />
      </div>

      {/* Floating Frangipani Petals */}
      <div className="absolute top-12 left-5 w-7 h-7 opacity-75 animate-petal-drift-1 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>
      <div className="absolute bottom-16 right-5 w-7 h-7 opacity-70 animate-petal-drift-2 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-2 shadow-sm">
          <span>{tagline}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-center text-white font-normal tracking-wide drop-shadow-md mb-2">
          {title}
        </h2>

        <div className="my-2 w-full max-w-[200px]">
          <BalineseWaveDivider className="w-full h-4 text-[#cfa866]" />
        </div>

        <p className="font-sans text-xs text-center text-[#fbf8f3]/80 leading-relaxed max-w-[300px] mb-8">
          Kilasan detik-detik penuh cinta dan kehangatan dalam bingkai laut dan senja nan syahdu.
        </p>

        {/* ================= 2. VIDEO PREWEDDING PLAYER (BAGIAN ATAS) ================= */}
        <div className="w-full mb-8">
          <div className="flex items-center gap-2 mb-2 px-1 text-[#f4cf68]">
            <Film className="w-4 h-4 text-[#f4cf68]" />
            <span className="font-sans text-xs font-semibold tracking-wider uppercase">
              Video Prewedding
            </span>
          </div>

          <div
            onClick={toggleVideoPlay}
            className="relative w-full aspect-video rounded-[24px] sm:rounded-[28px] overflow-hidden border border-[#cfa866]/40 bg-black shadow-[0_12px_36px_rgba(0,0,0,0.7)] group cursor-pointer"
          >
            <video
              ref={videoRef}
              src="/assets/partha-star/cover-video.mp4"
              poster="/assets/partha-star/cover-poster.jpg"
              playsInline
              loop
              muted={isMuted}
              className="w-full h-full object-cover"
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
            />

            {/* Play/Pause Button Overlay */}
            <div
              className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-300 ${
                isVideoPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-100'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-[#cfa866] text-[#07131e] flex items-center justify-center shadow-[0_4px_16px_rgba(0,0,0,0.5)] transform group-hover:scale-110 transition-transform">
                {isVideoPlaying ? (
                  <Pause className="w-6 h-6 fill-current" />
                ) : (
                  <Play className="w-6 h-6 fill-current ml-1" />
                )}
              </div>
            </div>

            {/* Bottom Video Controls (Mute / Unmute Button) */}
            <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
              <button
                onClick={toggleMute}
                className="p-2 rounded-full bg-black/60 text-[#f4cf68] border border-[#cfa866]/40 hover:bg-black/80 transition-all cursor-pointer"
                title={isMuted ? 'Nyalakan Suara' : 'Bisukan Suara'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* ================= 3. FEATURED SLIDESHOW PHOTO (SESUAI REFERENSI) ================= */}
        <div
          className="relative w-full mb-3.5 group"
          onMouseEnter={() => setIsAutoSlide(false)}
          onMouseLeave={() => setIsAutoSlide(true)}
        >
          {/* Main Large Photo Container with Center Expand Icon */}
          <div
            onClick={() => openLightbox(activePhotoIdx)}
            className="relative w-full aspect-[4/3] sm:h-72 rounded-[28px] sm:rounded-[32px] overflow-hidden border border-[#cfa866]/40 shadow-[0_12px_36px_rgba(0,0,0,0.7)] bg-[#0d233a] cursor-pointer"
          >
            {gallery.map((photo, idx) => {
              const isActive = idx === activePhotoIdx;
              return (
                <div
                  key={idx}
                  className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                    isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt={photo.caption || `Partha & Star Moment ${idx + 1}`}
                    className={`w-full h-full object-cover transition-transform duration-[6000ms] ease-out ${
                      isActive ? 'scale-105' : 'scale-100'
                    }`}
                    loading="lazy"
                  />
                </div>
              );
            })}

            {/* Center Expand / Fullscreen Button (Identical to user reference image) */}
            <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
              <div className="w-12 h-12 rounded-full bg-black/45 backdrop-blur-md border border-[#cfa866]/60 text-[#f4cf68] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Maximize2 className="w-5 h-5" />
              </div>
            </div>

            {/* Subtle Gradient Scrim at bottom with Caption */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end p-4 z-20 pointer-events-none">
              <p className="font-serif text-sm text-white tracking-wide drop-shadow-md">
                {gallery[activePhotoIdx].caption || 'Momen Romantis Partha & Star'}
              </p>
            </div>
          </div>
        </div>

        {/* ================= 4. 4 CARDS DALAM GRID 2x2 (SESUAI REFERENSI GAMBAR) ================= */}
        <div className="grid grid-cols-2 gap-3 sm:gap-3.5 w-full mb-4">
          {gridCards.map((item, idx) => (
            <div
              key={idx}
              onClick={() => openLightbox(idx)}
              className="relative aspect-[4/5] rounded-[22px] sm:rounded-[24px] overflow-hidden border border-[#cfa866]/35 shadow-lg bg-[#0d233a] cursor-pointer group hover:border-[#cfa866] hover:scale-[1.02] transition-all duration-300"
            >
              <img
                src={item.url}
                alt={item.caption || `Galeri Partha & Star ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                loading="lazy"
              />

              {/* Hover Dark Gradient Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-3">
                <span className="text-[11px] font-sans font-medium text-[#f4cf68] truncate">
                  {item.caption || 'Lihat Foto'}
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* ================= LIGHTBOX POPUP MODAL ================= */}
      {lightboxIdx !== null && (
        <div
          onClick={closeLightbox}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          {/* Close button */}
          <button
            onClick={closeLightbox}
            className="absolute top-5 right-5 z-50 p-2.5 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>

          {/* Previous button */}
          <button
            onClick={handleLightboxPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-50 p-2.5 rounded-full bg-black/60 text-[#f4cf68] border border-[#cfa866]/40 hover:bg-black/90 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Next button */}
          <button
            onClick={handleLightboxNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-50 p-2.5 rounded-full bg-black/60 text-[#f4cf68] border border-[#cfa866]/40 hover:bg-black/90 transition-all cursor-pointer"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          {/* Active Image Container */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-lg max-h-[85vh] flex flex-col items-center"
          >
            <img
              src={gallery[lightboxIdx].url}
              alt={gallery[lightboxIdx].caption || 'Partha & Star Moment'}
              className="max-w-full max-h-[75vh] object-contain rounded-2xl border-2 border-[#cfa866]/50 shadow-2xl"
            />
            {gallery[lightboxIdx].caption && (
              <p className="mt-3 text-center text-[#f4cf68] font-serif text-lg tracking-wide">
                {gallery[lightboxIdx].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
