"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Video, Square, Play, Pause, RotateCcw, Send, Check } from 'lucide-react';
import { BalineseWaveDivider, BalinesePatternBg, BalineseCornerCarving } from './ParthaStarIcons';

interface ParthaStarPersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const ParthaStarPersonalMessage: React.FC<ParthaStarPersonalMessageProps> = ({
  tagline = 'Pesan Suara & Video',
  title = 'Pesan Personal',
  desc = 'Kirimkan doa dan kehangatan suara atau video langsung untuk Partha & Star di hari bahagia mereka.',
}) => {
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

  // General state
  const [isSent, setIsSent] = useState(false);

  const voiceTimerRef = useRef<number | null>(null);
  const videoTimerRef = useRef<number | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);

  // 34 audio waveform bar heights
  const defaultWaveBars = [
    8, 38, 52, 42, 10, 40, 52, 41, 12, 41, 51, 39, 14, 42, 51, 37, 
    16, 43, 50, 35, 18, 44, 50, 33, 21, 45, 49, 31, 23, 46, 48, 29, 25, 47
  ];

  // Voice recording timer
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

  // Video recording timer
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
    return () => {
      stopCameraStream();
    };
  }, []);

  // Voice controls
  const handleToggleVoiceRecord = () => {
    if (isVoiceRecording) {
      setIsVoiceRecording(false);
      setHasVoiceRecorded(true);
    } else {
      setIsSent(false);
      setIsVoicePlaying(false);
      setIsVoiceRecording(true);
      setHasVoiceRecorded(false);
    }
  };

  const handleToggleVoicePlay = () => {
    setIsVoicePlaying(!isVoicePlaying);
  };

  const handleResetVoice = () => {
    setIsVoiceRecording(false);
    setIsVoicePlaying(false);
    setVoiceSeconds(0);
    setHasVoiceRecorded(false);
    setIsSent(false);
  };

  // Video controls
  const handleStartCamera = async () => {
    try {
      setCameraError(false);
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      mediaStreamRef.current = stream;
      if (videoPreviewRef.current) {
        videoPreviewRef.current.srcObject = stream;
        videoPreviewRef.current.play();
      }
      setCameraActive(true);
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
      setIsVideoRecording(true);
      setHasVideoRecorded(false);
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
      className="relative w-full -mt-8 pt-14 pb-20 px-4 sm:px-5 bg-[#07131e] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      
      <BalinesePatternBg opacity={0.09} />
      <BalineseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <BalineseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />

      {/* Subtle Right Side Balinese Floral Accent */}
      <div className="absolute -right-6 bottom-6 w-28 h-48 pointer-events-none z-0 opacity-45 animate-branch-right">
        <img src="/assets/partha-star/balinese-side-branch.png" alt="" className="w-full h-full object-contain -scale-x-100" />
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

        <p className="font-sans text-xs text-center text-[#fbf8f3]/80 leading-relaxed max-w-[310px] mb-8">
          {desc}
        </p>

        {/* Tab Switcher: Suara vs Video */}
        <div className="flex items-center p-1 rounded-full bg-[#07131e]/80 border border-[#cfa866]/30 mb-6 w-full max-w-[280px]">
          <button
            onClick={() => {
              setActiveTab('suara');
              stopCameraStream();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'suara'
                ? 'bg-gradient-to-r from-[#cfa866] to-[#f4cf68] text-[#07131e] shadow-md'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Pesan Suara</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('video');
              handleStartCamera();
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-full font-sans text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'bg-gradient-to-r from-[#cfa866] to-[#f4cf68] text-[#07131e] shadow-md'
                : 'text-white/70 hover:text-white'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Pesan Video</span>
          </button>
        </div>

        {/* ================= TAB 1: VOICE RECORDER ================= */}
        {activeTab === 'suara' && (
          <div className="w-full bg-[#0d233a]/75 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative text-center">
            
            {/* Waveform Visualization Box */}
            <div className="h-28 flex items-center justify-center gap-1.5 px-3 py-4 rounded-2xl bg-[#07131e]/90 border border-[#cfa866]/25 mb-6 overflow-hidden">
              {defaultWaveBars.map((barHeight, idx) => {
                const isAnimated = isVoiceRecording || isVoicePlaying;
                const dynamicHeight = isAnimated
                  ? Math.max(10, Math.sin(idx * 0.4 + Date.now() / 150) * 45 + 15)
                  : barHeight;

                return (
                  <div
                    key={idx}
                    style={{ height: `${dynamicHeight}%` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      isAnimated
                        ? 'bg-gradient-to-t from-[#cfa866] to-[#f4cf68]'
                        : 'bg-[#cfa866]/40'
                    }`}
                  />
                );
              })}
            </div>

            {/* Timer Display */}
            <div className="font-mono text-2xl text-[#f4cf68] font-bold tracking-wider mb-6">
              00:{String(voiceSeconds).padStart(2, '0')} / 00:10
            </div>

            {/* Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              {!hasVoiceRecorded ? (
                <button
                  onClick={handleToggleVoiceRecord}
                  className={`flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-all duration-300 cursor-pointer ${
                    isVoiceRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-gradient-to-br from-[#cfa866] to-[#f4cf68] text-[#07131e] hover:scale-105'
                  }`}
                >
                  {isVoiceRecording ? <Square className="w-6 h-6 fill-white" /> : <Mic className="w-7 h-7" />}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleResetVoice}
                    className="p-3 rounded-full bg-white/10 text-white/80 hover:bg-white/20 transition-all cursor-pointer"
                    title="Rekam Ulang"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleToggleVoicePlay}
                    className="flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-[#cfa866] to-[#f4cf68] text-[#07131e] shadow-xl hover:scale-105 transition-all cursor-pointer"
                  >
                    {isVoicePlaying ? <Pause className="w-6 h-6 fill-[#07131e]" /> : <Play className="w-6 h-6 fill-[#07131e] ml-0.5" />}
                  </button>

                  <button
                    onClick={handleSendMessage}
                    className="flex items-center gap-1.5 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold shadow-lg transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim</span>
                  </button>
                </>
              )}
            </div>

            <p className="text-[11px] text-[#fbf8f3]/60 font-sans">
              {isVoiceRecording
                ? 'Sedang merekam suara... (Maks 10 detik)'
                : hasVoiceRecorded
                ? 'Dengarkan hasil rekaman Anda sebelum mengirim'
                : 'Tekan tombol mikrofon untuk mulai merekam ucapan'}
            </p>
          </div>
        )}

        {/* ================= TAB 2: VIDEO RECORDER ================= */}
        {activeTab === 'video' && (
          <div className="w-full bg-[#0d233a]/75 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative text-center">
            
            {/* Video Viewport */}
            <div className="relative w-full h-56 rounded-2xl bg-black border border-[#cfa866]/30 mb-5 overflow-hidden flex items-center justify-center">
              {cameraActive && !cameraError ? (
                <video
                  ref={videoPreviewRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover mirror"
                />
              ) : (
                <div className="flex flex-col items-center justify-center p-4 text-center">
                  <Video className="w-10 h-10 text-[#cfa866]/60 mb-2" />
                  <p className="text-xs text-white/70 font-sans">
                    {cameraError
                      ? 'Izin kamera diperlukan untuk merekam video'
                      : 'Kamera sedang disiapkan...'}
                  </p>
                  {cameraError && (
                    <button
                      onClick={handleStartCamera}
                      className="mt-3 px-3 py-1.5 rounded-full bg-[#cfa866] text-[#07131e] text-[11px] font-sans font-semibold cursor-pointer"
                    >
                      Beri Izin Kamera
                    </button>
                  )}
                </div>
              )}

              {/* Recording indicator */}
              {isVideoRecording && (
                <div className="absolute top-3 left-3 flex items-center gap-2 px-2.5 py-1 rounded-full bg-rose-600/90 text-white text-[10px] font-sans font-bold animate-pulse">
                  <div className="w-2 h-2 rounded-full bg-white" />
                  <span>REC 00:{String(videoSeconds).padStart(2, '0')}</span>
                </div>
              )}
            </div>

            {/* Video Controls */}
            <div className="flex items-center justify-center gap-4 mb-4">
              {!hasVideoRecorded ? (
                <button
                  onClick={handleToggleVideoRecord}
                  disabled={!cameraActive}
                  className={`flex items-center justify-center w-16 h-16 rounded-full shadow-2xl transition-all duration-300 cursor-pointer disabled:opacity-50 ${
                    isVideoRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : 'bg-gradient-to-br from-[#cfa866] to-[#f4cf68] text-[#07131e] hover:scale-105'
                  }`}
                >
                  {isVideoRecording ? <Square className="w-6 h-6 fill-white" /> : <Video className="w-7 h-7" />}
                </button>
              ) : (
                <>
                  <button
                    onClick={handleResetVideo}
                    className="p-3 rounded-full bg-white/10 text-white/80 hover:bg-white/20 transition-all cursor-pointer"
                    title="Rekam Ulang"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>

                  <button
                    onClick={handleSendMessage}
                    className="flex items-center gap-1.5 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-sans text-xs font-semibold shadow-lg transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Kirim Video</span>
                  </button>
                </>
              )}
            </div>

            <p className="text-[11px] text-[#fbf8f3]/60 font-sans">
              {isVideoRecording
                ? 'Sedang merekam video... (Maks 10 detik)'
                : hasVideoRecorded
                ? 'Video siap dikirimkan kepada kedua mempelai'
                : 'Tekan tombol video untuk mulai merekam ucapan'}
            </p>
          </div>
        )}

        {/* Sent notification */}
        {isSent && (
          <div className="mt-4 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-sans animate-fade-in">
            <Check className="w-4 h-4" />
            <span>Pesan personal berhasil dikirimkan kepada Partha & Star!</span>
          </div>
        )}

      </div>
    </section>
  );
};
