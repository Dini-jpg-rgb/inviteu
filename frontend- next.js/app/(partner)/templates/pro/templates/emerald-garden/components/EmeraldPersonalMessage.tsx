"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Video, Square, Play, Pause, RotateCcw, Send, Check, Camera } from 'lucide-react';
import {
  EmeraldFoliage,
  EmeraldFireflies,
  EmeraldGlasshouseBg,
  EmeraldCornerArch,
  EmeraldDivider,
} from './EmeraldOrnaments';

interface EmeraldPersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const EmeraldPersonalMessage: React.FC<EmeraldPersonalMessageProps> = ({ tagline, title, desc }) => {
  const [activeTab, setActiveTab] = useState<'suara' | 'video'>('suara');

  // Voice recording state
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [hasVoiceRecorded, setHasVoiceRecorded] = useState(false);

  // Video recording state
  const [isVideoRecording, setIsVideoRecording] = useState(false);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [videoSeconds, setVideoSeconds] = useState(0);
  const [hasVideoRecorded, setHasVideoRecorded] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  const [isSent, setIsSent] = useState(false);

  const voiceTimerRef = useRef<number | null>(null);
  const videoTimerRef = useRef<number | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  const defaultWaveBars = [
    12, 38, 54, 42, 16, 40, 56, 41, 14, 44, 51, 39, 18, 42, 52, 37,
    20, 45, 50, 35, 18, 44, 52, 33, 21, 46, 49, 31, 23, 46, 48, 29, 25, 44,
  ];

  useEffect(() => {
    if (isVoiceRecording) {
      setVoiceSeconds(0);
      voiceTimerRef.current = window.setInterval(() => {
        setVoiceSeconds((prev) => {
          if (prev >= 10) {
            setIsVoiceRecording(false);
            setHasVoiceRecorded(true);
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (voiceTimerRef.current) {
      clearInterval(voiceTimerRef.current);
    }
    return () => {
      if (voiceTimerRef.current) clearInterval(voiceTimerRef.current);
    };
  }, [isVoiceRecording]);

  useEffect(() => {
    if (isVideoRecording) {
      setVideoSeconds(0);
      videoTimerRef.current = window.setInterval(() => {
        setVideoSeconds((prev) => {
          if (prev >= 10) {
            setIsVideoRecording(false);
            setHasVideoRecorded(true);
            return 10;
          }
          return prev + 1;
        });
      }, 1000);
    } else if (videoTimerRef.current) {
      clearInterval(videoTimerRef.current);
    }
    return () => {
      if (videoTimerRef.current) clearInterval(videoTimerRef.current);
    };
  }, [isVideoRecording]);

  const stopCameraStream = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => stopCameraStream();
  }, []);

  useEffect(() => {
    if (activeTab === 'video' && cameraActive && videoPreviewRef.current && mediaStreamRef.current) {
      videoPreviewRef.current.srcObject = mediaStreamRef.current;
      videoPreviewRef.current.play().catch(() => {});
    }
  }, [activeTab, cameraActive]);

  const handleToggleVoiceRecord = () => {
    if (isVoiceRecording) {
      setIsVoiceRecording(false);
      setHasVoiceRecorded(true);
    } else {
      setIsSent(false);
      setIsVoicePlaying(false);
      setHasVoiceRecorded(false);
      setIsVoiceRecording(true);
    }
  };

  const handleResetVoice = () => {
    setIsVoiceRecording(false);
    setIsVoicePlaying(false);
    setVoiceSeconds(0);
    setHasVoiceRecorded(false);
    setIsSent(false);
  };

  const handleStartCamera = async () => {
    try {
      setCameraError(false);
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user' },
          audio: true,
        });
        mediaStreamRef.current = stream;
        if (videoPreviewRef.current) {
          videoPreviewRef.current.srcObject = stream;
          videoPreviewRef.current.play().catch(() => {});
        }
        setCameraActive(true);
      } else {
        setCameraError(true);
        setCameraActive(false);
      }
    } catch {
      setCameraError(true);
      setCameraActive(false);
    }
  };

  const handleToggleVideoRecord = () => {
    if (isVideoRecording) {
      setIsVideoRecording(false);
      setHasVideoRecorded(true);
    } else {
      setIsSent(false);
      setIsVideoPlaying(false);
      setHasVideoRecorded(false);
      setIsVideoRecording(true);
      if (!cameraActive) {
        handleStartCamera();
      }
    }
  };

  const handleResetVideo = () => {
    setIsVideoRecording(false);
    setIsVideoPlaying(false);
    setVideoSeconds(0);
    setHasVideoRecorded(false);
    setIsSent(false);
  };

  const handleSendMessage = () => {
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      if (activeTab === 'suara') handleResetVoice();
      else handleResetVideo();
    }, 3000);
  };

  return (
    <section
      id="personal-message"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#0A1F18] text-[#F4F1EA] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4AF6A]/65 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 text-center"
    >
      <EmeraldGlasshouseBg theme="dark" opacity={0.13} />
      <EmeraldCornerArch position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <EmeraldCornerArch position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <EmeraldFoliage variant="right" size="md" opacity={0.62} className="absolute -right-6 top-16" />
      <EmeraldFoliage variant="left" size="sm" opacity={0.62} className="absolute -left-5 bottom-16" />
      <EmeraldFireflies />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4AF6A]/40 bg-[#0F2920]/85 text-[#E8C988] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "AUDIO & VIDEO WISHES"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F1EA] font-normal tracking-wide mb-2">{title ?? (<>
          Pesan Personal
        </>)}</h2>

        <EmeraldDivider className="mb-3" />

        <p className="font-sans text-xs text-[#A7C4B5] leading-relaxed max-w-[300px] mb-7">{desc ?? "Rekam kehangatan suara atau video singkat Anda untuk Felicya & Hito (maksimal 10 detik)."}</p>

        {/* High-Contrast Tab Switcher */}
        <div className="flex items-center p-1 rounded-full bg-[#0F2920] border border-[#D4AF6A]/45 mb-6 w-full max-w-[290px] shadow-inner">
          <button
            type="button"
            onClick={() => {
              setActiveTab('suara');
              stopCameraStream();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full font-sans text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'suara'
                ? 'bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] !text-[#0A1F18] shadow-md'
                : 'bg-transparent !text-[#D8E7DE] hover:!text-[#E8C988]'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Pesan Suara</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('video');
              handleStartCamera();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full font-sans text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] !text-[#0A1F18] shadow-md'
                : 'bg-transparent !text-[#D8E7DE] hover:!text-[#E8C988]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Pesan Video</span>
          </button>
        </div>

        {/* ================= TAB 1: VOICE RECORDER ================= */}
        {activeTab === 'suara' && (
          <div className="w-full bg-[#0F2920]/88 border border-[#D4AF6A]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative text-center">
            <div className="h-28 flex items-center justify-center gap-1.5 px-3 py-4 rounded-2xl bg-[#081712] border border-[#D4AF6A]/25 mb-5 overflow-hidden">
              {defaultWaveBars.map((barHeight, idx) => {
                const isAnimated = isVoiceRecording || isVoicePlaying;
                const dynamicHeight = isAnimated
                  ? Math.max(14, Math.sin(idx * 0.4 + Date.now() / 150) * 44 + 22)
                  : barHeight;
                return (
                  <div
                    key={idx}
                    style={{ height: `${dynamicHeight}%` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      isAnimated
                        ? 'bg-gradient-to-t from-[#C69F58] to-[#E8C988]'
                        : 'bg-[#D4AF6A]/45'
                    }`}
                  />
                );
              })}
            </div>

            <div className="font-mono text-lg font-bold text-[#E8C988] tracking-widest mb-2">
              00:{String(voiceSeconds).padStart(2, '0')} / 00:10
            </div>
            <div className="w-full h-1.5 bg-[#D4AF6A]/20 rounded-full overflow-hidden mb-6">
              <div
                style={{ width: `${(voiceSeconds / 10) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#C69F58] to-[#E8C988] transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-center gap-4 mb-4">
              {!hasVoiceRecorded ? (
                <button
                  type="button"
                  onClick={handleToggleVoiceRecord}
                  aria-label={isVoiceRecording ? 'Hentikan Rekaman Suara' : 'Rekam Pesan Suara'}
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer ${
                    isVoiceRecording
                      ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/35'
                      : 'bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] text-[#0A1F18] hover:scale-105'
                  }`}
                >
                  {isVoiceRecording ? <Square className="w-6 h-6 fill-white" /> : <Mic className="w-7 h-7" />}
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetVoice}
                    title="Rekam Ulang"
                    className="w-12 h-12 rounded-full bg-[#0A1F18] border border-[#D4AF6A]/45 text-[#E8C988] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVoicePlaying((prev) => !prev)}
                    title={isVoicePlaying ? 'Jeda' : 'Putar'}
                    className="w-14 h-14 rounded-full bg-gradient-to-r from-[#C69F58] to-[#E8C988] text-[#0A1F18] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    {isVoicePlaying ? <Pause className="w-6 h-6 fill-[#0A1F18]" /> : <Play className="w-6 h-6 fill-[#0A1F18] ml-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleSendMessage}
                    className="px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold flex items-center gap-2 shadow-md active:scale-95 cursor-pointer"
                  >
                    {isSent ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    <span>{isSent ? 'Terkirim!' : 'Kirim'}</span>
                  </button>
                </div>
              )}
            </div>

            <p className="text-[11px] text-[#A7C4B5] font-sans">
              {isVoiceRecording
                ? 'Sedang merekam suara... (Maksimal 10 detik)'
                : hasVoiceRecorded
                ? 'Rekaman suara siap diputar atau dikirim'
                : 'Ketuk tombol mikrofon untuk mulai merekam ucapan'}
            </p>
          </div>
        )}

        {/* ================= TAB 2: VIDEO RECORDER ================= */}
        {activeTab === 'video' && (
          <div className="w-full bg-[#0F2920]/88 border border-[#D4AF6A]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative text-center">
            <div className="relative w-full aspect-video rounded-2xl bg-[#06120E] border border-[#D4AF6A]/35 mb-5 overflow-hidden flex items-center justify-center shadow-inner">
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${cameraActive && !cameraError ? 'block' : 'hidden'}`}
              />

              {(!cameraActive || cameraError) && (
                <div className="flex flex-col items-center justify-center p-5 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#D4AF6A]/15 border border-[#D4AF6A]/45 flex items-center justify-center mb-2.5">
                    <Camera className="w-6 h-6 text-[#E8C988]" />
                  </div>
                  <p className="text-xs font-semibold text-[#F4F1EA] font-sans">
                    Kamera Pesan Video
                  </p>
                  <p className="text-[11px] text-[#A7C4B5] font-sans mt-1 max-w-[220px]">
                    {cameraError
                      ? 'Izinkan akses kamera pada browser untuk merekam ucapan video.'
                      : 'Menyiapkan pratinjau kamera Anda...'}
                  </p>
                  {cameraError && (
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="mt-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#C69F58] to-[#E8C988] text-[#0A1F18] text-[11px] font-sans font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
                    >
                      Aktifkan Kamera
                    </button>
                  )}
                </div>
              )}

              {isVideoRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-rose-600/95 text-white text-[10px] font-sans font-bold tracking-wider animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-white" />
                  <span>REC 00:{String(videoSeconds).padStart(2, '0')}</span>
                </div>
              )}
            </div>

            <div className="font-mono text-lg font-bold text-[#E8C988] tracking-widest mb-2">
              00:{String(videoSeconds).padStart(2, '0')} / 00:10
            </div>
            <div className="w-full h-1.5 bg-[#D4AF6A]/20 rounded-full overflow-hidden mb-6">
              <div
                style={{ width: `${(videoSeconds / 10) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#C69F58] to-[#E8C988] transition-all duration-300"
              />
            </div>

            <div className="flex items-center justify-center gap-4 mb-4">
              {!hasVideoRecorded ? (
                <button
                  type="button"
                  onClick={handleToggleVideoRecord}
                  aria-label={isVideoRecording ? 'Hentikan Rekaman Video' : 'Rekam Pesan Video'}
                  className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg transition-all active:scale-95 cursor-pointer ${
                    isVideoRecording
                      ? 'bg-rose-600 text-white animate-pulse ring-4 ring-rose-500/35'
                      : 'bg-gradient-to-r from-[#C69F58] via-[#E8C988] to-[#C69F58] text-[#0A1F18] hover:scale-105'
                  }`}
                >
                  {isVideoRecording ? <Square className="w-6 h-6 fill-white" /> : <Video className="w-7 h-7" />}
                </button>
              ) : (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleResetVideo}
                    title="Rekam Ulang"
                    className="w-12 h-12 rounded-full bg-[#0A1F18] border border-[#D4AF6A]/45 text-[#E8C988] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVideoPlaying((prev) => !prev)}
                    title={isVideoPlaying ? 'Jeda' : 'Putar'}
                    className="w-14 h-14 rounded-full bg-gradient-to-r from-[#C69F58] to-[#E8C988] text-[#0A1F18] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    {isVideoPlaying ? <Pause className="w-6 h-6 fill-[#0A1F18]" /> : <Play className="w-6 h-6 fill-[#0A1F18] ml-0.5" />}
                  </button>

                  <button
                    type="button"
                    onClick={handleSendMessage}
                    className="px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold flex items-center gap-2 shadow-md active:scale-95 cursor-pointer"
                  >
                    {isSent ? <Check className="w-4 h-4" /> : <Send className="w-4 h-4" />}
                    <span>{isSent ? 'Terkirim!' : 'Kirim Video'}</span>
                  </button>
                </div>
              )}
            </div>

            <p className="text-[11px] text-[#A7C4B5] font-sans">
              {isVideoRecording
                ? 'Sedang merekam video ucapan... (Maksimal 10 detik)'
                : hasVideoRecorded
                ? 'Video ucapan siap diputar atau dikirim kepada mempelai'
                : 'Ketuk tombol kamera untuk mulai merekam pesan video'}
            </p>
          </div>
        )}

        {isSent && (
          <div className="mt-4 w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-950/90 border border-emerald-400/50 text-emerald-300 text-xs font-sans">
            <Check className="w-4 h-4 shrink-0" />
            <span>Pesan personal berhasil dikirimkan kepada Felicya &amp; Hito!</span>
          </div>
        )}
      </div>
    </section>
  );
};
