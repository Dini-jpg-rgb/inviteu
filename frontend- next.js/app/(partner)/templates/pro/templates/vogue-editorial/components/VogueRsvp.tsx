"use client";

import React, { useState } from 'react';
import { Send, CheckCircle2, User } from 'lucide-react';
import { VogueFloral } from './VogueFloral';
import {
  VogueEditorialBg,
  VogueCornerBracket,
  VogueEditorialDivider,
} from './VogueOrnaments';

interface VogueRsvpProps {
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

export const VogueRsvp: React.FC<VogueRsvpProps> = ({ guestName = '', tagline, title, deadline }) => {
  const [name, setName] = useState(guestName);
  const [status, setStatus] = useState<'hadir' | 'tidak_hadir'>('hadir');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [wishes, setWishes] = useState<WishItem[]>([
    {
      id: '1',
      name: 'Jeni Pratiwi',
      status: 'hadir',
      message: 'Selamat berbahagia Hito & Felicya! Semoga cinta kasih kalian senantiasa abadi dan rumah tangga selalu dipenuhi damai sejahtera.',
      time: '1 jam yang lalu',
    },
    {
      id: '2',
      name: 'Catur',
      status: 'hadir',
      message: 'Happy Wedding sahabatku! Terharu melihat perjalanan cinta kalian selama 10 tahun akhirnya bermuara di pelaminan bahagia.',
      time: '3 jam yang lalu',
    },
    {
      id: '3',
      name: 'Ben',
      status: 'hadir',
      message: 'Selamat menempuh hidup baru Hito & Feli! Sukses selalu dan langgeng sampai kakek nenek. Sampai jumpa di hari H!',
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
      className="relative w-full -mt-8 pt-16 pb-24 px-5 bg-[#16171d] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#cfa866] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      {/* Editorial Grid Watermark & Architectural Corner Brackets */}
      <VogueEditorialBg theme="dark" opacity={0.11} />
      <VogueCornerBracket position="top-left" className="absolute top-6 left-4 z-10 opacity-70" />
      <VogueCornerBracket position="top-right" className="absolute top-6 right-4 z-10 opacity-70" />

      {/* Swaying White Floral Side Accents */}
      <VogueFloral
        variant="left"
        size="md"
        opacity={0.32}
        className="absolute -left-6 top-20"
      />
      <VogueFloral
        variant="right"
        size="sm"
        opacity={0.32}
        className="absolute -right-5 bottom-16"
      />

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#111216]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "GUESTBOOK & RSVP"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-white font-normal tracking-wide text-center mb-2">{title ?? (<>
          Konfirmasi &amp; Ucapan
        </>)}</h2>

        <VogueEditorialDivider className="mb-3" />

        <p className="font-sans text-xs text-[#f8f6f0]/75 tracking-wider uppercase text-center mb-8">{deadline ?? "Doa Restu Anda Adalah Berkat Terindah"}</p>

        {/* RSVP Form Card */}
        <form
          onSubmit={handleSubmit}
          className="w-full bg-[#111216]/80 border border-[#cfa866]/35 backdrop-blur-md rounded-[32px] p-6 shadow-xl mb-10"
        >
          {/* Guest Name */}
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
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#1a1b22] border border-[#cfa866]/30 text-white font-sans text-xs focus:outline-hidden focus:border-[#f4cf68]"
              />
            </div>
          </div>

          {/* Attendance Radio */}
          <div className="mb-4">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Konfirmasi Kehadiran
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setStatus('hadir')}
                className={`py-2 px-3 rounded-xl border text-xs font-sans font-semibold transition-all cursor-pointer ${
                  status === 'hadir'
                    ? 'bg-[#cfa866] text-[#111216] border-[#cfa866]'
                    : 'bg-[#1a1b22] text-[#f8f6f0]/70 border-[#cfa866]/30 hover:border-[#cfa866]'
                }`}
              >
                ✓ Hadir
              </button>
              <button
                type="button"
                onClick={() => setStatus('tidak_hadir')}
                className={`py-2 px-3 rounded-xl border text-xs font-sans font-semibold transition-all cursor-pointer ${
                  status === 'tidak_hadir'
                    ? 'bg-[#cfa866] text-[#111216] border-[#cfa866]'
                    : 'bg-[#1a1b22] text-[#f8f6f0]/70 border-[#cfa866]/30 hover:border-[#cfa866]'
                }`}
              >
                ✕ Tidak Hadir
              </button>
            </div>
          </div>

          {/* Message Textarea */}
          <div className="mb-5">
            <label className="block text-xs font-sans text-[#f4cf68] font-medium mb-1.5">
              Doa &amp; Ucapan
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tuliskan ucapan dan doa restu hangat..."
              required
              className="w-full p-3 rounded-xl bg-[#1a1b22] border border-[#cfa866]/30 text-white font-sans text-xs focus:outline-hidden focus:border-[#f4cf68] resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#cfa866] via-[#dfb658] to-[#f4cf68] text-[#111216] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            {submitted ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-900" />
                <span>Ucapan Terkirim!</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Kirim Konfirmasi &amp; Ucapan</span>
              </>
            )}
          </button>
        </form>

        {/* Wishes Feed */}
        <div className="w-full space-y-3.5 max-h-[360px] overflow-y-auto pr-1">
          {wishes.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-[#111216]/60 border border-[#cfa866]/20 backdrop-blur-xs text-left"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-serif text-sm font-semibold text-white">
                  {item.name}
                </span>
                <span
                  className={`text-[9px] font-sans px-2 py-0.5 rounded-full font-medium ${
                    item.status === 'hadir'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {item.status === 'hadir' ? 'Hadir' : 'Tidak Hadir'}
                </span>
              </div>
              <p className="font-sans text-xs text-[#f8f6f0]/85 leading-relaxed mb-1.5">
                {item.message}
              </p>
              <span className="text-[10px] font-sans text-[#f8f6f0]/40">
                {item.time}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
