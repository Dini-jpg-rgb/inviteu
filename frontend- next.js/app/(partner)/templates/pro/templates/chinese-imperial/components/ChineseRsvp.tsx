"use client";

import React, { useState } from 'react';
import { Send, CheckCircle2, Heart } from 'lucide-react';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseRsvpProps {
  guestName?: string;
  tagline?: string;
  title?: string;
  deadline?: string;
}

interface WishEntry {
  id: string;
  name: string;
  status: 'Hadir' | 'Tidak Hadir';
  pax: number;
  message: string;
  time: string;
}

export const ChineseRsvp: React.FC<ChineseRsvpProps> = ({ guestName = '', tagline, title, deadline }) => {
  const [name, setName] = useState(guestName === 'Tamu Undangan' ? '' : guestName);
  const [attendance, setAttendance] = useState<'Hadir' | 'Tidak Hadir'>('Hadir');
  const [pax, setPax] = useState(2);
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const [wishes, setWishes] = useState<WishEntry[]>([
    {
      id: '1',
      name: 'Ko Hendra & Ci Michelle',
      status: 'Hadir',
      pax: 2,
      message:
        '恭喜新婚! Selamat menempuh hidup baru Felicya & Hito, semoga rumah tangga selalu harmonis, diberkati, dan langgeng seratus tahun (百年好合).',
      time: 'Baru saja',
    },
    {
      id: '2',
      name: 'Keluarga Wijaya Tan',
      status: 'Hadir',
      pax: 4,
      message:
        'Turut bersukacita atas hari bahagia Felicya & Hito! Sampai bertemu di acara Tea Pai dan Banquet nanti malam.',
      time: '2 jam yang lalu',
    },
  ]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setWishes([
      {
        id: Date.now().toString(),
        name: name.trim(),
        status: attendance,
        pax: attendance === 'Hadir' ? pax : 1,
        message: message.trim() || 'Selamat menempuh hidup baru! Doa terbaik menyertai selalu.',
        time: 'Baru saja',
      },
      ...wishes,
    ]);
    setSubmitted(true);
    setMessage('');
  };

  return (
    <section
      id="rsvp"
      className="relative w-full -mt-6 py-16 px-6 bg-[#4D0C0E] text-[#FAF3E8] rounded-t-[40px] border-t-2 border-[#E5C17B]/75 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="dark-cinnabar" startOffset={6} intervalMs={5000} />
      <ChineseLatticeBg opacity={0.1} tone="gold" />
      <ChineseDragonWatermark
        opacity={0.16}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[310px] h-[310px] z-0"
      />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <ChineseReveal className="text-center mb-7 flex flex-col items-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-[#F5DFB0] font-semibold uppercase mb-1.5">
            KONFIRMASI KEHADIRAN • 敬请赐复
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide">{title ?? (<>
            RSVP &amp; Ucapan Doa
          </>)}</h2>
          <ChineseDragonDivider tone="gold" size="md" className="mt-3" />
        </ChineseReveal>

        <div className="w-full bg-white/95 border border-[#E5C17B]/60 rounded-3xl p-6 text-[#1E0809] shadow-2xl mb-7">
          {submitted ? (
            <div className="py-5 text-center flex flex-col items-center">
              <div className="w-14 h-14 rounded-full bg-[#8C1616] border-2 border-[#E5C17B] flex items-center justify-center mb-3">
                <CheckCircle2 className="w-7 h-7 text-[#F5DFB0]" />
              </div>
              <h4 className="font-serif text-2xl font-bold text-[#8C1616] mb-1">
                Terima Kasih Banyak!
              </h4>
              <p className="text-xs text-[#594442] mb-4 max-w-[260px]">{deadline ?? "Konfirmasi kehadiran dan doa restu Anda untuk Felicya & Hito telah tersimpan."}</p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-5 py-2 rounded-full bg-[#FAF3E8] border border-[#8C1616]/40 text-[#8C1616] text-xs font-semibold cursor-pointer"
              >
                Kirim Konfirmasi Lain
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama Lengkap Anda"
                className="w-full px-4 py-3 rounded-2xl border border-[#D4A459]/50 bg-[#FAF3E8]/60 focus:bg-white focus:outline-none focus:border-[#8C1616] text-xs font-semibold text-[#1E0809]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                {(['Hadir', 'Tidak Hadir'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setAttendance(opt)}
                    className={`py-2.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      attendance === opt
                        ? 'bg-[#8C1616] text-white border-[#8C1616] shadow-sm'
                        : 'bg-[#FAF3E8] text-[#594442] border-[#D4A459]/50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              {attendance === 'Hadir' && (
                <div className="flex items-center justify-between px-5 py-2 rounded-2xl border border-[#D4A459]/50 bg-[#FAF3E8]/60">
                  <button
                    type="button"
                    onClick={() => setPax(Math.max(1, pax - 1))}
                    className="w-8 h-8 rounded-full text-lg font-bold text-[#8C1616] cursor-pointer"
                  >
                    −
                  </button>
                  <span className="font-serif text-base font-bold text-[#1E0809]">{pax} Tamu</span>
                  <button
                    type="button"
                    onClick={() => setPax(Math.min(6, pax + 1))}
                    className="w-8 h-8 rounded-full text-lg font-bold text-[#8C1616] cursor-pointer"
                  >
                    +
                  </button>
                </div>
              )}

              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan doa restu & ucapan hangat Anda..."
                className="w-full px-4 py-2.5 rounded-2xl border border-[#D4A459]/50 bg-[#FAF3E8]/60 focus:bg-white focus:outline-none focus:border-[#8C1616] text-xs text-[#1E0809] resize-none"
              />

              <button
                type="submit"
                className="flex items-center justify-center gap-2 w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8C1616] via-[#A81E1E] to-[#8C1616] text-white font-sans text-xs font-semibold tracking-wider border border-[#E5C17B]/65 shadow-md cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#F5DFB0]" />
                <span>Kirim Konfirmasi</span>
              </button>
            </form>
          )}
        </div>

        {/* Wishes Stream */}
        <div className="w-full">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-[#E5C17B] fill-current" />
              <h3 className="font-serif text-xl font-bold text-white">Ucapan &amp; Doa</h3>
            </div>
            <span className="px-3 py-0.5 rounded-full bg-[#3B070B]/85 border border-[#E5C17B]/55 text-[#F5DFB0] text-xs font-semibold">
              {wishes.length} Doa
            </span>
          </div>

          <div className="flex flex-col gap-3">
            {wishes.slice(0, 3).map((w) => (
              <div
                key={w.id}
                className="bg-white/95 border border-[#E5C17B]/50 rounded-2xl p-4 text-[#1E0809] shadow-lg"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div>
                    <h4 className="font-serif font-bold text-sm text-[#1E0809]">{w.name}</h4>
                    <span className="text-[10px] text-[#8C1616] font-semibold">{w.time}</span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-300">
                    {w.status} · {w.pax} pax
                  </span>
                </div>
                <p className="text-xs text-[#594442] leading-relaxed">{w.message}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
