"use client";

import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, Heart } from 'lucide-react';
import { WishItem } from '../types';

const BACKGROUND_PHOTOS = [
  '/assets/dea-juna/couple-bg-3.jpg',
  '/assets/dea-juna/couple-bg-1.jpg',
  '/assets/dea-juna/couple-bg-2.jpg',
  '/assets/dea-juna/gallery-5.png',
  '/assets/dea-juna/gallery-4.png',
];

interface DeaJunaRsvpWishesProps {
  tagline?: string;
  title?: string;
  deadline?: string;
}

export const DeaJunaRsvpWishes: React.FC<DeaJunaRsvpWishesProps> = ({ tagline, title, deadline }) => {
  const [name, setName] = useState('');
  const [attendance, setAttendance] = useState<'Hadir' | 'Tidak Hadir'>('Hadir');
  const [pax, setPax] = useState<number>(2);
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Background slideshow timer (every 4.5s)
  const [currentBgIdx, setCurrentBgIdx] = useState(0);
  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIdx((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);
    return () => clearInterval(bgTimer);
  }, []);

  // Initial wishes stream: strictly 2 wishes as requested
  const [wishes, setWishes] = useState<WishItem[]>([
    {
      id: '1',
      name: 'Budi Santoso',
      status: 'Hadir',
      pax: 2,
      message: 'Selamat menempuh hidup baru untuk Felicya & Hito, kiranya damai sejahtera dan berkat Tuhan senantiasa melimpahi keluarga kalian.',
      createdAt: 'Baru saja',
    },
    {
      id: '2',
      name: 'dr. Farah & Suami',
      status: 'Hadir',
      pax: 2,
      message: 'Selamat menempuh hidup baru Kak Feli & Kak Hito! Semoga senantiasa dipenuhi sukacita dan berkat melimpah.',
      createdAt: '3 jam yang lalu',
    },
  ]);

  const handleDecrement = () => setPax((prev) => Math.max(1, prev - 1));
  const handleIncrement = () => setPax((prev) => Math.min(5, prev + 1));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);

    setTimeout(() => {
      const newWish: WishItem = {
        id: Date.now().toString(),
        name: name.trim(),
        status: attendance,
        pax: attendance === 'Hadir' ? pax : 1,
        message: message.trim() || 'Selamat berbahagia atas pernikahannya! Doa restu menyertai selalu.',
        createdAt: 'Baru saja',
      };

      setWishes([newWish, ...wishes]);
      setIsSubmitting(false);
      setIsSubmitted(true);
      setName('');
      setMessage('');
    }, 600);
  };

  // Helper for name initials
  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return (fullName.slice(0, 2) || 'FH').toUpperCase();
  };

  return (
    <section className="relative w-full py-16 px-6 text-white rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.7)] border-t-2 border-[#c6a36a]/80 z-20 overflow-hidden">
      
      {/* 1. Auto-sliding Prewedding Background (Dark Theme like Section 3 & 6) */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#180306]">
        {BACKGROUND_PHOTOS.map((bgUrl, bgIdx) => (
          <div
            key={bgIdx}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              bgIdx === currentBgIdx ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <img
              src={bgUrl}
              alt="Prewedding Backdrop"
              className={`w-full h-full object-cover object-center transform transition-transform duration-[7000ms] ease-out ${
                bgIdx === currentBgIdx ? 'scale-105' : 'scale-100'
              }`}
            />
          </div>
        ))}

        {/* Cinematic Scrim Gradient Overlays for High Legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/75 to-black/90 z-[1]" />
        {/* Subtle Warm Burgundy Tint to Match Royal Velvet Theme */}
        <div className="absolute inset-0 bg-[#2b050a]/25 mix-blend-multiply z-[2]" />
        {/* Radial Vignette for Depth */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.75)_100%)] z-[3]" />
      </div>

      {/* 2. Top Right Floating Crimson Butterfly */}
      <div className="absolute top-6 right-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      {/* 3. Bottom Left Floating Crimson Butterfly */}
      <div className="absolute bottom-6 left-5 w-12 h-12 pointer-events-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] z-10 animate-butterfly-left">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain filter drop-shadow"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <div className="text-center mb-8 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#e3cfa0] font-semibold uppercase mb-1.5 drop-shadow-sm">
            Konfirmasi Kehadiran
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{title ?? (<>
            RSVP &amp; Ucapan Doa
          </>)}</h2>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#e3cfa0] shadow-sm" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>
        </div>

        {/* 1. Simple Clean White RSVP Card (Matches Reference Image) */}
        <div className="relative w-full bg-white/95 backdrop-blur-sm border border-[#c6a36a]/45 rounded-3xl p-6 sm:p-7 shadow-[0_12px_35px_rgba(0,0,0,0.5)] mb-8 overflow-hidden text-[#2b050a]">
          {/* Inner Delicate Gold Hairline Inset */}
          <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/20 pointer-events-none" />

          {isSubmitted ? (
            <div className="py-6 text-center animate-fadeIn flex flex-col items-center relative z-10">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8e1220] to-[#ad1529] border-2 border-[#c6a36a] flex items-center justify-center mb-3 shadow-[0_4px_16px_rgba(142,18,32,0.3)]">
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h4 className="font-serif text-2xl font-bold text-[#8e1220] mb-1.5">
                Terima Kasih Banyak!
              </h4>
              <p className="text-xs text-[#554042] max-w-[280px] leading-relaxed mb-5">
                Konfirmasi kehadiran dan untaian doa restu Anda telah berhasil tersimpan dengan penuh sukacita.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="px-5 py-2 rounded-full border border-[#c6a36a]/50 bg-[#fbf6ef] hover:bg-[#8e1220] hover:text-white text-[#8e1220] text-xs font-semibold tracking-wider transition-all cursor-pointer shadow-2xs"
              >
                Kirim Konfirmasi Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 relative z-10">
              
              {/* Sub-header prompt */}
              <p className="text-xs text-[#6e585a] text-center font-medium -mt-1 mb-1">{deadline ?? "Mohon konfirmasi kehadiran Anda"}</p>

              {/* Field 1: Nama Lengkap */}
              <div>
                <input
                  type="text"
                  required
                  maxLength={70}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama Anda"
                  className="w-full px-4 py-3 rounded-2xl border border-[#c6a36a]/40 bg-[#fbf6ef]/50 focus:bg-white focus:outline-none focus:border-[#8e1220] text-xs font-semibold text-[#2b050a] placeholder-[#8e7a7c] transition-all shadow-inner"
                />
              </div>

              {/* Field 2: Konfirmasi Kehadiran (Hadir / Tidak Hadir - Tanpa Kolom Ragu) */}
              <div>
                <label className="block text-xs font-bold text-[#2b050a] mb-2">
                  Konfirmasi Kehadiran
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAttendance('Hadir')}
                    className={`py-2.5 px-4 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      attendance === 'Hadir'
                        ? 'bg-[#8e1220] text-white border-[#8e1220] shadow-[0_4px_12px_rgba(142,18,32,0.3)]'
                        : 'bg-[#fbf6ef] border-[#c6a36a]/40 text-[#554042] hover:bg-[#f3ebe0]'
                    }`}
                  >
                    Hadir
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttendance('Tidak Hadir')}
                    className={`py-2.5 px-4 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      attendance === 'Tidak Hadir'
                        ? 'bg-[#8e1220] text-white border-[#8e1220] shadow-[0_4px_12px_rgba(142,18,32,0.3)]'
                        : 'bg-[#fbf6ef] border-[#c6a36a]/40 text-[#554042] hover:bg-[#f3ebe0]'
                    }`}
                  >
                    Tidak Hadir
                  </button>
                </div>
              </div>

              {/* Field 3: Jumlah Tamu (Stepper: - 2 +) */}
              {attendance === 'Hadir' && (
                <div>
                  <label className="block text-xs font-bold text-[#2b050a] mb-2">
                    Jumlah Tamu
                  </label>
                  <div className="flex items-center justify-between w-full px-5 py-2 rounded-2xl border border-[#c6a36a]/40 bg-[#fbf6ef]/50 shadow-inner">
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={pax <= 1}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xl font-bold text-[#8e1220] hover:bg-[#c6a36a]/20 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      −
                    </button>
                    <span className="font-serif text-base font-bold text-[#2b050a]">
                      {pax}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      disabled={pax >= 5}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-xl font-bold text-[#8e1220] hover:bg-[#c6a36a]/20 active:scale-95 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Field 4: Pesan & Doa Restu */}
              <div>
                <label className="block text-xs font-bold text-[#2b050a] mb-2">
                  Pesan &amp; Doa Restu
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tuliskan ucapan dan doa restu Anda..."
                  className="w-full px-4 py-2.5 rounded-2xl border border-[#c6a36a]/40 bg-[#fbf6ef]/50 focus:bg-white focus:outline-none focus:border-[#8e1220] text-xs font-medium text-[#2b050a] placeholder-[#8e7a7c] transition-all resize-none shadow-inner"
                />
              </div>

              {/* Kirim Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center justify-center gap-2.5 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8e1220] via-[#a31427] to-[#8e1220] hover:brightness-110 active:scale-98 text-white font-sans text-xs font-semibold tracking-wider shadow-[0_4px_16px_rgba(142,18,32,0.3)] transition-all cursor-pointer border border-[#c6a36a]/50 mt-1"
              >
                <Send className="w-4 h-4 text-[#e3cfa0]" />
                <span>{isSubmitting ? 'Mengirim Konfirmasi...' : 'Kirim Konfirmasi'}</span>
              </button>
            </form>
          )}
        </div>

        {/* 2. Ucapan & Doa (Renamed from Untaian Doa Restu - strictly 2 wishes) */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-3.5 px-1">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#e3cfa0] fill-current" />
              <h3 className="font-serif text-xl font-bold text-white tracking-wide">
                Ucapan &amp; Doa
              </h3>
            </div>
            <span className="px-3 py-0.5 rounded-full bg-white/15 border border-[#c6a36a]/40 text-[#e3cfa0] text-xs font-semibold font-mono">
              {wishes.length} Doa
            </span>
          </div>

          {/* Clean Container with strictly 2 wishes */}
          <div className="flex flex-col gap-3.5">
            {wishes.slice(0, 2).map((item) => (
              <div
                key={item.id}
                className="relative bg-white/95 backdrop-blur-sm border border-[#c6a36a]/40 rounded-2xl p-4 shadow-[0_8px_20px_rgba(0,0,0,0.3)] transition-all hover:border-[#8e1220]/60 text-[#2b050a]"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    {/* Monogram Initial Avatar */}
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#8e1220] to-[#500710] border border-[#c6a36a] text-[#fdfaf5] font-serif font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
                      {getInitials(item.name)}
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-sm text-[#2b050a] break-words max-w-[170px] leading-tight">
                        {item.name}
                      </h4>
                      <span className="font-sans text-[10px] text-[#8e1220]/75 font-semibold block">
                        {item.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* Attendance Badge */}
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide border shadow-2xs ${
                      item.status === 'Hadir'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                        : 'bg-rose-50 text-rose-800 border-rose-300'
                    }`}
                  >
                    {item.status} · {item.pax} pax
                  </span>
                </div>

                <p className="font-sans text-xs text-[#4a2e31] leading-relaxed pl-11 pr-1 break-words font-normal">
                  {item.message}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};