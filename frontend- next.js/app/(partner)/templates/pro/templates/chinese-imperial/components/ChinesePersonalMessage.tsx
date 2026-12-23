"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Video, Square, Play, RotateCcw, Send, Check } from 'lucide-react';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChinesePersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const ChinesePersonalMessage: React.FC<ChinesePersonalMessageProps> = ({ tagline, title, desc }) => {
  const [activeTab, setActiveTab] = useState<'suara' | 'video'>('suara');
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [isSent, setIsSent] = useState(false);
  const timerRef = useRef<number | null>(null);

  const waveBars = [12, 32, 46, 34, 16, 40, 50, 30, 18, 42, 48, 28, 20, 44, 46, 26, 20, 38, 44, 24, 18, 34, 38, 20];

  useEffect(() => {
    if (isRecording) {
      setSeconds(0);
      timerRef.current = window.setInterval(() => {
        setSeconds((prev) => {
          if (prev >= 10) {
            setIsRecording(false);
            setHasRecorded(true);
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRecording]);

  const toggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasRecorded(true);
    } else {
      setIsSent(false);
      setHasRecorded(false);
      setIsRecording(true);
    }
  };

  return (
    <section
      id="personal-message"
      className="relative w-full -mt-6 py-16 px-6 bg-[#FAF3E8] text-[#1E0809] rounded-t-[40px] border-t-2 border-[#D4A459]/75 z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="light-silk" startOffset={2} intervalMs={5200} />
      <ChineseLatticeBg opacity={0.06} tone="cinnabar" />
      <ChineseDragonWatermark
        opacity={0.1}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[270px] h-[270px] z-0"
      />

      <ChineseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center text-center">
        <p className="font-sans text-[10px] tracking-[0.28em] text-[#8C1616] font-semibold uppercase mb-1">
          UNGKAPAN HANGAT • 祝福留声
        </p>
        <h2 className="font-serif text-3xl text-[#1E0809] font-normal tracking-wide">{title ?? (<>
          Pesan Pribadi
        </>)}</h2>
        <ChineseDragonDivider tone="ivory" size="sm" className="my-3" />
        <p className="font-sans text-xs text-[#594442] max-w-[300px] leading-relaxed mb-5">{desc ?? "Rekam pesan suara atau video singkat penuh restu untuk Felicya & Hito (maksimal 10 detik)."}</p>

        {/* Tab Selector */}
        <div className="inline-flex p-1 bg-white/90 border border-[#D4A459]/60 rounded-full mb-5 shadow-xs">
          {[
            { id: 'suara' as const, label: 'Pesan Suara', Icon: Mic },
            { id: 'video' as const, label: 'Pesan Video', Icon: Video },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1.5 px-5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                activeTab === id
                  ? 'bg-[#8C1616] text-white shadow-sm'
                  : 'text-[#594442] hover:text-[#8C1616]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="w-full rounded-3xl bg-white/95 border border-[#D4A459]/65 p-6 shadow-lg flex flex-col items-center mb-5">
          <div className="h-14 flex items-center justify-center gap-1.5 mb-3">
            {waveBars.map((h, i) => (
              <div
                key={i}
                style={{ height: `${isRecording || hasRecorded ? h : 10}px` }}
                className={`w-1 rounded-full transition-all duration-200 ${
                  i < seconds * 2.4 ? 'bg-[#8C1616]' : 'bg-[#D4A459]/45'
                }`}
              />
            ))}
          </div>

          <div className="font-sans font-bold text-2xl text-[#1E0809] mb-4 tracking-wider">
            00:{String(seconds).padStart(2, '0')} / 00:10
          </div>

          <button
            onClick={toggleRecord}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer mb-3 ${
              isRecording
                ? 'bg-rose-600 text-white ring-6 ring-rose-300/60 animate-pulse'
                : 'bg-[#8C1616] text-[#F5DFB0] ring-4 ring-[#E5C17B]/50 hover:bg-[#730F12]'
            }`}
          >
            {isRecording ? (
              <Square className="w-6 h-6 fill-white" />
            ) : activeTab === 'suara' ? (
              <Mic className="w-7 h-7" />
            ) : (
              <Video className="w-7 h-7" />
            )}
          </button>

          <p className="text-xs text-[#594442] mb-4">
            {isRecording
              ? 'Sedang merekam doa hangat Anda...'
              : hasRecorded
                ? 'Rekaman siap diputar atau dikirim!'
                : 'Ketuk tombol di atas untuk mulai merekam'}
          </p>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={() => {
                setIsRecording(false);
                setHasRecorded(false);
                setSeconds(0);
              }}
              disabled={!hasRecorded && !isRecording}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#8C1616]/45 text-xs font-semibold text-[#8C1616] disabled:opacity-45 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Rekam Ulang</span>
            </button>
            <button
              disabled={!hasRecorded}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-full border border-[#9E732F]/55 text-xs font-semibold text-[#9E732F] disabled:opacity-45 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Putar</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => setIsSent(true)}
          disabled={!hasRecorded || isSent}
          className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full text-xs font-semibold tracking-wider uppercase shadow-md transition-all ${
            isSent
              ? 'bg-[#630E14] text-[#F5DFB0] border border-[#E5C17B]'
              : hasRecorded
                ? 'bg-gradient-to-r from-[#8C1616] to-[#A81E1E] text-white cursor-pointer'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
          }`}
        >
          {isSent ? (
            <>
              <Check className="w-4 h-4" />
              <span>Pesan Terkirim!</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Kirim Bersama RSVP</span>
            </>
          )}
        </button>
      </ChineseReveal>
    </section>
  );
};
