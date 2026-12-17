"use client";

import React, { useState } from 'react';
import { Copy, Check, CreditCard, Gift, MapPin, Wifi } from 'lucide-react';
import { ChineseImperialData } from '../types';
import {
  ChineseSlidingBackdrop,
  ChineseLatticeBg,
  ChineseLatticeCorner,
  ChineseDragonDivider,
  ChineseDragonWatermark,
} from './ChineseOrnaments';
import { ChineseReveal } from './ChineseReveal';

interface ChineseGiftProps {
  accounts: ChineseImperialData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
}

export const ChineseGift: React.FC<ChineseGiftProps> = ({ accounts, tagline, title, introText }) => {
  const [activeTab, setActiveTab] = useState<'angpao' | 'kado'>('angpao');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (val: string, key: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const kadoAddr =
    'Jl. Melati No. 10, Kebayoran Baru, Jakarta Selatan 12110 (Penerima: Felicya & Hito - 0812-3456-7890)';

  return (
    <section
      id="gift"
      className="relative w-full -mt-6 py-16 px-6 bg-[#4D0C0E] text-[#FAF3E8] rounded-t-[40px] border-t-2 border-[#E5C17B]/75 shadow-[0_-16px_40px_rgba(0,0,0,0.65)] z-20 overflow-hidden"
    >
      <ChineseSlidingBackdrop tone="dark-cinnabar" startOffset={1} intervalMs={4900} />
      <ChineseLatticeBg opacity={0.1} tone="gold" />
      <ChineseDragonWatermark
        opacity={0.18}
        className="absolute -top-6 left-1/2 -translate-x-1/2 w-[310px] h-[310px] z-0"
      />
      <ChineseLatticeCorner position="top-left" tone="gold" className="absolute top-6 left-4 opacity-65" />
      <ChineseLatticeCorner position="top-right" tone="gold" className="absolute top-6 right-4 opacity-65" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <ChineseReveal className="text-center mb-6 flex flex-col items-center">
          <p className="font-sans text-[10px] tracking-[0.3em] text-[#F5DFB0] font-semibold uppercase mb-1.5">
            ANGPAO DIGITAL • 红包礼金
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF3E8] font-normal tracking-wide">{title ?? (<>
            Angpao &amp; Tanda Kasih
          </>)}</h2>
          <ChineseDragonDivider tone="gold" size="md" className="my-3" />
          <p className="font-sans text-xs text-[#FAF3E8]/85 max-w-[310px] leading-relaxed">
            Kehadiran serta doa restu Anda adalah kado terindah bagi kami. Apabila berkenan memberikan Angpao Digital atau kado fisik, dapat melalui:
          </p>
        </ChineseReveal>

        {/* Tab Toggle */}
        <div
          className="grid grid-cols-2 gap-2 w-full p-1.5 rounded-2xl border border-[#E5C17B]/50 backdrop-blur-md mb-6"
          style={{ backgroundColor: 'rgba(54, 6, 10, 0.78)' }}
        >
          <button
            type="button"
            onClick={() => setActiveTab('angpao')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'angpao'
                ? 'bg-gradient-to-r from-[#A8181D] to-[#C21E26] text-white border border-[#E5C17B]/70 shadow-md'
                : 'text-[#F5DFB0]/75 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-[#F5DFB0]" />
            <span>Angpao Digital</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('kado')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'kado'
                ? 'bg-gradient-to-r from-[#A8181D] to-[#C21E26] text-white border border-[#E5C17B]/70 shadow-md'
                : 'text-[#F5DFB0]/75 hover:text-white'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-[#F5DFB0]" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {activeTab === 'angpao' ? (
          <div className="w-full flex flex-col gap-5">
            {accounts.map((acc, idx) => (
              <div key={acc.bank} className="flex flex-col gap-2.5">
                {/* Imperial Angpao-Style Platinum Debit Card */}
                <div
                  className="relative w-full aspect-[16/9.5] rounded-3xl p-6 border border-[#E5C17B]/75 shadow-2xl flex flex-col justify-between overflow-hidden"
                  style={{
                    background:
                      idx === 0
                        ? 'linear-gradient(135deg, #9E141B 0%, #5C0A10 52%, #2B0407 100%)'
                        : 'linear-gradient(135deg, #7A1016 0%, #3E070B 52%, #5C3D12 100%)',
                  }}
                >
                  {idx === 0 ? (
                    <img
                      src="/assets/chinese-imperial/chinese-dragon-halo.png"
                      alt=""
                      aria-hidden="true"
                      className="absolute -right-5 -bottom-7 w-44 h-44 object-contain opacity-35 pointer-events-none select-none"
                    />
                  ) : (
                    <>
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 font-serif text-7xl font-bold text-[#E5C17B]/12 pointer-events-none select-none">
                        囍
                      </div>
                      <img
                        src="/assets/chinese-imperial/chinese-dragon-divider.png"
                        alt=""
                        aria-hidden="true"
                        className="absolute right-3 bottom-3 w-44 h-auto object-contain opacity-35 pointer-events-none select-none"
                      />
                    </>
                  )}

                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xl tracking-widest text-[#FAF3E8]">
                        {acc.bank.toUpperCase()}
                      </span>
                      <span className="text-[10px] tracking-widest uppercase font-semibold text-[#E5C17B] border-l border-[#E5C17B]/45 pl-2">
                        {idx === 0 ? 'Imperial Dragon' : 'Royal Gold'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Wifi className="w-4 h-4 text-[#F5DFB0]/80 rotate-90" />
                      <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#F5DFB0] via-[#D4A459] to-[#9E732F] border border-[#FFF5D6]" />
                    </div>
                  </div>

                  <p className="font-mono text-2xl font-bold tracking-[0.14em] text-[#FAF3E8] relative z-10 select-all">
                    {acc.accountNumber.replace(/(\d{4})(?=\d)/g, '$1 ')}
                  </p>

                  <div className="flex items-end justify-between relative z-10">
                    <div>
                      <span className="text-[9px] tracking-widest uppercase text-[#E5C17B] block">
                        Penerima Angpao
                      </span>
                      <p className="font-sans text-xs tracking-wider uppercase font-bold text-white">
                        {acc.accountHolder}
                      </p>
                    </div>
                    <span className="font-serif text-sm text-[#E5C17B] font-bold">红包</span>
                  </div>
                </div>

                <button
                  onClick={() => handleCopy(acc.accountNumber, acc.bank)}
                  className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-2xl border border-[#E5C17B]/60 text-white text-xs font-semibold tracking-wider shadow-md cursor-pointer active:scale-95 transition-all"
                  style={{ backgroundColor: 'rgba(54, 6, 10, 0.84)' }}
                >
                  {copiedKey === acc.bank ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-300" />
                      <span className="text-emerald-200">No. Rekening {acc.bank} Disalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#F5DFB0]" />
                      <span>Salin No. Rekening {acc.bank}</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div
            className="w-full rounded-3xl p-6 border border-[#E5C17B]/65 text-center flex flex-col items-center shadow-2xl"
            style={{ backgroundColor: 'rgba(54, 6, 10, 0.85)' }}
          >
            <div className="w-13 h-13 rounded-full bg-[#8C1616] border-2 border-[#E5C17B] flex items-center justify-center mb-3">
              <Gift className="w-6 h-6 text-[#F5DFB0]" />
            </div>
            <h4 className="font-serif text-xl font-bold text-[#F5DFB0] mb-1">Kirim Kado Fisik</h4>
            <p className="text-xs text-white/90 font-semibold mb-3">{introText ?? "Penerima: Felicya & Hito (0812-3456-7890)"}</p>
            <div className="flex items-start gap-2 text-xs text-white/85 bg-black/35 p-3.5 rounded-2xl border border-[#E5C17B]/25 mb-5 text-left">
              <MapPin className="w-4 h-4 text-[#E5C17B] shrink-0 mt-0.5" />
              <span>Jl. Melati No. 10, Kebayoran Baru, Jakarta Selatan 12110</span>
            </div>
            <button
              onClick={() => handleCopy(kadoAddr, 'addr')}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl bg-gradient-to-r from-[#8C1616] to-[#A81E1E] border border-[#E5C17B]/60 text-white text-xs font-semibold cursor-pointer"
            >
              {copiedKey === 'addr' ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Alamat Berhasil Disalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#F5DFB0]" />
                  <span>Salin Alamat Pengiriman</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
