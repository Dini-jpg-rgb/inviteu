"use client";

import React, { useState, useRef } from 'react';
import { Play, Pause, Volume2, VolumeX, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseGalleryProps {
  gallery: ChineseImperialData['gallery'];
  tagline?: string;
  title?: string;
}

export const ChineseGallery: React.FC<ChineseGalleryProps> = ({ gallery, tagline, title }) => {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    videoRef.current.muted = !videoRef.current.muted;
    setIsMuted(videoRef.current.muted);
  };

  return (
    <section
      id="gallery"
      className="relative w-full -mt-6 py-16 px-6 bg-[#4E0A0F] text-[#FAF3E8] rounded-t-[40px] border-t-2 border-[#E5C17B]/75 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="dark-crimson" startOffset={5} intervalMs={4800} />
      <ChineseLatticeBg opacity={0.09} tone="gold" />
      <ChineseDragonWatermark
        opacity={0.16}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[310px] h-[310px] z-0"
      />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <ChineseReveal className="text-center mb-7 flex flex-col items-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-[#E5C17B] font-semibold uppercase mb-1.5">
            MOMEN BAHAGIA • 珍藏瞬间
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide">{title ?? (<>
            Galeri &amp; Sinema
          </>)}</h2>
          <ChineseDragonDivider tone="gold" size="md" className="mt-3" />
        </ChineseReveal>

        {/* Prewedding Video Teaser */}
        <ChineseReveal className="w-full mb-7">
          <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-[#E5C17B]/55 bg-black/60 shadow-2xl">
            <video
              ref={videoRef}
              src="/assets/dea-juna/greeting-video.mp4"
              poster="/assets/dea-juna/gallery-1.png"
              loop
              playsInline
              muted={isMuted}
              className="w-full h-full object-cover"
            />
            <div
              onClick={togglePlay}
              className={`absolute inset-0 flex items-center justify-center cursor-pointer transition-all ${
                isPlaying ? 'bg-transparent hover:bg-black/30' : 'bg-black/45'
              }`}
            >
              <div className="w-15 h-15 rounded-full bg-gradient-to-r from-[#8C1616] to-[#A81E1E] border border-[#E5C17B] text-[#FAF3E8] flex items-center justify-center shadow-xl hover:scale-105 transition-transform">
                {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5 fill-current" />}
              </div>
            </div>
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#5C0D12]/90 border border-[#E5C17B]/55 text-[10px] tracking-wider uppercase text-[#F5DFB0] font-semibold">
              Imperial Teaser
            </div>
            <button
              onClick={toggleMute}
              aria-label="Toggle Mute"
              className="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-black/65 border border-[#E5C17B]/40 flex items-center justify-center text-[#F5DFB0] cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </ChineseReveal>

        {/* Featured Photo + 2x2 Grid */}
        <div className="w-full flex flex-col gap-3.5">
          {gallery[0] && (
            <div
              onClick={() => setActiveIdx(0)}
              className="w-full aspect-[16/10] rounded-3xl overflow-hidden border border-[#E5C17B]/50 shadow-xl cursor-pointer group"
            >
              <img
                src={gallery[0].url}
                alt={gallery[0].caption || 'Gallery 1'}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3.5">
            {gallery.slice(1, 5).map((photo, idx) => (
              <div
                key={photo.url}
                onClick={() => setActiveIdx(idx + 1)}
                className="aspect-square rounded-2xl overflow-hidden border border-[#E5C17B]/45 shadow-lg cursor-pointer group"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || `Gallery ${idx + 2}`}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Fullscreen Lightbox */}
        {activeIdx !== null && (
          <div
            className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between items-center p-4 backdrop-blur-md"
            onClick={() => setActiveIdx(null)}
          >
            <div className="w-full flex items-center justify-between text-[#F5DFB0] px-2 py-2">
              <span className="text-xs font-semibold tracking-wider">
                {activeIdx + 1} / {gallery.length}
              </span>
              <button
                onClick={() => setActiveIdx(null)}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full max-w-[500px] flex-1 flex items-center justify-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((activeIdx - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <img
                src={gallery[activeIdx].url}
                alt={gallery[activeIdx].caption || ''}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[75vh] max-w-full object-contain rounded-xl"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIdx((activeIdx + 1) % gallery.length);
                }}
                className="absolute right-2 w-10 h-10 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#F5DFB0]/80 py-2">{gallery[activeIdx].caption}</p>
          </div>
        )}
      </div>
    </section>
  );
};
