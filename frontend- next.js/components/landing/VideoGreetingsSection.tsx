"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Camera, Heart, Play, X } from "lucide-react";

interface GuestStoryItem {
  name: string;
  avatar: string;
  msg: string;
}

const GUEST_STORIES: GuestStoryItem[] = [
  {
    name: "Bu Retno",
    avatar: "BR",
    msg: "Selamat menempuh hidup baru untuk kedua mempelai! Semoga selalu bahagia dan rukun.",
  },
  {
    name: "Mas Dimas",
    avatar: "MD",
    msg: "Happy Wedding! Semoga langgeng terus dan dilancarkan segala rencananya.",
  },
  {
    name: "Rina & Klg",
    avatar: "RK",
    msg: "Selamat berbahagia! Doa terbaik dari kami sekeluarga selalu menyertai kalian.",
  },
  {
    name: "Budi S.",
    avatar: "BS",
    msg: "Selamat menempuh lembaran baru yang penuh kebahagiaan untuk kedua mempelai.",
  },
];

export function VideoGreetingsSection() {
  const [activeStoryIdx, setActiveStoryIdx] = useState<number | null>(null);
  const [storyProgress, setStoryProgress] = useState(0);
  const [heartCount, setHeartCount] = useState(14);
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(10);

  const openStory = (idx: number) => {
    setStoryProgress(0);
    setActiveStoryIdx(idx);
  };

  const startRecording = () => {
    setRecordSeconds(10);
    setIsRecording(true);
  };

  useEffect(() => {
    if (activeStoryIdx === null) return;
    const timer = window.setInterval(() => {
      setStoryProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(timer);
          setActiveStoryIdx(null);
          return 0;
        }
        return prev + 2;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [activeStoryIdx]);

  useEffect(() => {
    if (!isRecording) return;
    const timer = window.setInterval(() => {
      setRecordSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setIsRecording(false);
          return 10;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  const activeStory = activeStoryIdx !== null ? GUEST_STORIES[activeStoryIdx] : null;

  return (
    <section
      id="video-greetings"
      className="bg-[#F7F1E8] text-[#24140B] py-16 lg:py-24 border-b border-[#EADFD0]"
    >
      <div className="max-w-6xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* Left Column: Ringkas, Padat, Tanpa Tombol Switcher Tema */}
          <div className="lg:col-span-6">
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#24140B] tracking-tight leading-tight">
              Ucapan Lebih Hangat dengan Video Greeting
            </h2>

            <p className="mt-4 text-sm sm:text-base text-[#57463A] leading-relaxed max-w-lg">
              Tamu dapat merekam video ucapan singkat hingga 10 detik langsung dari
              ponsel dan menontonnya dalam tampilan ala Stories. Add-on ini otomatis
              menyesuaikan warna tema undangan tanpa perlu aplikasi tambahan.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/register"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-[#3B2111] hover:bg-[#24140B] text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 shadow-sm"
              >
                Coba Video Greeting
              </Link>
              <a
                href="#harga"
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white hover:bg-[#FAF5EE] border border-[#D8C8B4] text-[#24140B] text-sm font-semibold transition-all duration-200"
              >
                Lihat Paket Harga
              </a>
            </div>
          </div>

          {/* Right Column: Mockup Video Greeting Default Simetris & Warna Solid */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-[348px] rounded-2xl p-6 bg-white shadow-xl border border-[#E5D9C7] overflow-hidden">
              {/* Story Viewer Overlay */}
              {activeStory && (
                <div className="absolute inset-0 z-20 bg-[#160F0B] p-5 flex flex-col justify-between text-white">
                  <div>
                    <div className="w-full h-1 rounded-full bg-white/20 overflow-hidden mb-3.5">
                      <div
                        className="h-full bg-[#F5A638] transition-all duration-100"
                        style={{ width: `${storyProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-[#F5A638] flex items-center justify-center text-xs font-bold text-[#1E1007] shrink-0">
                          {activeStory.avatar}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-bold leading-tight">
                            {activeStory.name}
                          </p>
                          <p className="text-[10px] text-[#D8C7B6]">
                            Ucapan Tamu
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveStoryIdx(null)}
                        aria-label="Tutup story ucapan"
                        className="p-1 text-white/80 hover:text-white cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-center px-3 py-6">
                    <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/15 mb-4">
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                    <p className="text-sm italic leading-relaxed text-[#FFF8EE]">
                      &ldquo;{activeStory.msg}&rdquo;
                    </p>
                  </div>

                  <div className="flex justify-center pb-1">
                    <button
                      type="button"
                      onClick={() => setHeartCount((c) => c + 1)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors cursor-pointer"
                    >
                      <Heart className="w-3.5 h-3.5 fill-current text-[#F5A638]" />
                      <span>{heartCount}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Horizontal Stories Grid */}
              <div className="grid grid-cols-4 gap-3 mb-6">
                {GUEST_STORIES.map((story, idx) => (
                  <button
                    key={story.name}
                    type="button"
                    onClick={() => openStory(idx)}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                  >
                    <span className="w-13 h-13 rounded-full p-[3px] bg-[#3B2111] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <span className="w-full h-full rounded-full border-2 border-white bg-[#FAF5EE] flex items-center justify-center text-xs font-bold text-[#3B2111]">
                        {story.avatar}
                      </span>
                    </span>
                    <span className="text-[11px] font-medium text-[#3B281B] truncate w-full text-center">
                      {story.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Camera Viewfinder Box 9:16 */}
              <div className="relative mx-auto w-full max-w-[236px] aspect-[9/13] rounded-2xl bg-[#18120E] text-white p-4 border border-white/10 shadow-md flex flex-col items-center justify-between overflow-hidden">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-3 rounded-xl border border-dashed border-white/20"
                />

                {!isRecording ? (
                  <>
                    <p className="relative z-10 text-[11px] font-medium text-[#E4D5C6] tracking-wide pt-1">
                      Ruang Kamera · Maks. 10 dtk
                    </p>

                    <div className="relative z-10 flex flex-col items-center justify-center text-white/70">
                      <Camera className="w-8 h-8 stroke-[1.5]" />
                      <span className="text-[10px] mt-1.5 uppercase tracking-widest">
                        Format 9:16
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={startRecording}
                      className="relative z-10 w-full py-2.5 px-4 rounded-xl bg-[#F5A638] hover:bg-[#E59626] text-xs font-semibold text-[#1E1007] shadow-sm transition-all duration-200 cursor-pointer"
                    >
                      Start Rekam
                    </button>
                  </>
                ) : (
                  <>
                    <p className="relative z-10 text-[11px] font-medium text-[#E4D5C6] tracking-wide pt-1">
                      Merekam Ucapan...
                    </p>

                    <div className="relative z-10 flex flex-col items-center justify-center">
                      <div className="flex items-center gap-2 text-[#FF5A5F] font-bold text-lg">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A5F] animate-pulse" />
                        <span className="tabular-nums">{recordSeconds}s</span>
                      </div>
                      <span className="text-[11px] text-white/75 mt-1">
                        Kamera Aktif
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsRecording(false)}
                      className="relative z-10 w-full py-2.5 px-4 rounded-xl bg-[#C9302C] hover:bg-[#B02622] text-xs font-semibold text-white shadow-sm transition-colors cursor-pointer"
                    >
                      Stop Rekam
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
