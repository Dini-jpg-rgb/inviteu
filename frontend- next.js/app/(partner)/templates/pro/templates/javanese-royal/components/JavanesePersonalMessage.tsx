"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Video, Square, Play, Pause, RotateCcw, Send, Check, Camera } from 'lucide-react';
import { JavaneseKawungBg, JavaneseCornerCarving, JavaneseDivider } from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavanesePersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const JavanesePersonalMessage: React.FC<JavanesePersonalMessageProps> = ({ tagline, title, desc }) => {
  const [activeTab, setActiveTab] = useState<'suara' | 'video'>('suara');

  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [hasVoiceRecorded, setHasVoiceRecorded] = useState(false);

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
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#170E0A] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center"
    >
      <JavaneseKawungBg opacity={0.1} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-8 left-4 opacity-50" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-8 right-4 opacity-50" />

      {/* Subtle Gunungan Side Silhouettes */}
      <img
        src="/assets/javanese-royal/gunungan-gold.png"
        alt=""
        className="absolute -right-8 top-24 w-28 h-40 object-contain opacity-15 pointer-events-none select-none z-0"
      />
      <img
        src="/assets/javanese-royal/gunungan-gold.png"
        alt=""
        className="absolute -left-8 bottom-20 w-28 h-40 object-contain opacity-15 pointer-events-none select-none z-0"
      />

      <JavaneseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4A656]/40 bg-[#21150F]/85 text-[#ECC87E] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "AUDIO & VIDEO WISHES"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide mb-2">{title ?? (<>
          Pesan Personal
        </>)}</h2>

        <JavaneseDivider className="my-2" />

        <p className="font-sans text-xs text-[#C9B59C] leading-relaxed max-w-[300px] mt-1 mb-7">{desc ?? "Rekam kehangatan suara atau video singkat Anda untuk Felicya & Hito (maksimal 10 detik)."}</p>

        {/* High-Contrast Tab Switcher */}
        <div className="flex items-center p-1 rounded-full bg-[#21150F] border border-[#D4A656]/45 mb-6 w-full max-w-[290px] shadow-inner">
          <button
            type="button"
            onClick={() => {
              setActiveTab('suara');
              stopCameraStream();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full font-sans text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'suara'
                ? 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] !text-[#170E0A] shadow-md'
                : 'bg-transparent !text-[#E8DAC5] hover:!text-[#ECC87E]'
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
                ? 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] !text-[#170E0A] shadow-md'
                : 'bg-transparent !text-[#E8DAC5] hover:!text-[#ECC87E]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Pesan Video</span>
          </button>
        </div>

        {/* ================= TAB 1: VOICE RECORDER ================= */}
        {activeTab === 'suara' && (
          <div className="w-full bg-[#21150F]/90 border border-[#D4A656]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative text-center">
            <div className="h-28 flex items-center justify-center gap-1.5 px-3 py-4 rounded-2xl bg-[#120A07] border border-[#D4A656]/25 mb-5 overflow-hidden">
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
                        ? 'bg-gradient-to-t from-[#B8893A] to-[#ECC87E]'
                        : 'bg-[#D4A656]/45'
                    }`}
                  />
                );
              })}
            </div>

            <div className="font-mono text-lg font-bold text-[#ECC87E] tracking-widest mb-2">
              00:{String(voiceSeconds).padStart(2, '0')} / 00:10
            </div>
            <div className="w-full h-1.5 bg-[#D4A656]/20 rounded-full overflow-hidden mb-6">
              <div
                style={{ width: `${(voiceSeconds / 10) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#B8893A] to-[#ECC87E] transition-all duration-300"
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
                      : 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] text-[#170E0A] hover:scale-105'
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
                    className="w-12 h-12 rounded-full bg-[#170E0A] border border-[#D4A656]/45 text-[#ECC87E] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVoicePlaying((prev) => !prev)}
                    title={isVoicePlaying ? 'Jeda' : 'Putar'}
                    className="w-14 h-14 rounded-full bg-gradient-to-r from-[#B8893A] to-[#ECC87E] text-[#170E0A] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    {isVoicePlaying ? <Pause className="w-6 h-6 fill-[#170E0A]" /> : <Play className="w-6 h-6 fill-[#170E0A] ml-0.5" />}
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

            <p className="text-[11px] text-[#C9B59C] font-sans">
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
          <div className="w-full bg-[#21150F]/90 border border-[#D4A656]/40 backdrop-blur-md rounded-[32px] p-6 shadow-2xl relative text-center">
            <div className="relative w-full aspect-video rounded-2xl bg-[#0D0705] border border-[#D4A656]/35 mb-5 overflow-hidden flex items-center justify-center shadow-inner">
              <video
                ref={videoPreviewRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${cameraActive && !cameraError ? 'block' : 'hidden'}`}
              />

              {(!cameraActive || cameraError) && (
                <div className="flex flex-col items-center justify-center p-5 text-center">
                  <div className="w-12 h-12 rounded-full bg-[#D4A656]/15 border border-[#D4A656]/45 flex items-center justify-center mb-2.5">
                    <Camera className="w-6 h-6 text-[#ECC87E]" />
                  </div>
                  <p className="text-xs font-semibold text-[#F5EDE0] font-sans">
                    Kamera Pesan Video
                  </p>
                  <p className="text-[11px] text-[#C9B59C] font-sans mt-1 max-w-[220px]">
                    {cameraError
                      ? 'Izinkan akses kamera pada browser untuk merekam ucapan video.'
                      : 'Menyiapkan pratinjau kamera Anda...'}
                  </p>
                  {cameraError && (
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="mt-3 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#B8893A] to-[#ECC87E] text-[#170E0A] text-[11px] font-sans font-bold uppercase tracking-wider cursor-pointer active:scale-95 transition-all"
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

            <div className="font-mono text-lg font-bold text-[#ECC87E] tracking-widest mb-2">
              00:{String(videoSeconds).padStart(2, '0')} / 00:10
            </div>
            <div className="w-full h-1.5 bg-[#D4A656]/20 rounded-full overflow-hidden mb-6">
              <div
                style={{ width: `${(videoSeconds / 10) * 100}%` }}
                className="h-full bg-gradient-to-r from-[#B8893A] to-[#ECC87E] transition-all duration-300"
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
                      : 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] text-[#170E0A] hover:scale-105'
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
                    className="w-12 h-12 rounded-full bg-[#170E0A] border border-[#D4A656]/45 text-[#ECC87E] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsVideoPlaying((prev) => !prev)}
                    title={isVideoPlaying ? 'Jeda' : 'Putar'}
                    className="w-14 h-14 rounded-full bg-gradient-to-r from-[#B8893A] to-[#ECC87E] text-[#170E0A] flex items-center justify-center shadow-md active:scale-95 cursor-pointer"
                  >
                    {isVideoPlaying ? <Pause className="w-6 h-6 fill-[#170E0A]" /> : <Play className="w-6 h-6 fill-[#170E0A] ml-0.5" />}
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

            <p className="text-[11px] text-[#C9B59C] font-sans">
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
      </JavaneseReveal>
    </section>
  );
};
