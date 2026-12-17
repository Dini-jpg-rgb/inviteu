"use client";

import React, { useState } from 'react';
import { Gift, Copy, Check, CreditCard, Package, MapPin, Phone } from 'lucide-react';
import { PearlLuxuryData } from '../types';
import {
  PearlBotanical,
  PearlStationeryBg,
  PearlCornerFiligree,
  PearlDivider,
} from './PearlOrnaments';

interface PearlGiftProps {
  accounts: PearlLuxuryData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
}

export const PearlGift: React.FC<PearlGiftProps> = ({ accounts, tagline, title, introText }) => {
  const [activeTab, setActiveTab] = useState<'transfer' | 'kado'>('transfer');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const recipientName = 'Immanuel Caesar Hito & Felicya Angelista';
  const recipientPhone = '0812-3456-7890';
  const giftAddress =
    'The Residence at SCBD, Tower A Penthouse 18, Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan 12190 (u.p. Hito & Felicya / 081234567890)';

  const handleCopy = (accountNumber: string, idx: number) => {
    navigator.clipboard.writeText(accountNumber);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2400);
  };

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(giftAddress);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 2400);
  };

  const formatAccountNumber = (accNum: string) => {
    const clean = accNum.replace(/\s+/g, '');
    const matches = clean.match(/.{1,4}/g);
    return matches ? matches.join(' ') : clean;
  };

  return (
    <section
      id="gift"
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#FAF7F2] text-[#2C2621] overflow-hidden rounded-t-[44px] border-t border-[#B89352]/40 shadow-[0_-12px_32px_rgba(44,38,33,0.06)] z-20 text-center"
    >
      <PearlStationeryBg opacity={0.14} />
      <PearlCornerFiligree position="top-left" className="absolute top-6 left-4 z-10 opacity-75" />
      <PearlCornerFiligree position="top-right" className="absolute top-6 right-4 z-10 opacity-75" />
      <PearlBotanical variant="left" size="md" opacity={0.22} className="absolute -left-6 top-20" />
      <PearlBotanical variant="right" size="sm" opacity={0.22} className="absolute -right-5 bottom-16" />

      <div className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#B89352]/35 bg-white/85 text-[#9A783D] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-xs">
          <span>{tagline ?? "WEDDING GIFT"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#2C2621] font-normal tracking-wide mb-2">{title ?? (<>
          Tanda Kasih
        </>)}</h2>

        <PearlDivider className="mb-3" />

        <p className="font-sans text-xs text-[#6E6459] leading-relaxed max-w-[300px] mb-6">
          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat menyampaikannya melalui:
        </p>

        {/* High-Contrast Segmented Tab Switcher */}
        <div className="w-full max-w-[330px] p-1 rounded-full bg-white/95 border border-[#B89352]/45 flex items-center justify-between mb-7 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'transfer'
                ? 'bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] !text-white shadow-sm'
                : 'bg-transparent !text-[#6E6459] hover:!text-[#9A783D]'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span>Transfer Bank</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('kado')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'kado'
                ? 'bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] !text-white shadow-sm'
                : 'bg-transparent !text-[#6E6459] hover:!text-[#9A783D]'
            }`}
          >
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {/* ================= TAB 1: PEARL-CHAMPAGNE PLATINUM BANK CARDS ================= */}
        {activeTab === 'transfer' && (
          <div className="w-full space-y-4">
            {accounts.map((acc, idx) => {
              const isCopied = copiedIdx === idx;
              const isBca = acc.bank.toUpperCase().includes('BCA');

              return (
                <div
                  key={idx}
                  className="relative w-full rounded-[26px] p-5 shadow-[0_14px_34px_rgba(44,38,33,0.12)] overflow-hidden border border-[#C9A66B]/60 bg-gradient-to-br from-[#fffdf9] via-[#f6efe2] to-[#e9dcc4] text-left"
                >
                  {/* Pearl Sheen Watermark */}
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full border border-[#B89352]/20 pointer-events-none" />
                  <div className="absolute -right-4 -bottom-4 w-28 h-28 rounded-full border border-[#B89352]/15 pointer-events-none" />

                  {/* Card Header: Bank & Metallic EMV Chip */}
                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B89352] to-[#9A783D] text-white flex items-center justify-center shadow-sm">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif text-lg font-bold tracking-wider text-[#2C2621]">
                          {isBca ? 'BCA' : 'Bank Mandiri'}
                        </span>
                        <span className="block font-sans text-[9px] text-[#8a6a32] tracking-wider uppercase font-semibold">
                          {isBca ? 'Bank Central Asia' : 'Terdepan, Terpercaya'}
                        </span>
                      </div>
                    </div>

                    {/* Contactless Wave + Realistic Gold EMV Chip */}
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-[#9A783D]/70 rotate-90"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10" />
                        <path d="M8 5a10.3 10.3 0 0 1 2.5 7 10.3 10.3 0 0 1-2.5 7" />
                        <path d="M4 8a5.3 5.3 0 0 1 1 4 5.3 5.3 0 0 1-1 4" />
                      </svg>
                      <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#f3d999] via-[#cfa85c] to-[#9e7832] p-[1.5px] shadow-sm">
                        <div className="w-full h-full rounded-[4px] border border-[#fff2cc]/70 bg-gradient-to-br from-[#e7c474] to-[#b18739] flex items-center justify-center">
                          <div className="w-4 h-3 border border-[#6e5018]/40 rounded-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Account Number */}
                  <div className="py-2 relative z-10">
                    <div className="font-mono text-xl sm:text-[22px] font-bold tracking-[0.14em] text-[#2C2621] select-all">
                      {formatAccountNumber(acc.accountNumber)}
                    </div>
                  </div>

                  {/* Cardholder & Badge */}
                  <div className="flex items-end justify-between mb-4 relative z-10">
                    <div>
                      <p className="font-sans text-[9px] uppercase tracking-widest text-[#6E6459] mb-0.5">
                        Nama Pemilik Rekening
                      </p>
                      <p className="font-sans text-xs sm:text-[13px] font-semibold text-[#2C2621]">
                        {acc.accountHolder}
                      </p>
                    </div>
                    <span className="font-sans text-[9px] uppercase font-bold tracking-widest text-[#8a6a32] px-2 py-0.5 rounded bg-white/80 border border-[#B89352]/40">
                      PLATINUM
                    </span>
                  </div>

                  {/* Copy Button */}
                  <button
                    type="button"
                    onClick={() => handleCopy(acc.accountNumber, idx)}
                    className={`relative z-10 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer active:scale-95 shadow-xs ${
                      isCopied
                        ? 'bg-emerald-600 text-white border border-emerald-500'
                        : 'bg-white/90 hover:bg-[#B89352] text-[#8a6a32] hover:text-white border border-[#B89352]/45'
                    }`}
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Nomor Rekening Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Nomor Rekening</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* ================= TAB 2: KIRIM KADO FISIK ================= */}
        {activeTab === 'kado' && (
          <div className="w-full">
            <div className="relative w-full rounded-[26px] p-6 shadow-[0_14px_34px_rgba(44,38,33,0.1)] overflow-hidden border border-[#C9A66B]/60 bg-gradient-to-br from-[#fffdf9] via-[#f6efe2] to-[#ede2ce] text-left">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#B89352] to-[#9A783D] text-white flex items-center justify-center shadow-sm">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-serif text-lg font-bold tracking-wide text-[#2C2621]">
                      Kirim Kado Fisik
                    </span>
                    <span className="block font-sans text-[9px] text-[#8a6a32] tracking-wider uppercase font-semibold">
                      Alamat Parcel &amp; Bingkisan
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-white/85 border border-[#B89352]/40 text-[#8a6a32] font-sans text-[9px] font-bold tracking-widest uppercase">
                  PARCEL
                </span>
              </div>

              <div className="space-y-3 mb-5 p-4 rounded-2xl bg-white/85 border border-[#B89352]/25">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-wider text-[#9A783D] font-semibold mb-0.5">
                    Nama Penerima:
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-semibold text-[#2C2621]">
                    {recipientName}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#6E6459]">
                  <Phone className="w-3.5 h-3.5 text-[#B89352]" />
                  <span className="font-mono text-xs font-semibold text-[#8a6a32]">
                    {recipientPhone}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#B89352]" />
                    <p className="font-sans text-[10px] uppercase tracking-wider text-[#9A783D] font-semibold">
                      Alamat Tujuan:
                    </p>
                  </div>
                  <p className="font-sans text-xs text-[#6E6459] leading-relaxed pl-5">
                    {giftAddress}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyAddress}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer active:scale-95 mb-3 shadow-xs ${
                  copiedAddress
                    ? 'bg-emerald-600 text-white border border-emerald-500'
                    : 'bg-gradient-to-r from-[#B89352] via-[#C9A66B] to-[#B89352] text-white hover:brightness-105'
                }`}
              >
                {copiedAddress ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Alamat Lengkap Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Alamat Pengiriman</span>
                  </>
                )}
              </button>

              <p className="font-sans text-[10.5px] text-center text-[#6E6459] italic leading-relaxed">{introText ?? "*Mohon konfirmasikan nomor resi pengiriman melalui WhatsApp agar kami dapat menyambut kado Anda dengan baik."}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
