"use client";

import React, { useState, useEffect } from 'react';
import { Copy, Check, Gift, CreditCard, MapPin, Wifi } from 'lucide-react';

const BACKGROUND_PHOTOS = [
  '/assets/dea-juna/couple-bg-1.jpg',
  '/assets/dea-juna/couple-bg-2.jpg',
  '/assets/dea-juna/couple-bg-3.jpg',
  '/assets/dea-juna/gallery-4.png',
  '/assets/dea-juna/gallery-5.png',
];

interface DeaJunaGiftProps {
  tagline?: string;
  title?: string;
  introText?: string;
  accounts?: Array<{ bank?: string; bankName?: string; accountNumber?: string; accountHolder?: string; accountName?: string }>;
  recipientName?: string;
  recipientPhone?: string;
  giftAddress?: string;
}

export const DeaJunaGift: React.FC<DeaJunaGiftProps> = ({
  tagline = 'Tanda Kasih',
  title = 'Hadiah Pernikahan',
  introText = 'Doa restu Anda merupakan karunia terindah bagi kami. Namun jika Anda bermaksud memberikan tanda kasih, dapat melalui:',
  accounts,
  giftAddress,
}) => {
  const acc1Bank = accounts?.[0]?.bank ?? accounts?.[0]?.bankName ?? 'BCA';
  const acc1Num = accounts?.[0]?.accountNumber ?? '1234 5678 9012';
  const acc1Holder = accounts?.[0]?.accountHolder ?? accounts?.[0]?.accountName ?? 'Felicya Angelista';
  const acc2Bank = accounts?.[1]?.bank ?? accounts?.[1]?.bankName ?? 'MANDIRI';
  const acc2Num = accounts?.[1]?.accountNumber ?? '8765 4321 0987';
  const acc2Holder = accounts?.[1]?.accountHolder ?? accounts?.[1]?.accountName ?? 'Immanuel Caesar Hito';
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'transfer' | 'kado'>('transfer');

  // Background slideshow timer (every 4.5s)
  const [currentBgIdx, setCurrentBgIdx] = useState(0);
  useEffect(() => {
    const bgTimer = setInterval(() => {
      setCurrentBgIdx((prev) => (prev + 1) % BACKGROUND_PHOTOS.length);
    }, 4500);
    return () => clearInterval(bgTimer);
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => {
      setCopiedKey(null);
    }, 2500);
  };

  const addressText = giftAddress ?? 'Jl. Melati No. 10, RT 02/RW 05, Kebayoran Baru, Jakarta Selatan 12110 (Penerima: Felicya & Hito - 081234567890)';

  return (
    <section className="relative w-full py-16 px-6 text-white rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.7)] border-t-2 border-[#c6a36a]/80 z-20 overflow-hidden">
      
      {/* 1. Auto-sliding Prewedding Background (Dark Theme like Section 3, 6, 7) */}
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
        <div className="text-center mb-6 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#e3cfa0] font-semibold uppercase mb-1.5 drop-shadow-sm">
            {tagline}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">{title}</h2>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#e3cfa0] shadow-sm" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>

          <p className="font-sans text-xs text-white/85 max-w-[310px] text-center leading-relaxed mt-1">
            {introText}
          </p>
        </div>

        {/* Tab Toggle: Transfer Bank vs Kirim Kado Fisik */}
        <div className="grid grid-cols-2 gap-2 w-full p-1.5 rounded-2xl bg-black/45 backdrop-blur-md border border-[#c6a36a]/40 mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'transfer'
                ? 'bg-gradient-to-r from-[#8e1220] to-[#a31427] text-white shadow-[0_4px_12px_rgba(142,18,32,0.4)] border border-[#e3cfa0]/50'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 text-[#e3cfa0]" />
            <span>Transfer Bank</span>
          </button>
          
          <button
            type="button"
            onClick={() => setActiveTab('kado')}
            className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'kado'
                ? 'bg-gradient-to-r from-[#8e1220] to-[#a31427] text-white shadow-[0_4px_12px_rgba(142,18,32,0.4)] border border-[#e3cfa0]/50'
                : 'text-white/70 hover:text-white hover:bg-white/10'
            }`}
          >
            <Gift className="w-3.5 h-3.5 text-[#e3cfa0]" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {/* ========================================================
            TAB 1: BLACK-GOLD PLATINUM BANK CARDS (BCA & MANDIRI)
        ======================================================== */}
        {activeTab === 'transfer' && (
          <div className="w-full flex flex-col gap-6 animate-fadeIn">
            
            {/* 1. Bank BCA - Black & Gold Platinum Card */}
            <div className="flex flex-col gap-2.5">
              <div className="relative w-full aspect-[16/9.5] rounded-3xl p-6 shadow-[0_14px_35px_rgba(0,0,0,0.7)] border border-[#c6a36a]/60 bg-gradient-to-br from-[#1c1815] via-[#120e0d] to-[#29171b] text-white flex flex-col justify-between overflow-hidden group">
                {/* Radial Gold Sheen Overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,163,106,0.22),transparent_65%)] pointer-events-none" />
                {/* Inner Delicate Gold Hairline */}
                <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/25 pointer-events-none" />

                {/* Top Row: Bank Badge & Golden EMV Chip */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-xl tracking-widest text-[#fdfaf5] drop-shadow-sm">
                      {acc1Bank}
                    </span>
                    <span className="text-[10px] tracking-widest uppercase font-semibold text-[#c6a36a] border-l border-[#c6a36a]/40 pl-2">
                      Platinum
                    </span>
                  </div>

                  {/* Golden EMV Chip & Contactless Wave */}
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-[#e3cfa0]/80 rotate-90" />
                    <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#f2dd9b] via-[#d4af37] to-[#9c7827] border border-[#fff2b2] shadow-sm flex items-center justify-center p-0.5">
                      <div className="w-full h-full border border-black/25 rounded-xs grid grid-cols-2 gap-0.5 opacity-60">
                        <div className="border-r border-b border-black/30" />
                        <div className="border-b border-black/30" />
                        <div className="border-r border-black/30" />
                        <div />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Middle Row: Embossed Account Number */}
                <div className="relative z-10 my-1">
                  <p className="font-mono text-2xl sm:text-[26px] font-bold tracking-[0.16em] text-[#fdfaf5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] select-all">
                    {acc1Num}
                  </p>
                </div>

                {/* Bottom Row: Cardholder Name */}
                <div className="flex items-end justify-between relative z-10">
                  <div>
                    <span className="text-[9px] tracking-widest uppercase text-[#c6a36a] block">
                      Card Holder
                    </span>
                    <p className="font-sans text-xs tracking-wider uppercase font-bold text-white drop-shadow-xs">
                      {acc1Holder}
                    </p>
                  </div>
                  <CreditCard className="w-5 h-5 text-[#c6a36a]/80" />
                </div>
              </div>

              {/* Copy BCA Button */}
              <button
                onClick={() => handleCopy('123456789012', 'bca')}
                className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-2xl bg-black/50 hover:bg-black/70 backdrop-blur-md border border-[#c6a36a]/50 text-white font-sans text-xs font-semibold tracking-wider shadow-md transition-all cursor-pointer active:scale-98"
              >
                {copiedKey === 'bca' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">Nomor Rekening BCA Berhasil Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#e3cfa0]" />
                    <span>Salin No. Rekening BCA</span>
                  </>
                )}
              </button>
            </div>

            {/* 2. Bank MANDIRI - Black & Gold Platinum Card */}
            <div className="flex flex-col gap-2.5">
              <div className="relative w-full aspect-[16/9.5] rounded-3xl p-6 shadow-[0_14px_35px_rgba(0,0,0,0.7)] border border-[#c6a36a]/60 bg-gradient-to-br from-[#1c1815] via-[#120e0d] to-[#29171b] text-white flex flex-col justify-between overflow-hidden group">
                {/* Radial Gold Sheen Overlay */}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(198,163,106,0.22),transparent_65%)] pointer-events-none" />
                {/* Inner Delicate Gold Hairline */}
                <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/25 pointer-events-none" />

                {/* Top Row: Bank Badge & Golden EMV Chip */}
                <div className="flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-xl tracking-widest text-[#fdfaf5] drop-shadow-sm">
                      {acc2Bank}
                    </span>
                    <span className="text-[10px] tracking-widest uppercase font-semibold text-[#c6a36a] border-l border-[#c6a36a]/40 pl-2">
                      Priority
                    </span>
                  </div>

                  {/* Golden EMV Chip & Contactless Wave */}
                  <div className="flex items-center gap-2">
                    <Wifi className="w-4 h-4 text-[#e3cfa0]/80 rotate-90" />
                    <div className="w-10 h-7 rounded-md bg-gradient-to-br from-[#f2dd9b] via-[#d4af37] to-[#9c7827] border border-[#fff2b2] shadow-sm flex items-center justify-center p-0.5">
                      <div className="w-full h-full border border-black/25 rounded-xs grid grid-cols-2 gap-0.5 opacity-60">
                        <div className="border-r border-b border-black/30" />
                        <div className="border-b border-black/30" />
                        <div className="border-r border-black/30" />
                        <div />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Middle Row: Embossed Account Number */}
                <div className="relative z-10 my-1">
                  <p className="font-mono text-2xl sm:text-[26px] font-bold tracking-[0.16em] text-[#fdfaf5] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] select-all">
                    {acc2Num}
                  </p>
                </div>

                {/* Bottom Row: Cardholder Name */}
                <div className="flex items-end justify-between relative z-10">
                  <div>
                    <span className="text-[9px] tracking-widest uppercase text-[#c6a36a] block">
                      Card Holder
                    </span>
                    <p className="font-sans text-xs tracking-wider uppercase font-bold text-white drop-shadow-xs">
                      {acc2Holder}
                    </p>
                  </div>
                  <CreditCard className="w-5 h-5 text-[#c6a36a]/80" />
                </div>
              </div>

              {/* Copy Mandiri Button */}
              <button
                onClick={() => handleCopy('876543210987', 'mandiri')}
                className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-2xl bg-black/50 hover:bg-black/70 backdrop-blur-md border border-[#c6a36a]/50 text-white font-sans text-xs font-semibold tracking-wider shadow-md transition-all cursor-pointer active:scale-98"
              >
                {copiedKey === 'mandiri' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">Nomor Rekening Mandiri Berhasil Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#e3cfa0]" />
                    <span>Salin No. Rekening Mandiri</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB 2: PHYSICAL GIFT PARCEL CARD
        ======================================================== */}
        {activeTab === 'kado' && (
          <div className="w-full flex flex-col gap-3 animate-fadeIn">
            <div className="relative w-full rounded-3xl p-6 sm:p-7 shadow-[0_14px_35px_rgba(0,0,0,0.7)] border border-[#c6a36a]/60 bg-gradient-to-br from-[#1c1815] via-[#120e0d] to-[#29171b] text-white flex flex-col items-center text-center overflow-hidden">
              {/* Inner Delicate Gold Hairline */}
              <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/25 pointer-events-none" />

              {/* Gift Icon Medallion */}
              <div className="w-13 h-13 rounded-full bg-gradient-to-br from-[#8e1220] to-[#ad1529] border-2 border-[#e3cfa0] text-[#fdfaf5] flex items-center justify-center mb-3 shadow-[0_4px_14px_rgba(142,18,32,0.4)] relative z-10">
                <Gift className="w-6 h-6 text-[#fdfaf5]" />
              </div>

              <h4 className="font-serif text-xl font-bold text-[#e3cfa0] mb-1.5 relative z-10 drop-shadow">
                Kirim Kado Fisik
              </h4>
              <p className="text-xs text-white/95 font-semibold mb-3 relative z-10">{introText ?? "Penerima: Felicya & Hito (0812-3456-7890)"}</p>

              <div className="flex items-start gap-2 text-xs text-white/85 max-w-[280px] leading-relaxed mb-5 relative z-10 bg-black/40 p-3.5 rounded-2xl border border-white/10">
                <MapPin className="w-4 h-4 text-[#e3cfa0] shrink-0 mt-0.5" />
                <span>
                  Jl. Melati No. 10, RT 02/RW 05, Kebayoran Baru, Jakarta Selatan 12110
                </span>
              </div>

              <button
                onClick={() => handleCopy(addressText, 'address')}
                className="flex items-center justify-center gap-2 w-full py-3 px-5 rounded-2xl bg-gradient-to-r from-[#8e1220] via-[#a31427] to-[#8e1220] hover:brightness-110 active:scale-98 text-white font-sans text-xs font-semibold tracking-wider shadow-[0_4px_16px_rgba(142,18,32,0.3)] transition-all cursor-pointer border border-[#c6a36a]/50 relative z-10"
              >
                {copiedKey === 'address' ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-300 font-bold">Alamat Pengiriman Berhasil Disalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#e3cfa0]" />
                    <span>Salin Alamat Lengkap</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};