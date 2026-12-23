"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Mic, Video, Square, Play, Pause, RotateCcw, Send, Check, Camera } from 'lucide-react';
import {
  SakuraSeigaihaBg,
  SakuraCornerKintsugi,
  SakuraDivider,
  SakuraBranch,
  SakuraSlidingBackdrop,
} from './SakuraOrnaments';
import { SakuraReveal } from './SakuraReveal';

const MAX_DURATION = 10;

interface SakuraPersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const SakuraPersonalMessage: React.FC<SakuraPersonalMessageProps> = ({ tagline, title, desc }) => {
  const [activeTab, setActiveTab] = useState<'voice' | 'video'>('voice');
  const [isRecording, setIsRecording] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [recordedDuration, setRecordedDuration] = useState(0);
  const [senderName, setSenderName] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const timerRef = useRef<number | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const waveformHeights = [
    24, 42, 68, 36, 82, 55, 92, 46, 72, 34, 88, 62, 40, 78, 96, 52, 66,
    38, 84, 58, 44, 90, 64, 34, 74, 48, 86, 60, 42, 70, 50, 78, 36, 28,
  ];

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    if (videoPreviewRef.current) {
      videoPreviewRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const requestCameraPreview = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        mediaStreamRef.current = stream;
        setCameraActive(true);
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
          videoPreviewRef.current.play().catch(() => {});
        }
      } else {
        setCameraError('Kamera tidak tersedia di perangkat ini.');
      }
    } catch {
      setCameraError('Izin kamera belum diberikan — Anda tetap dapat mencoba simulasi rekam.');
    }
  };

  useEffect(() => {
    if (activeTab === 'video') {
      requestCameraPreview();
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [activeTab]);

  useEffect(() => {
    if (isRecording) {
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          if (prev + 1 >= MAX_DURATION) {
            setIsRecording(false);
            setHasRecording(true);
            setRecordedDuration(MAX_DURATION);
            return MAX_DURATION;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (isPlaying) {
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => {
          const target = recordedDuration || MAX_DURATION;
          if (prev + 1 >= target) {
            setIsPlaying(false);
            return 0;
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
  }, [isRecording, isPlaying, recordedDuration]);

  const handleTabSwitch = (tab: 'voice' | 'video') => {
    setActiveTab(tab);
    setIsRecording(false);
    setHasRecording(false);
    setIsPlaying(false);
    setElapsed(0);
    setRecordedDuration(0);
    setSentSuccess(false);
  };

  const handleToggleRecord = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasRecording(true);
      setRecordedDuration(Math.max(1, elapsed));
    } else {
      setHasRecording(false);
      setIsPlaying(false);
      setSentSuccess(false);
      setElapsed(0);
      setIsRecording(true);
    }
  };

  const handleReset = () => {
    setIsRecording(false);
    setHasRecording(false);
    setIsPlaying(false);
    setElapsed(0);
    setRecordedDuration(0);
    setSentSuccess(false);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasRecording) return;
    setSentSuccess(true);
    setTimeout(() => {
      handleReset();
      setSenderName('');
    }, 3000);
  };

  const formatTime = (sec: number) => `00:${String(sec).padStart(2, '0')}`;
  const progressPct = isRecording
    ? (elapsed / MAX_DURATION) * 100
    : hasRecording && recordedDuration > 0
      ? isPlaying
        ? (elapsed / recordedDuration) * 100
        : 100
      : 0;

  return (
    <section
      id="personal-message"
      className="relative w-full -mt-6 pt-16 pb-20 px-5 bg-[#F8ECEB] text-[#2B1B20] overflow-hidden rounded-t-[44px] border-t-2 border-[#B8333B]/60 shadow-[0_-16px_40px_rgba(30,21,24,0.28)] z-20"
    >
      <SakuraSlidingBackdrop tone="light-blush" startOffset={4} intervalMs={4600} />
      <SakuraSeigaihaBg opacity={0.12} tone="blush" />
      <SakuraCornerKintsugi position="top-left" tone="vermilion" className="absolute top-6 left-4 opacity-65" />
      <SakuraCornerKintsugi position="top-right" tone="vermilion" className="absolute top-6 right-4 opacity-65" />
      <SakuraCornerKintsugi position="bottom-left" tone="vermilion" className="absolute bottom-8 left-4 opacity-50" />
      <SakuraCornerKintsugi position="bottom-right" tone="vermilion" className="absolute bottom-8 right-4 opacity-50" />
      <SakuraBranch variant="left" className="absolute -left-2 top-24 opacity-50" />
      <SakuraBranch variant="right" className="absolute -right-2 bottom-20 opacity-50" />

      <SakuraReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B8333B]/35 bg-white/90 text-[#96232B] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "PERSONAL TRIBUTE"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2B1B20] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Kirim Pesan Suara &amp; Video
        </>)}</h2>

        <SakuraDivider tone="vermilion" className="my-2" />

        <p className="font-sans text-xs text-[#7A545C] text-center max-w-[300px] mt-1 mb-7">{desc ?? "Abadikan ucapan hangat Anda lewat rekaman suara atau video singkat (maks. 10 detik) untuk kedua mempelai."}</p>

        {/* Segmented Switcher */}
        <div className="w-full grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white/95 border border-[#D4A96A]/45 shadow-sm mb-5">
          <button
            type="button"
            onClick={() => handleTabSwitch('voice')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-sans font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'voice'
                ? 'bg-gradient-to-r from-[#96232B] via-[#C8434B] to-[#96232B] !text-[#FDF8F5] shadow-md'
                : 'bg-transparent !text-[#7A545C] hover:!text-[#2B1B20]'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Pesan Suara</span>
          </button>

          <button
            type="button"
            onClick={() => handleTabSwitch('video')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-sans font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-[#96232B] via-[#C8434B] to-[#96232B] !text-[#FDF8F5] shadow-md'
                : 'bg-transparent !text-[#7A545C] hover:!text-[#2B1B20]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Pesan Video</span>
          </button>
        </div>

        {/* Recorder Card */}
        <form
          onSubmit={handleSendMessage}
          className="w-full bg-white/95 border border-[#D4A96A]/45 rounded-[32px] p-6 shadow-xl space-y-5"
        >
          {activeTab === 'voice' ? (
            /* VOICE RECORDER STAGE */
            <div className="rounded-2xl bg-[#FDF8F5] border border-[#B8333B]/25 p-5 flex flex-col items-center">
              <div className="flex items-center justify-between w-full mb-3">
                <span className="font-sans text-[10px] font-bold tracking-[0.2em] uppercase text-[#96232B]">
                  {isRecording
                    ? 'Merekam Suara...'
                    : hasRecording
                      ? 'Rekaman Siap Dikirim'
                      : 'Studio Pesan Suara'}
                </span>
                <span className="font-mono text-xs font-bold text-[#2B1B20]">
                  {formatTime(elapsed)} / {formatTime(MAX_DURATION)}
                </span>
              </div>

              {/* 34-Bar Acoustic Waveform */}
              <div className="w-full h-16 flex items-center justify-center gap-[3px] my-2">
                {waveformHeights.map((h, i) => {
                  const barPct = ((i + 1) / waveformHeights.length) * 100;
                  const isActiveBar = barPct <= progressPct;
                  return (
                    <div
                      key={i}
                      style={{
                        height: `${isRecording ? Math.max(18, ((h + elapsed * 17 + i * 11) % 88) + 12) : h * 0.65}%`,
                      }}
                      className={`w-[4px] rounded-full transition-all duration-200 ${
                        isActiveBar
                          ? 'bg-gradient-to-t from-[#96232B] to-[#E892A5]'
                          : 'bg-[#B8333B]/25'
                      }`}
                    />
                  );
                })}
              </div>

              {/* Progress Track */}
              <div className="w-full h-1.5 rounded-full bg-[#B8333B]/15 overflow-hidden mt-2">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-gradient-to-r from-[#96232B] to-[#E892A5] transition-all duration-300"
                />
              </div>
            </div>
          ) : (
            /* VIDEO RECORDER STAGE */
            <div className="rounded-2xl bg-[#1E1518] border border-[#EAD0A2]/45 overflow-hidden relative aspect-[4/3] flex flex-col items-center justify-center text-center">
              <video
                ref={videoPreviewRef}
                autoPlay
                muted
                playsInline
                className={`w-full h-full object-cover ${cameraActive ? 'opacity-100' : 'opacity-25'}`}
              />

              {!cameraActive && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-[#1E1518]/80">
                  <div className="w-12 h-12 rounded-full bg-[#2B1B20] border border-[#EAD0A2]/45 flex items-center justify-center text-[#F4B8C4] mb-2.5">
                    <Camera className="w-5 h-5" />
                  </div>
                  <p className="font-serif text-sm text-[#FDF8F5] font-medium mb-1">
                    Kamera Pesan Video
                  </p>
                  <p className="font-sans text-[10px] text-[#E6D1D5]/85 max-w-[230px] mb-3">
                    {cameraError || 'Aktifkan kamera untuk pratinjau langsung sebelum merekam ucapan video Anda.'}
                  </p>
                  <button
                    type="button"
                    onClick={requestCameraPreview}
                    className="px-4 py-1.5 rounded-full bg-[#EAD0A2] text-[#1E1518] font-sans text-[10px] font-bold tracking-wider uppercase cursor-pointer hover:brightness-105"
                  >
                    Aktifkan Kamera
                  </button>
                </div>
              )}

              {/* Top Overlay Status */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-sans font-bold tracking-wider uppercase backdrop-blur-md ${
                    isRecording
                      ? 'bg-[#B8333B]/90 text-[#FDF8F5]'
                      : 'bg-[#1E1518]/75 text-[#F4B8C4] border border-[#EAD0A2]/35'
                  }`}
                >
                  {isRecording && <span className="w-2 h-2 rounded-full bg-white animate-pulse" />}
                  {isRecording ? 'REC' : hasRecording ? 'VIDEO SIAP' : 'PREVIEW'}
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#1E1518]/75 border border-[#EAD0A2]/35 font-mono text-[10px] font-bold text-[#FDF8F5] backdrop-blur-md">
                  {formatTime(elapsed)} / {formatTime(MAX_DURATION)}
                </span>
              </div>

              {/* Bottom Progress Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-white/15">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-gradient-to-r from-[#C8434B] to-[#F4B8C4] transition-all duration-300"
                />
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex items-center justify-center gap-4">
            {hasRecording && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Ulangi Rekaman"
                className="w-11 h-11 rounded-full bg-[#FDF8F5] border border-[#B8333B]/35 text-[#96232B] flex items-center justify-center hover:bg-[#F8ECEB] transition-all cursor-pointer active:scale-95"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleToggleRecord}
              aria-label={isRecording ? 'Hentikan Rekaman' : 'Mulai Rekam'}
              className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all cursor-pointer active:scale-95 ${
                isRecording
                  ? 'bg-[#96232B] text-[#FDF8F5] ring-4 ring-[#F4B8C4]/50 animate-pulse'
                  : 'bg-gradient-to-br from-[#96232B] via-[#C8434B] to-[#B8333B] text-[#FDF8F5] border-2 border-[#FDF8F5]'
              }`}
            >
              {isRecording ? (
                <Square className="w-6 h-6 fill-current" />
              ) : activeTab === 'voice' ? (
                <Mic className="w-6 h-6" />
              ) : (
                <Video className="w-6 h-6" />
              )}
            </button>

            {hasRecording && (
              <button
                type="button"
                onClick={() => {
                  if (!isPlaying) setElapsed(0);
                  setIsPlaying(!isPlaying);
                }}
                aria-label={isPlaying ? 'Jeda Putar' : 'Putar Rekaman'}
                className="w-11 h-11 rounded-full bg-[#FDF8F5] border border-[#D4A96A]/55 text-[#8F6831] flex items-center justify-center hover:brightness-95 transition-all cursor-pointer active:scale-95"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>
            )}
          </div>

          {/* Sender Name + Submit */}
          <div className="space-y-3 pt-2 border-t border-[#B8333B]/15">
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              placeholder="Nama Pengirim (opsional)"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FDF8F5] border border-[#B8333B]/25 text-sm text-[#2B1B20] placeholder:text-[#7A545C]/50 focus:outline-none focus:border-[#B8333B]"
            />

            <button
              type="submit"
              disabled={!hasRecording || sentSuccess}
              className={`w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl font-sans text-xs font-bold tracking-widest uppercase transition-all ${
                sentSuccess
                  ? 'bg-[#8F6831] text-[#FDF8F5]'
                  : hasRecording
                    ? 'bg-gradient-to-r from-[#96232B] via-[#C8434B] to-[#96232B] text-[#FDF8F5] shadow-lg hover:brightness-105 active:scale-95 cursor-pointer'
                    : 'bg-[#E9D8DA] text-[#8E6D74] cursor-not-allowed'
              }`}
            >
              {sentSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Pesan Terkirim ke Mempelai!</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    Kirim {activeTab === 'voice' ? 'Pesan Suara' : 'Pesan Video'}
                  </span>
                </>
              )}
            </button>
          </div>
        </form>
      </SakuraReveal>
    </section>
  );
};
