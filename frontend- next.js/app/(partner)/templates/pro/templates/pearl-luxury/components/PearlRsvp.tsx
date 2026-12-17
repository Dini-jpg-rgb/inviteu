"use client";

import React, { useState } from 'react';
import { CheckCircle2, Users, Send, MessageSquareHeart } from 'lucide-react';
import {
  PearlBotanical,
  PearlDove,
  PearlStationeryBg,
  PearlCornerFiligree,
  PearlDivider,
} from './PearlOrnaments';

interface PearlRsvpProps {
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
      'Selamat menempuh hidup baru bro Hito dan Feli! Langgeng terus selamanya dan penuh sukacita.',
    time: '3 jam lalu',
  },
  {
    id: '3',
    name: 'Mieke Amalia',
    attendance: 'hadir',
    message:
      'Semoga pernikahan kalian senantiasa dipenuhi kasih, damai sejahtera, dan menjadi berkat bagi sekitar.',
    time: '5 jam lalu',
  },
];

export const PearlRsvp: React.FC<PearlRsvpProps> = ({ guestName = '', tagline, title, deadline }) => {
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
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#FAF7F2] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20"
    >
      <PearlStationeryBg opacity={0.14} />
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="left" size="md" opacity={0.22} className="absolute -left-6 top-20" />
      <PearlBotanical variant="right" size="sm" opacity={0.22} className="absolute -right-5 bottom-16" />
      <PearlDove size="sm" variant="fly-right" pose="olive" className="absolute top-11 right-5" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/85 text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "RSVP & GUESTBOOK"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide text-center mb-2">{title ?? (<>
          Konfirmasi &amp; Ucapan
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#6E6459] text-center max-w-[295px] mb-8">
          Mohon konfirmasi kehadiran serta tuliskan doa restu hangat bagi kami berdua.
        </p>

        {/* RSVP Form Card */}
        <div className="w-full bg-white/92 border border-[#B89352]/35 rounded-[32px] p-6 shadow-[0_12px_32px_rgba(44,38,33,0.06)] mb-7">
          {isSubmitted ? (
            <div className="py-6 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#FAF7F2] border border-[#B89352]/40 flex items-center justify-center text-[#9A783D] mb-4">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="font-serif text-2xl text-[#2C2621] font-semibold mb-2">
                Terima Kasih, {name}
              </h3>
              <p className="font-sans text-xs text-[#6E6459] leading-relaxed mb-6 max-w-[260px]">{deadline ?? "Konfirmasi kehadiran & doa restu Anda telah kami catat. Kami sangat menantikan kehadiran Anda."}</p>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="px-5 py-2 rounded-full border border-[#B89352]/45 text-[#9A783D] font-sans text-xs font-semibold hover:bg-[#FAF7F2] transition-all cursor-pointer"
              >
                Tulis Ucapan / Ubah Konfirmasi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E6459] mb-1.5 text-left">
                  Nama Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Masukkan nama Anda"
                  className="w-full px-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#B89352]/30 text-sm text-[#2C2621] placeholder:text-[#6E6459]/50 focus:outline-none focus:border-[#B89352]"
                />
              </div>

              <div>
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E6459] mb-1.5 text-left">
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
                          ? 'bg-[#B89352] border-[#B89352] text-white shadow-sm'
                          : 'bg-[#FAF7F2] border-[#B89352]/30 text-[#6E6459] hover:border-[#B89352]/65'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {attendance === 'hadir' && (
                <div>
                  <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E6459] mb-1.5 text-left">
                    Jumlah Tamu
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-[#B89352] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <select
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#FAF7F2] border border-[#B89352]/30 text-sm text-[#2C2621] focus:outline-none focus:border-[#B89352]"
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
                <label className="block font-sans text-[11px] font-semibold tracking-wider uppercase text-[#6E6459] mb-1.5 text-left">
                  Doa &amp; Ucapan
                </label>
                <textarea
                  rows={3}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Tuliskan doa restu untuk kedua mempelai..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F2] border border-[#B89352]/30 text-sm text-[#2C2621] placeholder:text-[#6E6459]/50 focus:outline-none focus:border-[#B89352] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] text-white font-sans text-xs font-semibold tracking-widest uppercase shadow-[0_8px_22px_rgba(184,147,82,0.3)] hover:brightness-105 active:scale-95 transition-all cursor-pointer mt-2"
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
              className="w-full bg-white/88 border border-[#B89352]/25 rounded-2xl p-4 shadow-xs text-left"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#B89352] shrink-0" />
                  <span className="font-serif text-base font-semibold text-[#2C2621] truncate">
                    {item.name}
                  </span>
                </div>
                <span
                  className={`text-[9px] font-sans px-2 py-0.5 rounded-full font-semibold shrink-0 border ${
                    item.attendance === 'hadir'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : item.attendance === 'ragu'
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {item.attendance === 'hadir'
                    ? 'Hadir'
                    : item.attendance === 'ragu'
                    ? 'Masih Ragu'
                    : 'Berhalangan'}
                </span>
              </div>
              <p className="font-sans text-xs text-[#6E6459] leading-relaxed mb-1">
                {item.message}
              </p>
              <span className="font-sans text-[10px] text-[#9A783D]/75">{item.time}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
