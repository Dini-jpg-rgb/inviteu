"use client";

import React, { useState } from 'react';
import { CheckCircle2, Users, Send, MessageSquareHeart } from 'lucide-react';
import {
  CelestialStarfieldBg,
  CelestialCornerFrame,
  CelestialDivider,
  CelestialConstellation,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialRsvpProps {
  guestName?: string;
  tagline?: string;
  title?: string;
  deadline?: string;
}

interface WishItem {
  id: string;
  name: string;
  attendance: 'hadir' | 'ragu' | 'tidak';
  message: string;
  time: string;
}

const INITIAL_WISHES: WishItem[] = [
  {
    id: '1',
    name: 'Natasha Wilona',
    attendance: 'hadir',
    message:
      'Happy wedding Felicya & Hito! Bahagia selalu sampai maut memisahkan, Tuhan memberkati rumah tangga kalian.',
    time: '1 jam lalu',
  },
  {
    id: '2',
    name: 'Verrell Bramasta',
    attendance: 'hadir',
    message:
      'Selamat menempuh hidup baru bro Hito dan Feli! Langgeng terus selamanya di bawah bintang.',
    time: '3 jam lalu',
  },
  {
    id: '3',
    name: 'Mieke Amalia',
    attendance: 'hadir',
    message:
      'Semoga cinta kalian senantiasa bersinar terang dan menjadi berkat bagi semua orang terkasih.',
    time: '5 jam lalu',
  },
];

export const CelestialRsvp: React.FC<CelestialRsvpProps> = ({ guestName = '', tagline, title, deadline }) => {
  const [name, setName] = useState(guestName === 'Tamu Undangan' ? '' : guestName);
  const [attendance, setAttendance] = useState<'hadir' | 'ragu' | 'tidak'>('hadir');
  const [guestsCount, setGuestsCount] = useState('1');
  const [messageText, setMessageText] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [wishes, setWishes] = useState<WishItem[]>(INITIAL_WISHES);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (messageText.trim()) {
      setWishes((prev) => [
        {
          id: Date.now().toString(),
          name: name.trim(),
          attendance,
          message: messageText.trim(),
          time: 'Baru saja',
        },
        ...prev,
      ]);
      setMessageText('');
    }
    setIsSubmitted(true);
  };

  return (
    <section
      id="rsvp"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#0D152E] text-[#F8FAFC] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/55 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20"
    >
      <CelestialStarfieldBg opacity={0.28} />
      <CelestialCornerFrame position="top-left" className="absolute top-6 left-4 opacity-60" />
      <CelestialCornerFrame position="top-right" className="absolute top-6 right-4 opacity-60" />
      <CelestialCornerFrame position="bottom-left" className="absolute bottom-8 left-4 opacity-50" />
      <CelestialCornerFrame position="bottom-right" className="absolute bottom-8 right-4 opacity-50" />
      <CelestialConstellation variant="left" className="absolute left-1 top-20 opacity-45" />
      <CelestialConstellation variant="right" className="absolute right-1 bottom-16 opacity-45" />

      <CelestialReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#CBD5E1]/35 bg-[#070B19]/85 text-[#E2E8F0] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "RSVP & GUESTBOOK"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F8FAFC] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Konfirmasi &amp; Ucapan
        </>)}</h2>

        <CelestialDivider className="my-2" />

        <p className="font-sans text-xs text-[#94A3B8] text-center max-w-[295px] mt-1 mb-8">
          Mohon konfirmasi kehadiran serta tuliskan doa restu hangat bagi kami berdua.
        </p>

        <div className="w-full bg-[#070B19]/90 border border-[#CBD5E1]/35 rounded-[32px] p-6 shadow-2xl mb-7">
          {isSubmitted ? (
            <div className="py-6 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#0D152E] border border-[#CBD5E1]/45 flex items-center justify-center text-[#E2E8F0] mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl text-[#F8FAFC] font-semibold mb-2">
                Terima Kasih, {name}
              </h3>
              <p className="font-sans text-xs text-[#94A3B8] leading-relaxed mb-6 max-w-[260px]">{deadline ?? "Konfirmasi kehadiran & doa restu Anda telah kami catat. Kami sangat menantikan kehadiran Anda."}</p>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="px-5 py-2 rounded-full border border-[#CBD5E1]/45 text-[#E2E8F0] font-sans text-xs font-semibold hover:bg-[#0D152E] transition-all cursor-pointer"
              >
                Tulis Ucapan / Ubah Konfirmasi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#CBD5E1] mb-1.5 text-left">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full px-4 py-3 rounded-xl bg-[#0D152E] border border-[#CBD5E1]/30 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none focus:border-[#E2E8F0]"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#CBD5E1] mb-1.5 text-left">
                  Konfirmasi Kehadiran
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'hadir', label: 'Hadir' },
                    { id: 'ragu', label: 'Ragu' },
                    { id: 'tidak', label: 'Berhalangan' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAttendance(opt.id as 'hadir' | 'ragu' | 'tidak')}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-sans font-semibold transition-all cursor-pointer ${
                        attendance === opt.id
                          ? 'bg-[#E2E8F0] border-[#E2E8F0] text-[#070B19] shadow-sm'
                          : 'bg-[#0D152E] border-[#CBD5E1]/30 text-[#CBD5E1] hover:border-[#CBD5E1]/65'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {attendance === 'hadir' && (
                <div>
                  <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#CBD5E1] mb-1.5 text-left">
                    Jumlah Tamu
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#CBD5E1] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0D152E] border border-[#CBD5E1]/30 text-sm text-[#F8FAFC] focus:outline-none focus:border-[#E2E8F0]"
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
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#CBD5E1] mb-1.5 text-left">
                  Doa &amp; Ucapan
                </label>
                <textarea
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Tuliskan doa restu untuk kedua mempelai..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0D152E] border border-[#CBD5E1]/30 text-sm text-[#F8FAFC] placeholder:text-[#94A3B8]/50 focus:outline-none focus:border-[#E2E8F0] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] text-[#070B19] font-sans text-xs font-bold tracking-widest uppercase shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer mt-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Konfirmasi &amp; Ucapan</span>
              </button>
            </form>
          )}
        </div>

        {/* Guestbook Wishes Feed */}
        <div className="w-full space-y-3 max-h-[300px] overflow-y-auto pr-1">
          {wishes.map((item) => (
            <div
              key={item.id}
              className="w-full bg-[#070B19]/82 border border-[#CBD5E1]/25 rounded-2xl p-4 shadow-md text-left"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#7DD3FC] shrink-0" />
                  <span className="font-serif text-base font-semibold text-[#F8FAFC] truncate">
                    {item.name}
                  </span>
                </div>
                <span
                  className={`text-[9px] font-sans px-2 py-0.5 rounded-full font-semibold shrink-0 border ${
                    item.attendance === 'hadir'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : item.attendance === 'ragu'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                      : 'bg-rose-500/15 text-rose-300 border-rose-500/35'
                  }`}
                >
                  {item.attendance === 'hadir'
                    ? 'Hadir'
                    : item.attendance === 'ragu'
                    ? 'Masih Ragu'
                    : 'Berhalangan'}
                </span>
              </div>
              <p className="font-sans text-xs text-[#CBD5E1] leading-relaxed mb-1">
                {item.message}
              </p>
              <span className="font-sans text-[10px] text-[#94A3B8]">{item.time}</span>
            </div>
          ))}
        </div>
      </CelestialReveal>
    </section>
  );
};
