"use client";

import React, { useState } from 'react';
import { Copy, Check, CreditCard, Package, Gift, MapPin, Phone } from 'lucide-react';
import { ParthaStarData } from '../types';
import { BalineseWaveDivider, FrangipaniIcon, BalinesePatternBg, BalineseCornerCarving } from './ParthaStarIcons';

interface ParthaStarGiftProps {
  giftAccounts: ParthaStarData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
  recipientName?: string;
  recipientPhone?: string;
  giftAddress?: string;
}

export const ParthaStarGift: React.FC<ParthaStarGiftProps> = ({
  giftAccounts,
  tagline = 'Tanda Kasih',
  title = 'Hadiah Pernikahan',
  introText = 'Doa restu Anda merupakan karunia terindah bagi kami. Namun jika ingin memberikan tanda kasih, Anda dapat menyalurkannya melalui:',
  recipientName = 'I Putu Partha & Ni Kadek Bintang (Partha & Star)',
  recipientPhone = '0812-3456-7890',
  giftAddress = 'Villa Segara Lestari, Jl. Pantai Balangan Gang Lotus No. 12, Jimbaran, Kuta Selatan, Badung - Bali 80361 (u.p. Partha & Star / 081234567890)',
}) => {
  const [activeGiftTab, setActiveGiftTab] = useState<'transfer' | 'kado'>('transfer');
  const [copiedBank, setCopiedBank] = useState<string | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopy = (text: string, bank: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(bank);
    setTimeout(() => setCopiedBank(null), 2500);
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(giftAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2500);
  };

  // Helper to format account number into spaced 4-digit groups (e.g. 7720 9841 12)
  const formatAccountNumber = (accNum: string) => {
    const clean = accNum.replace(/\s+/g, '');
    const matches = clean.match(/.{1,4}/g);
    return matches ? matches.join(' ') : clean;
  };

  return (
    <section
      id="gift"
      className="relative w-full -mt-8 pt-14 pb-32 px-4 sm:px-5 bg-gradient-to-b from-[#07131e] via-[#091b2c] to-[#07131e] text-white overflow-hidden rounded-t-[46px] sm:rounded-t-[50px] border-t-2 border-[#c5a059] shadow-[0_-16px_40px_rgba(0,0,0,0.85)] z-20"
    >
      <BalinesePatternBg opacity={0.09} />
      <BalineseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <BalineseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />

      {/* Subtle Left Side Balinese Floral Accent */}
      <div className="absolute -left-6 bottom-8 w-28 h-48 pointer-events-none z-0 opacity-45 animate-branch-left">
        <img src="/assets/partha-star/balinese-side-branch.png" alt="" className="w-full h-full object-contain" />
      </div>

      {/* Floating Frangipani Petals */}
      <div className="absolute top-10 right-6 w-8 h-8 opacity-75 animate-petal-drift-2 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>
      <div className="absolute bottom-16 left-5 w-7 h-7 opacity-60 animate-petal-drift-1 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center">
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-2 shadow-sm">
          <span>{tagline}</span>
        </div>

        {/* Section Title */}
        <h2 className="font-serif text-3xl sm:text-4xl text-center text-white font-normal tracking-wide drop-shadow-md mb-2">
          {title}
        </h2>

        <div className="my-2 w-full max-w-[200px]">
          <BalineseWaveDivider className="w-full h-4 text-[#cfa866]" />
        </div>

        <p className="font-sans text-xs text-center text-[#fbf8f3]/80 leading-relaxed max-w-[310px] mb-6">
          {introText}
        </p>

        {/* Segmented Tab Switcher: Transfer Bank vs Kirim Kado */}
        <div className="w-full max-w-[340px] p-1 rounded-full bg-[#07131e]/90 border border-[#cfa866]/35 backdrop-blur-md flex items-center justify-between mb-8 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveGiftTab('transfer')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
              activeGiftTab === 'transfer'
                ? 'bg-gradient-to-r from-[#cfa866] via-[#dfb658] to-[#f4cf68] text-[#07131e] shadow-md'
                : 'text-[#fbf8f3]/70 hover:text-[#f4cf68]'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Transfer Bank</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveGiftTab('kado')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all duration-300 cursor-pointer ${
              activeGiftTab === 'kado'
                ? 'bg-gradient-to-r from-[#cfa866] via-[#dfb658] to-[#f4cf68] text-[#07131e] shadow-md'
                : 'text-[#fbf8f3]/70 hover:text-[#f4cf68]'
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {/* ================= OPTION 1: TRANSFER BANK ================= */}
        {activeGiftTab === 'transfer' && (
          <div className="w-full space-y-4 animate-in fade-in duration-300">
            {giftAccounts.map((acc, idx) => {
              const isCopied = copiedBank === acc.bank;
              const isBca = acc.bank.toUpperCase().includes('BCA');

              return (
                <div
                  key={idx}
                  className="relative w-full rounded-[24px] p-5 shadow-2xl overflow-hidden border border-[#cfa866]/40 bg-gradient-to-br from-[#0d253c] via-[#091b2c] to-[#05111c] text-left transition-all duration-300 hover:border-[#cfa866]/70"
                >
                  {/* Subtle Geometric Background Watermark */}
                  <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full border border-[#cfa866]/10 pointer-events-none" />
                  <div className="absolute -right-14 -bottom-14 w-52 h-52 rounded-full border border-[#cfa866]/5 pointer-events-none" />

                  {/* Card Top Row: Bank Info & EMV Chip */}
                  <div className="flex items-center justify-between mb-4">
                    {/* Bank Brand */}
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center border shadow-inner ${
                          isBca
                            ? 'bg-blue-600/30 border-blue-400/40 text-blue-200'
                            : 'bg-amber-600/30 border-amber-400/40 text-amber-200'
                        }`}
                      >
                        <CreditCard className="w-5 h-5 text-[#f4cf68]" />
                      </div>
                      <div>
                        <span className="font-serif text-lg font-bold tracking-wider text-white">
                          {isBca ? 'BCA' : 'Bank Mandiri'}
                        </span>
                        <span className="block font-sans text-[9px] text-[#f4cf68]/80 tracking-wider uppercase font-medium">
                          {isBca ? 'Bank Central Asia' : 'Terdepan, Terpercaya'}
                        </span>
                      </div>
                    </div>

                    {/* Metallic EMV Chip + Contactless Wave Icon */}
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-[#f4cf68]/70 rotate-90"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10" />
                        <path d="M8 5a10.3 10.3 0 0 1 2.5 7 10.3 10.3 0 0 1-2.5 7" />
                        <path d="M4 8a5.3 5.3 0 0 1 1 4 5.3 5.3 0 0 1-1 4" />
                      </svg>

                      {/* Realistic Gold EMV Chip */}
                      <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#ffd787] via-[#e2b755] to-[#c5942b] p-[1.5px] shadow-md">
                        <div className="w-full h-full rounded-[4px] border border-[#ffe099]/70 bg-gradient-to-br from-[#eec260] to-[#b3831b] flex items-center justify-center relative">
                          <div className="w-4 h-3 border border-[#78540c]/40 rounded-xs bg-[#dfb14b]/40 flex items-center justify-center">
                            <div className="w-2 h-1.5 border-t border-b border-[#78540c]/30" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Spaced Monospace Account Number */}
                  <div className="py-2.5">
                    <div className="font-mono text-xl sm:text-[22px] font-bold tracking-[0.16em] text-[#f4cf68] drop-shadow-sm select-all">
                      {formatAccountNumber(acc.accountNumber)}
                    </div>
                  </div>

                  {/* Cardholder Row */}
                  <div className="flex items-end justify-between mb-4">
                    <div>
                      <p className="font-sans text-[9px] uppercase tracking-widest text-[#fbf8f3]/60 mb-0.5">
                        Nama Pemilik Rekening
                      </p>
                      <p className="font-sans text-xs sm:text-[13px] font-semibold text-white tracking-wide">
                        {acc.accountHolder}
                      </p>
                    </div>
                    <span className="font-sans text-[10px] uppercase font-bold tracking-widest text-[#f4cf68]/90 px-2 py-0.5 rounded bg-[#f4cf68]/15 border border-[#f4cf68]/30">
                      DEBIT
                    </span>
                  </div>

                  {/* Interactive Copy Button */}
                  <button
                    onClick={() => handleCopy(acc.accountNumber, acc.bank)}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all duration-300 shadow-md active:scale-95 cursor-pointer ${
                      isCopied
                        ? 'bg-emerald-600 text-white border border-emerald-400'
                        : 'bg-[#07131e]/90 hover:bg-[#cfa866] text-[#f4cf68] hover:text-[#07131e] border border-[#cfa866]/40'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4 text-white" />
                        <span>Nomor Rekening Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Nomor Rekening</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= OPTION 2: KIRIM KADO FISIK ================= */}
        {activeGiftTab === 'kado' && (
          <div className="w-full animate-in fade-in duration-300">
            <div className="relative w-full rounded-[24px] p-6 shadow-2xl overflow-hidden border border-[#cfa866]/40 bg-gradient-to-br from-[#0d253c] via-[#091b2c] to-[#05111c] text-left transition-all duration-300">
              {/* Subtle Geometric Background Watermark */}
              <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full border border-[#cfa866]/10 pointer-events-none" />
              <div className="absolute -right-14 -bottom-14 w-52 h-52 rounded-full border border-[#cfa866]/5 pointer-events-none" />

              {/* Card Top Row: Package Brand */}
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-600/30 border border-amber-400/40 flex items-center justify-center text-[#f4cf68] shadow-inner">
                    <Package className="w-5 h-5 text-[#f4cf68]" />
                  </div>
                  <div>
                    <span className="font-serif text-lg font-bold tracking-wider text-white">
                      Kirim Kado Fisik
                    </span>
                    <span className="block font-sans text-[9px] text-[#f4cf68]/80 tracking-wider uppercase font-medium">
                      Alamat Parcel & Bingkisan
                    </span>
                  </div>
                </div>

                <div className="px-2.5 py-1 rounded-full bg-[#f4cf68]/10 border border-[#f4cf68]/30 text-[#f4cf68] font-sans text-[10px] font-bold tracking-widest uppercase">
                  PARCEL
                </div>
              </div>

              {/* Recipient Details Box */}
              <div className="space-y-3.5 mb-5 p-4 rounded-xl bg-[#07131e]/70 border border-[#cfa866]/20">
                {/* Penerima */}
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-wider text-[#f4cf68] font-medium mb-0.5">
                    Nama Penerima:
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-semibold text-white tracking-wide">
                    {recipientName}
                  </p>
                </div>

                {/* Telepon */}
                <div className="flex items-center gap-2 text-xs text-[#fbf8f3]/90">
                  <Phone className="w-3.5 h-3.5 text-[#cfa866]" />
                  <span className="font-mono text-xs text-[#f4cf68] font-medium">{recipientPhone}</span>
                </div>

                {/* Alamat */}
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#cfa866]" />
                    <p className="font-sans text-[10px] uppercase tracking-wider text-[#f4cf68] font-medium">
                      Alamat Tujuan:
                    </p>
                  </div>
                  <p className="font-sans text-xs text-[#fbf8f3]/90 leading-relaxed pl-5">
                    Villa Segara Lestari, Jl. Pantai Balangan Gang Lotus No. 12, Jimbaran, Kuta Selatan, Badung - Bali 80361
                  </p>
                </div>
              </div>

              {/* Copy Address Button */}
              <button
                onClick={handleCopyAddress}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all duration-300 shadow-md active:scale-95 cursor-pointer mb-3 ${
                  copiedAddress
                    ? 'bg-emerald-600 text-white border border-emerald-400'
                    : 'bg-[#07131e]/90 hover:bg-[#cfa866] text-[#f4cf68] hover:text-[#07131e] border border-[#cfa866]/40'
                }`}
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Alamat Lengkap Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Salin Alamat Pengiriman</span>
                  </>
                )}
              </button>

              {/* Note for Sender */}
              <p className="font-sans text-[10.5px] text-center text-[#fbf8f3]/70 italic leading-relaxed">
                *Mohon konfirmasikan nomor resi pengiriman melalui WhatsApp agar kami dapat menyambut kado Anda dengan baik.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
