"use client";

import React, { useState } from 'react';
import { Send, CheckCircle2, User, Users, MessageSquare } from 'lucide-react';
import { BalineseWaveDivider, BalinesePatternBg, BalineseCornerCarving } from './ParthaStarIcons';

interface ParthaStarRsvpProps {
  guestName?: string;
  tagline?: string;
  title?: string;
  deadline?: string;
}

interface WishItem {
  id: string;
  name: string;
  status: 'hadir' | 'tidak_hadir';
  message: string;
  time: string;
}

export const ParthaStarRsvp: React.FC<ParthaStarRsvpProps> = ({
  guestName = '',
  tagline = 'Konfirmasi & Ucapan',
  title = 'Buku Tamu & RSVP',
  deadline = 'Konfirmasikan kehadiran Anda dan kirimkan doa restu hangat bagi kedua mempelai.',
}) => {
  const [name, setName] = useState(guestName);
  const [guestCount, setGuestCount] = useState(2);
  const [status, setStatus] = useState<'hadir' | 'tidak_hadir'>('hadir');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [wishes, setWishes] = useState<WishItem[]>([
    {
      id: '1',
      name: 'Jeni Pratiwi',
      status: 'hadir',
      message: 'Selamat berbahagia Partha & Star! Semoga cinta kasih kalian senantiasa mekar indah dan rumah tangganya langgeng abadi.',
      time: '1 jam yang lalu',
    },
    {
      id: '2',
      name: 'Catur',
      status: 'hadir',
      message: 'Happy Wedding Partha & Star! Semoga dilancarkan seluruh rangkaian acaranya dan menjadi keluarga yang harmonis serta penuh berkah.',
      time: '3 jam yang lalu',
    },
    {
      id: '3',
      name: 'Ben',
      status: 'hadir',
      message: 'Selamat menempuh hidup baru sahabatku Partha & Star! Senang sekali melihat kalian berdua berlayar bersama menuju dermaga bahagia. Sampai jumpa di Bali!',
      time: '5 jam yang lalu',
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const newWish: WishItem = {
      id: Date.now().toString(),
      name: name.trim(),
      status,
      message: message.trim(),
      time: 'Baru saja',
    };

    setWishes([newWish, ...wishes]);
    setSubmitted(true);
    setMessage('');
    setTimeout(() => setSubmitted(false), 3500);
  };

  return (
    <section
      id="rsvp"
      className="relative w-full -mt-8 pt-14 pb-20 px-4 sm:px-5 bg-[#07131e] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      <BalinesePatternBg opacity={0.09} />
      <BalineseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <BalineseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />

      {/* Subtle Side Balinese Floral Accent */}
      <div className="absolute -left-6 bottom-6 w-28 h-48 pointer-events-none z-0 opacity-45 animate-branch-left">
        <img src="/assets/partha-star/balinese-side-branch.png" alt="" className="w-full h-full object-contain" />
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

        <p className="font-sans text-xs text-center text-[#fbf8f3]/80 leading-relaxed max-w-[300px] mb-8">
          {deadline}
        </p>

        {/* ================= RSVP FORM ================= */}
        <form
          onSubmit={handleSubmit}
          className="w-full bg-[#0d233a]/75 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-xl relative mb-10"
        >
          {/* Guest Name Input */}
          <div className="mb-4">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Nama Anda
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#cfa866] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Masukkan nama lengkap"
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07131e]/80 border border-[#cfa866]/30 text-white placeholder-white/40 text-xs focus:outline-none focus:border-[#f4cf68] transition-colors"
              />
            </div>
          </div>

          {/* Guest Count Stepper */}
          <div className="mb-4">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Jumlah Tamu
            </label>
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <Users className="w-4 h-4 text-[#cfa866] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={guestCount}
                  onChange={(e) => setGuestCount(Number(e.target.value))}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07131e]/80 border border-[#cfa866]/30 text-white text-xs focus:outline-none focus:border-[#f4cf68] transition-colors"
                />
              </div>
              <span className="text-xs text-[#fbf8f3]/70 font-sans">Orang</span>
            </div>
          </div>

          {/* Attendance Radio Buttons (Hanya 2 Pilihan: Hadir & Tidak Hadir) */}
          <div className="mb-4">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Konfirmasi Kehadiran
            </label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { id: 'hadir', label: 'Hadir' },
                { id: 'tidak_hadir', label: 'Tidak Hadir' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatus(opt.id as 'hadir' | 'tidak_hadir')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-sans font-medium border transition-all cursor-pointer ${
                    status === opt.id
                      ? 'bg-[#cfa866] text-[#07131e] border-[#cfa866] font-semibold shadow-md'
                      : 'bg-[#07131e]/60 text-white/80 border-[#cfa866]/30 hover:border-[#cfa866]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Textarea */}
          <div className="mb-5">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Ucapan & Doa Restu
            </label>
            <div className="relative">
              <MessageSquare className="w-4 h-4 text-[#cfa866] absolute left-3.5 top-3" />
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={3}
                placeholder="Tuliskan doa restu untuk Partha & Star..."
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#07131e]/80 border border-[#cfa866]/30 text-white placeholder-white/40 text-xs focus:outline-none focus:border-[#f4cf68] transition-colors resize-none"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-gradient-to-r from-[#cfa866] via-[#f4cf68] to-[#cfa866] text-[#07131e] font-sans font-semibold text-xs tracking-wider uppercase shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.6)] active:scale-95 transition-all duration-300 cursor-pointer"
          >
            <Send className="w-4 h-4 text-[#07131e]" />
            <span>Kirim RSVP & Ucapan</span>
          </button>

          {/* Success Toast Notification */}
          {submitted && (
            <div className="mt-4 flex items-center justify-center gap-2 p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 text-xs font-sans animate-fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Terima kasih! Ucapan Anda telah terkirim.</span>
            </div>
          )}
        </form>

        {/* ================= GUESTBOOK WISHES STREAM ================= */}
        <div className="w-full space-y-3.5">
          <h3 className="font-serif text-lg text-[#f4cf68] font-medium tracking-wide mb-2 flex items-center gap-2">
            <span>Doa Restu Tamu Undangan</span>
            <span className="text-xs font-sans text-white/60">({wishes.length})</span>
          </h3>

          {wishes.map((w) => (
            <div
              key={w.id}
              className="bg-[#0d233a]/65 border border-[#cfa866]/25 backdrop-blur-md rounded-2xl p-4 shadow-md text-left"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#1b4d6e]/50 border border-[#cfa866]/40 flex items-center justify-center text-[#f4cf68] font-serif font-bold text-xs">
                    {w.name.charAt(0)}
                  </div>
                  <span className="font-serif text-sm text-white font-medium">{w.name}</span>
                </div>
                <span
                  className={`text-[9px] font-sans px-2.5 py-0.5 rounded-full uppercase tracking-wider font-semibold ${
                    w.status === 'hadir'
                      ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-900/60 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {w.status === 'hadir' ? 'Hadir' : 'Tidak Hadir'}
                </span>
              </div>
              <p className="font-sans text-xs text-[#fbf8f3]/90 leading-relaxed mb-1 pl-9">
                {w.message}
              </p>
              <span className="block text-[10px] text-white/50 font-sans text-right">
                {w.time}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
