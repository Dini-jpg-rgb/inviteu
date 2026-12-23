"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize2, X } from 'lucide-react';
import { VogueEditorialData } from '../types';
import { VogueFloral } from './VogueFloral';
import {
  VogueEditorialBg,
  VogueCornerBracket,
  VogueEditorialDivider,
} from './VogueOrnaments';

interface VogueGalleryProps {
  gallery: VogueEditorialData['gallery'];
  tagline?: string;
  title?: string;
}

export const VogueGallery: React.FC<VogueGalleryProps> = ({ gallery, tagline, title }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // The 4 top photos remain in their exact 2x2 grid positions
  const gridPhotos = gallery.slice(0, 4);

  // The bottom wide banner photos (starting with the boat photo, plus other prewedding moments)
  const bannerPhotos = [
    gallery[4] || { url: '/assets/dea-juna/gallery-5.png', caption: 'Intimate Boat Ride' },
    { url: '/assets/dea-juna/couple-bg-1.jpg', caption: 'A Decade of Romance' },
    { url: '/assets/dea-juna/couple-bg-2.jpg', caption: 'Endless Devotion' },
    { url: '/assets/dea-juna/couple-bg-3.jpg', caption: 'Forever & Always' },
  ];

  // Infinite seamless slide state (slides right-to-left continuously every 3s)
  const [currentBannerIdx, setCurrentBannerIdx] = useState(0);
  const [isBannerTransitioning, setIsBannerTransitioning] = useState(true);

  // Extended array with cloned first slide for smooth infinite looping
  const extendedBannerPhotos = [...bannerPhotos, bannerPhotos[0]];

  useEffect(() => {
    const bannerTimer = setInterval(() => {
      setCurrentBannerIdx((prev) => prev + 1);
    }, 3000);
    return () => clearInterval(bannerTimer);
  }, []);

  const handleBannerTransitionEnd = () => {
    if (currentBannerIdx >= bannerPhotos.length) {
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

  const toggleVideoPlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleVideoMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  return (
    <section
      id="gallery"
      className="relative w-full -mt-8 pt-16 pb-24 px-5 bg-[#111216] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20 text-center"
    >
      {/* Editorial Grid Watermark & Corner Brackets */}
      <VogueEditorialBg theme="dark" opacity={0.1} />
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-70" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-70" />

      {/* Subtle Botanical White Floral Branches */}
      <VogueFloral
        variant="right"
        size="md"
        opacity={0.35}
        className="absolute -right-6 top-24"
      />
      <VogueFloral
        variant="left"
        size="sm"
        opacity={0.35}
        className="absolute -left-5 bottom-28"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#1a1b22]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "CINEMATIC MOMENTS"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide mb-2">{title ?? (<>
          Galeri &amp; Sinema
        </>)}</h2>

        <VogueEditorialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#f8f6f0]/75 tracking-wider uppercase mb-8">
          Abadi Dalam Potret Kebersamaan
        </p>

        {/* 16:9 Prewedding Video Player */}
        <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-[#cfa866]/40 shadow-2xl mb-6 bg-black group">
          <video
            ref={videoRef}
            playsInline
            loop
            muted={isMuted}
            poster="/assets/dea-juna/cover-poster.jpg"
            className="w-full h-full object-cover"
          >
            <source src="/assets/dea-juna/prewedding-video.mp4" type="video/mp4" />
          </video>

          {/* Controls Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex items-end justify-between p-4 opacity-90 transition-opacity">
            <button
              onClick={toggleVideoPlay}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111216]/80 border border-[#cfa866]/50 text-[#f4cf68] font-sans text-xs font-semibold backdrop-blur-md shadow-md active:scale-95 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Jeda' : 'Putar Video'}</span>
            </button>

            <button
              onClick={toggleVideoMute}
              className="p-2 rounded-full bg-[#111216]/80 border border-[#cfa866]/50 text-[#f4cf68] backdrop-blur-md shadow-md active:scale-95 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* ================= 2x2 EDITORIAL PHOTO GRID (4 PHOTOS KEEP ORIGINAL POSITIONS) ================= */}
        <div className="grid grid-cols-2 gap-3.5 w-full mb-3.5">
          {gridPhotos.map((item, idx) => (
            <div
              key={idx}
              onClick={() => setActivePhoto(item.url)}
              className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-[#cfa866]/30 shadow-md cursor-pointer group bg-[#16171d]"
            >
              <img
                src={item.url}
                alt={item.caption || `Gallery ${idx + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
              <div className="absolute bottom-2 right-2 p-1.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                <Maximize2 className="w-3 h-3 text-[#f4cf68]" />
              </div>
            </div>
          ))}
        </div>

        {/* ================= FULL-WIDTH BOTTOM BANNER (SLIDES EVERY 3S, SHAPED AS IMAGE 1) ================= */}
        <div
          onClick={() => setActivePhoto(bannerPhotos[currentBannerIdx % bannerPhotos.length].url)}
          className="relative w-full aspect-[16/10] rounded-3xl overflow-hidden border border-[#cfa866]/40 shadow-2xl bg-black/50 group cursor-pointer"
        >
          {/* Sliding Track: continuous infinite horizontal slide right to left */}
          <div
            onTransitionEnd={handleBannerTransitionEnd}
            className={`flex w-full h-full ${
              isBannerTransitioning ? 'transition-transform duration-700 ease-in-out' : ''
            }`}
            style={{ transform: `translateX(-${currentBannerIdx * 100}%)` }}
          >
            {extendedBannerPhotos.map((photo, pIdx) => (
              <div
                key={pIdx}
                className="w-full h-full shrink-0 relative"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || 'Prewedding Moment'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-60 group-hover:opacity-30 transition-opacity" />
              </div>
            ))}
          </div>

          {/* Center Maximize Icon (Matches User's Reference Image 1) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-sm text-[#f4cf68] flex items-center justify-center shadow-lg border border-[#cfa866]/60 group-hover:scale-110 transition-transform">
              <Maximize2 className="w-5 h-5 text-[#f4cf68]" />
            </div>
          </div>
        </div>

      </div>

      {/* Lightbox Modal */}
      {activePhoto && (
        <div
          onClick={() => setActivePhoto(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <button
            onClick={() => setActivePhoto(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 transition-all cursor-pointer"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activePhoto}
            alt="Enlarged"
            className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl border border-[#cfa866]/40"
          />
        </div>
      )}
    </section>
  );
};
