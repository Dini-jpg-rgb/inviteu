"use client";

import React, { useState, useEffect } from 'react';
import { CheckCircle2, Users, Send, MessageSquareHeart } from 'lucide-react';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
  TuscanSlidingBackdrop,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanRsvpProps {
  guestName?: string;
  tagline?: string;
  title?: string;
  deadline?: string;
}

interface WishItem {
  name: string;
  attendance: 'hadir' | 'ragu' | 'tidak';
  message: string;
  time: string;
}

const INITIAL_WISHES: WishItem[] = [
  {
    name: 'Natasha Wilona',
    attendance: 'hadir',
    message:
      'Happy wedding Felicya & Hito! Bahagia selalu sampai maut memisahkan, Tuhan memberkati rumah tangga kalian.',
    time: 'Baru saja',
  },
  {
    name: 'Verrell Bramasta',
    attendance: 'hadir',
    message: 'Selamat menempuh hidup baru bro Hito dan Feli! Langgeng terus selamanya.',
    time: '2 jam lalu',
  },
  {
    name: 'Mieke Amalia',
    attendance: 'hadir',
    message: 'Semoga menjadi keluarga yang penuh kasih, damai, dan sukacita setiap hari.',
    time: '5 jam lalu',
  },
];

export const TuscanRsvp: React.FC<TuscanRsvpProps> = ({ guestName = '', tagline, title, deadline }) => {
  const [name, setName] = useState(
    guestName && guestName !== 'Tamu Undangan' ? guestName : ''
  );
  const [attendance, setAttendance] = useState<'hadir' | 'ragu' | 'tidak'>('hadir');
  const [guestsCount, setGuestsCount] = useState('1');
  const [wishText, setWishText] = useState('');
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (guestName && guestName !== 'Tamu Undangan' && !name) {
      setName(guestName);
    }
  }, [guestName, name]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (wishText.trim()) {
      setWishes([
        {
          name: name.trim(),
          attendance,
          message: wishText.trim(),
          time: 'Baru saja',
        },
        ...wishes,
      ]);
    }
    setWishText('');
    setIsSubmitted(true);
  };

  const badgeLabel = (status: WishItem['attendance']) =>
    status === 'hadir' ? 'Hadir' : status === 'ragu' ? 'Masih Ragu' : 'Berhalangan';

  return (
    <section
      id="rsvp"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#FAF5EE] text-[#2C1A12] overflow-hidden rounded-t-[44px] border-t-2 border-[#A84A2E]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.3)] z-20"
    >
      <TuscanSlidingBackdrop tone="light-cream" startOffset={2} intervalMs={4900} />
      <TuscanPlasterBg opacity={0.12} />
      <TuscanCornerArch position="top-left" tone="terracotta" className="absolute top-6 left-4 opacity-65" />
      <TuscanCornerArch position="top-right" tone="terracotta" className="absolute top-6 right-4 opacity-65" />
      <TuscanCornerArch position="bottom-left" tone="terracotta" className="absolute bottom-8 left-4 opacity-50" />
      <TuscanCornerArch position="bottom-right" tone="terracotta" className="absolute bottom-8 right-4 opacity-50" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-28 opacity-50" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-24 opacity-50" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#A84A2E]/35 bg-white/85 text-[#8C3B23] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "RSVP & GUESTBOOK"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C1A12] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Reservasi &amp; Ucapan
        </>)}</h2>

        <TuscanDivider tone="terracotta" className="my-2" />

        <p className="font-sans text-xs text-[#6E4F3D] text-center max-w-[295px] mt-1 mb-8">
          Mohon konfirmasi kehadiran sekaligus tuliskan doa restu Anda untuk perjalanan baru kami.
        </p>

        {/* RSVP Form Card */}
        <div className="w-full bg-white/92 border border-[#A84A2E]/30 rounded-[32px] p-6 shadow-xl mb-6">
          {isSubmitted ? (
            <div className="py-6 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#FAF5EE] border border-[#A84A2E]/40 flex items-center justify-center text-[#A84A2E] mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl text-[#2C1A12] font-semibold mb-2">
                Terima Kasih, {name}
              </h3>
              <p className="font-sans text-xs text-[#6E4F3D] leading-relaxed mb-5 max-w-[260px]">{deadline ?? "Konfirmasi kehadiran dan ucapan Anda telah kami catat. Kami sangat menantikan kehadiran Anda."}</p>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="px-5 py-2 rounded-full border border-[#A84A2E]/45 text-[#8C3B23] font-sans text-xs font-semibold hover:bg-[#FAF5EE] transition-all cursor-pointer"
              >
                Kirim Ulang / Ubah Konfirmasi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E4F3D] mb-1.5">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF5EE] border border-[#A84A2E]/25 text-sm text-[#2C1A12] placeholder:text-[#6E4F3D]/50 focus:outline-none focus:border-[#A84A2E]"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E4F3D] mb-1.5">
                  Konfirmasi Kehadiran
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'hadir', label: 'Hadir' },
                    { id: 'ragu', label: 'Masih Ragu' },
                    { id: 'tidak', label: 'Berhalangan' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAttendance(opt.id as 'hadir' | 'ragu' | 'tidak')}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-sans font-semibold transition-all cursor-pointer ${
                        attendance === opt.id
                          ? 'bg-[#A84A2E] border-[#A84A2E] text-[#FAF5EE] shadow-sm'
                          : 'bg-[#FAF5EE] border-[#A84A2E]/25 text-[#6E4F3D] hover:border-[#A84A2E]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {attendance === 'hadir' && (
                <div>
                  <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E4F3D] mb-1.5">
                    Jumlah Tamu
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#A84A2E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF5EE] border border-[#A84A2E]/25 text-sm text-[#2C1A12] focus:outline-none focus:border-[#A84A2E]"
                    >
                      <option value="1">1 Orang</option>
                      <option value="2">2 Orang</option>
                      <option value="3">3 Orang</option>
                      <option value="4">4 Orang</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E4F3D] mb-1.5">
                  Doa &amp; Ucapan
                </label>
                <textarea
                  rows={3}
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Tulis ucapan & doa restu hangat Anda..."
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF5EE] border border-[#A84A2E]/25 text-sm text-[#2C1A12] placeholder:text-[#6E4F3D]/50 focus:outline-none focus:border-[#A84A2E] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#8C3B23] via-[#C86242] to-[#8C3B23] text-[#FAF5EE] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer mt-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Konfirmasi &amp; Ucapan</span>
              </button>
            </form>
          )}
        </div>

        {/* Guestbook Wishes Feed */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="font-sans text-[10px] font-bold tracking-[0.22em] text-[#8C3B23] uppercase">
              Buku Tamu &amp; Doa Restu
            </span>
            <span className="font-sans text-[10px] font-semibold text-[#5C6B4B]">
              {wishes.length} Ucapan
            </span>
          </div>

          <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
            {wishes.map((item, idx) => (
              <div
                key={idx}
                className="w-full bg-white/90 border border-[#A84A2E]/22 rounded-2xl p-4 shadow-xs text-left"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <MessageSquareHeart className="w-3.5 h-3.5 text-[#A84A2E] shrink-0" />
                    <span className="font-serif text-base font-semibold text-[#2C1A12] truncate">
                      {item.name}
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2E8] border border-[#5C6B4B]/35 text-[#49573B] font-sans text-[9px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                    {badgeLabel(item.attendance)}
                  </span>
                </div>
                <p className="font-sans text-xs text-[#5A3E30] leading-relaxed mb-1.5">
                  {item.message}
                </p>
                <span className="font-sans text-[10px] text-[#6E4F3D]/70">{item.time}</span>
              </div>
            ))}
          </div>
        </div>
      </TuscanReveal>
    </section>
  );
};
