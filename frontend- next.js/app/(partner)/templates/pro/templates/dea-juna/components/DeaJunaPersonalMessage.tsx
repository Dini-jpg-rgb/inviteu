"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Mic, Video, Square, Play, Pause, RotateCcw, Send, Check, Camera } from 'lucide-react';

interface DeaJunaPersonalMessageProps {
  tagline?: string;
  title?: string;
  desc?: string;
}

export const DeaJunaPersonalMessage: React.FC<DeaJunaPersonalMessageProps> = ({ tagline, title, desc }) => {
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

  // 34 audio waveform bar heights matching proportions from initial design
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

  // Cleanup camera stream on unmount or tab change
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
      setHasVoiceRecorded(false);
      setIsVoiceRecording(true);
    }
  };

  const handleVoicePlay = () => {
    if (!hasVoiceRecorded) return;
    setIsVoicePlaying(true);
    setTimeout(() => {
      setIsVoicePlaying(false);
    }, 4500);
  };

  const handleVoiceReset = () => {
    setIsVoiceRecording(false);
    setIsVoicePlaying(false);
    setHasVoiceRecorded(false);
    setVoiceSeconds(0);
    setIsSent(false);
  };

  // Video controls
  const startCamera = async () => {
    try {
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
        setCameraError(false);
      } else {
        setCameraError(true);
      }
    } catch {
      setCameraError(true);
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
        startCamera();
      }
    }
  };

  const handleVideoPlay = () => {
    if (!hasVideoRecorded) return;
    setIsVideoPlaying(true);
    if (videoPreviewRef.current && !cameraActive) {
      videoPreviewRef.current.currentTime = 0;
      videoPreviewRef.current.play().catch(() => {});
    }
    setTimeout(() => {
      setIsVideoPlaying(false);
    }, 4500);
  };

  const handleVideoReset = () => {
    setIsVideoRecording(false);
    setIsVideoPlaying(false);
    setHasVideoRecorded(false);
    setVideoSeconds(0);
    setIsSent(false);
  };

  const handleTabChange = (tab: 'suara' | 'video') => {
    setActiveTab(tab);
    if (tab === 'video' && !cameraActive && !hasVideoRecorded) {
      startCamera();
    } else if (tab === 'suara') {
      stopCameraStream();
    }
  };

  const handleSend = () => {
    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      if (activeTab === 'suara') handleVoiceReset();
      if (activeTab === 'video') handleVideoReset();
    }, 3500);
  };

  const isCurrentRecorded = activeTab === 'suara' ? hasVoiceRecorded : hasVideoRecorded;
  const isCurrentRecording = activeTab === 'suara' ? isVoiceRecording : isVideoRecording;

  return (
    <section id="section-personal-message" className="relative w-full py-14 px-4 bg-[#fffdf9] text-[#2b050a] overflow-hidden">
      
      {/* Floating Crimson Butterfly at Top Right */}
      <div className="absolute top-4 right-4 w-12 h-12 pointer-events-none drop-shadow-md z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <div className="text-center mb-6 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.25em] text-[#8e1220] font-semibold uppercase mb-1">
            Ungkapan Hangat
          </p>
          <h2 className="font-serif text-3xl font-normal text-[#2b050a] tracking-wide">{title ?? (<>
            Pesan Pribadi
          </>)}</h2>

          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2 my-2.5">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-1.5 h-1.5 rotate-45 border border-[#c6a36a] bg-[#c6a36a]/60" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          <p className="font-sans text-xs text-[#554042] max-w-[300px] leading-relaxed">
            Rekam pesan suara atau video singkat untuk kedua mempelai (maksimal 10 detik).
          </p>
        </div>

        {/* Tab Selector: Suara / Video */}
        <div className="inline-flex p-1 bg-[#fcf8f2] border border-[#c6a36a]/60 rounded-full mb-6 shadow-xs">
          <button
            type="button"
            onClick={() => handleTabChange('suara')}
            className={`flex items-center gap-1.5 px-6 py-1.5 rounded-full font-sans font-semibold text-xs transition-all cursor-pointer ${
              activeTab === 'suara'
                ? 'bg-[#8e1220] text-white shadow-sm'
                : 'text-[#6e585a] hover:text-[#8e1220]'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>Pesan Suara</span>
          </button>
          <button
            type="button"
            onClick={() => handleTabChange('video')}
            className={`flex items-center gap-1.5 px-6 py-1.5 rounded-full font-sans font-semibold text-xs transition-all cursor-pointer ${
              activeTab === 'video'
                ? 'bg-[#8e1220] text-white shadow-sm'
                : 'text-[#6e585a] hover:text-[#8e1220]'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Pesan Video</span>
          </button>
        </div>

        {/* Main Double-Bordered Warm Parchment Card */}
        <div className="relative w-full rounded-3xl border-[1.5px] border-[#c6a36a]/80 p-1.5 shadow-[0_8px_25px_rgba(43,5,10,0.1)] bg-[#fcf8f2] mb-6">
          <div className="relative w-full rounded-2xl border border-[#c6a36a]/40 p-5 text-center flex flex-col items-center bg-[#fcf8f2] overflow-hidden">
            
            {activeTab === 'suara' ? (
              /* VOICE RECORDER VIEW */
              <div className="w-full flex flex-col items-center">
                {/* Audio Waveform Visualization */}
                <div className="h-16 flex items-center justify-center gap-1 px-1 mb-4 w-full overflow-hidden">
                  {defaultWaveBars.map((height, idx) => {
                    const dynamicHeight = isVoiceRecording || isVoicePlaying
                      ? Math.min(56, Math.max(8, height * (0.6 + Math.random() * 0.8)))
                      : (hasVoiceRecorded ? height : 8);

                    return (
                      <div
                        key={idx}
                        style={{ height: `${dynamicHeight}px` }}
                        className={`w-1 rounded-full transition-all duration-150 ${
                          isVoiceRecording 
                            ? 'bg-[#8e1220] animate-pulse' 
                            : (idx < voiceSeconds * 3.4 || isVoicePlaying) 
                            ? 'bg-[#8e1220]' 
                            : 'bg-[#c6a36a]/35'
                        }`}
                      />
                    );
                  })}
                </div>

                {/* Timer Display */}
                <div className="font-sans font-bold text-2xl text-[#2b050a] mb-2 tracking-wider">
                  00:{String(voiceSeconds).padStart(2, '0')} / 00:10
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-[#c6a36a]/25 rounded-full overflow-hidden mb-6">
                  <div 
                    style={{ width: `${(voiceSeconds / 10) * 100}%` }}
                    className="h-full bg-[#8e1220] transition-all duration-300"
                  />
                </div>

                {/* Main Mic Record Button */}
                <div className="flex justify-center mb-3">
                  <button
                    onClick={handleToggleVoiceRecord}
                    className={`w-18 h-18 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 cursor-pointer ${
                      isVoiceRecording 
                        ? 'bg-rose-600 text-white ring-8 ring-rose-300/50 animate-pulse' 
                        : 'bg-[#8e1220] text-white hover:bg-[#730d19] ring-4 ring-[#c6a36a]/40'
                    }`}
                  >
                    {isVoiceRecording ? (
                      <Square className="w-6 h-6 fill-white" />
                    ) : (
                      <Mic className="w-7 h-7" />
                    )}
                  </button>
                </div>

                <p className="font-sans text-xs text-[#554042] mb-5">
                  {isVoiceRecording 
                    ? 'Sedang merekam suara... (Maksimal 10 detik)' 
                    : hasVoiceRecorded 
                    ? 'Rekaman suara siap diputar atau dikirim' 
                    : 'Ketuk mikrofon untuk mulai merekam suara Anda'}
                </p>

                {/* Action Buttons: Reset & Play */}
                <div className="grid grid-cols-2 gap-3 w-full">
                  <button
                    onClick={handleVoiceReset}
                    disabled={!hasVoiceRecorded && !isVoiceRecording}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#8e1220]/55 font-sans font-semibold text-xs text-[#8e1220] hover:bg-rose-50 transition-colors disabled:opacity-60 disabled:bg-stone-100/80 disabled:border-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rekam Ulang</span>
                  </button>

                  <button
                    onClick={handleVoicePlay}
                    disabled={!hasVoiceRecorded || isVoiceRecording}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#8e1220]/55 font-sans font-semibold text-xs text-[#8e1220] hover:bg-rose-50 transition-colors disabled:opacity-60 disabled:bg-stone-100/80 disabled:border-stone-300 disabled:text-stone-500 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isVoicePlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-[#8e1220]" />
                        <span>Memutar...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-[#8e1220]" />
                        <span>Putar Suara</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* VIDEO RECORDER VIEW */
              <div className="w-full flex flex-col items-center">
                {/* Video Preview Frame */}
                <div className="relative w-full aspect-video rounded-xl bg-stone-900 border border-[#c6a36a]/50 overflow-hidden mb-4 flex items-center justify-center shadow-inner">
                  {cameraActive ? (
                    <video
                      ref={videoPreviewRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover mirror"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-white/80 p-4">
                      <Camera className="w-8 h-8 mb-2 text-[#c6a36a]" />
                      <p className="text-xs font-semibold">Kamera Siap Digunakan</p>
                      <p className="text-[10px] text-white/60 mt-1 max-w-[200px]">
                        {cameraError ? 'Izinkan akses kamera di browser Anda' : 'Tekan tombol rekam untuk mulai mengambil video'}
                      </p>
                    </div>
                  )}

                  {/* Red Recording Indicator */}
                  {isVideoRecording && (
                    <div className="absolute top-2 left-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-600/90 text-white text-[10px] font-bold tracking-wider animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-white" />
                      <span>REC 00:{String(videoSeconds).padStart(2, '0')}</span>
                    </div>
                  )}
                </div>

                {/* Timer Display */}
                <div className="font-sans font-bold text-2xl text-[#2b050a] mb-2 tracking-wider">
                  00:{String(videoSeconds).padStart(2, '0')} / 00:10
                </div>

                {/* Progress Bar */}
                <div className="w-full h-1.5 bg-[#c6a36a]/25 rounded-full overflow-hidden mb-5">
                  <div 
                    style={{ width: `${(videoSeconds / 10) * 100}%` }}
                    className="h-full bg-[#8e1220] transition-all duration-300"
                  />
                </div>

                {/* Main Video Record Button */}
                <div className="flex justify-center mb-3">
                  <button
                    onClick={handleToggleVideoRecord}
                    className={`w-18 h-18 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 cursor-pointer ${
                      isVideoRecording 
                        ? 'bg-rose-600 text-white ring-8 ring-rose-300/50 animate-pulse' 
                        : 'bg-[#8e1220] text-white hover:bg-[#730d19] ring-4 ring-[#c6a36a]/40'
                    }`}
                  >
                    {isVideoRecording ? (
                      <Square className="w-6 h-6 fill-white" />
                    ) : (
                      <Video className="w-7 h-7" />
                    )}
                  </button>
                </div>

                <p className="font-sans text-xs text-[#554042] mb-5">
                  {isVideoRecording 
                    ? 'Sedang merekam video ucapan... (Maksimal 10 detik)' 
                    : hasVideoRecorded 
                    ? 'Video ucapan siap dikirim bersama RSVP' 
                    : 'Ketuk tombol kamera untuk merekam video ucapan Anda'}
                </p>

                {/* Action Buttons: Reset & Play */}
                <div className="grid grid-cols-2 gap-3 w-full">
                  <button
                    onClick={handleVideoReset}
                    disabled={!hasVideoRecorded && !isVideoRecording}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#8e1220]/50 font-sans font-semibold text-xs text-[#8e1220] hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rekam Ulang</span>
                  </button>

                  <button
                    onClick={handleVideoPlay}
                    disabled={!hasVideoRecorded || isVideoRecording}
                    className="inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#8e1220]/50 font-sans font-semibold text-xs text-[#8e1220] hover:bg-rose-50 transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {isVideoPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5 fill-[#8e1220]" />
                        <span>Memutar...</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-[#8e1220]" />
                        <span>Putar Video</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* SEND BUTTON CONNECTED TO RSVP */}
        <p className="font-sans text-xs text-[#554042] mb-3 text-center">{desc ?? "Terhubung dengan RSVP: pesan dikirim bersama konfirmasi kehadiran Anda."}</p>

        <button
          onClick={handleSend}
          disabled={!isCurrentRecorded || isSent}
          className={`w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-full font-sans font-semibold text-sm shadow-md transition-all active:scale-95 ${
            isSent 
              ? 'bg-emerald-600 text-white cursor-default' 
              : isCurrentRecorded 
              ? 'bg-gradient-to-r from-[#8e1220] to-[#b01c2e] hover:from-[#730d19] hover:to-[#8e1220] text-white cursor-pointer shadow-lg hover:shadow-xl' 
              : 'bg-neutral-200 text-neutral-400 cursor-not-allowed border border-neutral-300/50'
          }`}
        >
          {isSent ? (
            <>
              <Check className="w-4 h-4" />
              <span>Pesan Terkirim Bersama RSVP!</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Kirim Bersama RSVP</span>
            </>
          )}
        </button>

      </div>
    </section>
  );
};
