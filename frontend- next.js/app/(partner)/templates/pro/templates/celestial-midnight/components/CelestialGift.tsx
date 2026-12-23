"use client";

import React, { useState } from 'react';
import { Gift, Copy, Check, CreditCard, Package, MapPin, Phone } from 'lucide-react';
import { CelestialMidnightData } from '../types';
import {
  CelestialStarfieldBg,
  CelestialCornerFrame,
  CelestialDivider,
  CelestialConstellation,
} from './CelestialOrnaments';
import { CelestialReveal } from './CelestialReveal';

interface CelestialGiftProps {
  accounts: CelestialMidnightData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
}

export const CelestialGift: React.FC<CelestialGiftProps> = ({ accounts, tagline, title, introText }) => {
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
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#0D152E] text-[#F8FAFC] overflow-hidden rounded-t-[44px] border-t-2 border-[#CBD5E1]/55 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center"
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
          <span>{tagline ?? "WEDDING GIFT"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F8FAFC] font-normal tracking-wide mb-2">{title ?? (<>
          Tanda Kasih
        </>)}</h2>

        <CelestialDivider className="my-2" />

        <p className="font-sans text-xs text-[#94A3B8] leading-relaxed max-w-[300px] mt-1 mb-6">
          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat menyampaikannya melalui:
        </p>

        {/* High-Contrast Segmented Tab Switcher */}
        <div className="w-full max-w-[330px] p-1 rounded-full bg-[#050814] border border-[#CBD5E1]/40 flex items-center justify-between mb-7 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'transfer'
                ? 'bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] !text-[#070B19] shadow-md'
                : 'bg-transparent !text-[#CBD5E1] hover:!text-[#F8FAFC]'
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
                ? 'bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] !text-[#070B19] shadow-md'
                : 'bg-transparent !text-[#CBD5E1] hover:!text-[#F8FAFC]'
            }`}
          >
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {/* ================= TAB 1: MIDNIGHT SAPPHIRE PLATINUM DEBIT CARDS ================= */}
        {activeTab === 'transfer' && (
          <div className="w-full space-y-4">
            {accounts.map((acc, idx) => {
              const isCopied = copiedIdx === idx;
              const isBca = acc.bank.toUpperCase().includes('BCA');

              return (
                <div
                  key={idx}
                  className="relative w-full rounded-[26px] p-5 shadow-2xl overflow-hidden border border-[#CBD5E1]/45 bg-gradient-to-br from-[#172554] via-[#0D152E] to-[#050814] text-left"
                >
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full border border-[#CBD5E1]/15 pointer-events-none" />
                  <div className="absolute -right-4 -bottom-4 w-28 h-28 rounded-full border border-[#7DD3FC]/15 pointer-events-none" />

                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#CBD5E1]/15 border border-[#CBD5E1]/40 text-[#E2E8F0] flex items-center justify-center shadow-inner">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif text-lg font-bold tracking-wider text-[#F8FAFC]">
                          {isBca ? 'BCA' : 'Bank Mandiri'}
                        </span>
                        <span className="block font-sans text-[9px] text-[#BAE6FD]/85 tracking-wider uppercase font-medium">
                          {isBca ? 'Bank Central Asia' : 'Terdepan, Terpercaya'}
                        </span>
                      </div>
                    </div>

                    {/* Contactless Wave + Brushed Silver Platinum EMV Chip */}
                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-[#CBD5E1]/75 rotate-90"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10" />
                        <path d="M8 5a10.3 10.3 0 0 1 2.5 7 10.3 10.3 0 0 1-2.5 7" />
                        <path d="M4 8a5.3 5.3 0 0 1 1 4 5.3 5.3 0 0 1-1 4" />
                      </svg>
                      <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#F8FAFC] via-[#CBD5E1] to-[#64748B] p-[1.5px] shadow-md">
                        <div className="w-full h-full rounded-[4px] border border-white/75 bg-gradient-to-br from-[#E2E8F0] to-[#94A3B8] flex items-center justify-center">
                          <div className="w-4 h-3 border border-[#334155]/45 rounded-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="py-2 relative z-10">
                    <div className="font-mono text-xl sm:text-[22px] font-bold tracking-[0.14em] text-[#F8FAFC] drop-shadow-sm select-all">
                      {formatAccountNumber(acc.accountNumber)}
                    </div>
                  </div>

                  <div className="flex items-end justify-between mb-4 relative z-10">
                    <div>
                      <p className="font-sans text-[9px] uppercase tracking-widest text-[#94A3B8] mb-0.5">
                        Nama Pemilik Rekening
                      </p>
                      <p className="font-sans text-xs sm:text-[13px] font-semibold text-[#F8FAFC]">
                        {acc.accountHolder}
                      </p>
                    </div>
                    <span className="font-sans text-[9px] uppercase font-bold tracking-widest text-[#E2E8F0] px-2 py-0.5 rounded bg-[#CBD5E1]/15 border border-[#CBD5E1]/35">
                      PLATINUM
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(acc.accountNumber, idx)}
                    className={`relative z-10 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer active:scale-95 shadow-md ${
                      isCopied
                        ? 'bg-emerald-600 text-white border border-emerald-400'
                        : 'bg-[#070B19] hover:bg-[#E2E8F0] text-[#E2E8F0] hover:text-[#070B19] border border-[#CBD5E1]/40'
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
            <div className="relative w-full rounded-[26px] p-6 shadow-2xl overflow-hidden border border-[#CBD5E1]/45 bg-gradient-to-br from-[#172554] via-[#0D152E] to-[#050814] text-left">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#CBD5E1]/15 border border-[#CBD5E1]/40 text-[#E2E8F0] flex items-center justify-center shadow-inner">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-serif text-lg font-bold tracking-wide text-[#F8FAFC]">
                      Kirim Kado Fisik
                    </span>
                    <span className="block font-sans text-[9px] text-[#BAE6FD]/85 tracking-wider uppercase font-medium">
                      Alamat Parcel &amp; Bingkisan
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#CBD5E1]/15 border border-[#CBD5E1]/35 text-[#E2E8F0] font-sans text-[9px] font-bold tracking-widest uppercase">
                  PARCEL
                </span>
              </div>

              <div className="space-y-3 mb-5 p-4 rounded-2xl bg-[#050814]/85 border border-[#CBD5E1]/25">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-wider text-[#BAE6FD] font-semibold mb-0.5">
                    Nama Penerima:
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-semibold text-[#F8FAFC]">
                    {recipientName}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#CBD5E1]">
                  <Phone className="w-3.5 h-3.5 text-[#7DD3FC]" />
                  <span className="font-mono text-xs font-semibold text-[#E2E8F0]">
                    {recipientPhone}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#7DD3FC]" />
                    <p className="font-sans text-[10px] uppercase tracking-wider text-[#BAE6FD] font-semibold">
                      Alamat Tujuan:
                    </p>
                  </div>
                  <p className="font-sans text-xs text-[#CBD5E1] leading-relaxed pl-5">
                    {giftAddress}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyAddress}
                className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-sans text-xs font-bold tracking-wider uppercase transition-all cursor-pointer active:scale-95 mb-3 shadow-md ${
                  copiedAddress
                    ? 'bg-emerald-600 text-white border border-emerald-400'
                    : 'bg-gradient-to-r from-[#94A3B8] via-[#F1F5F9] to-[#94A3B8] text-[#070B19] hover:brightness-105'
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

              <p className="font-sans text-[10.5px] text-center text-[#94A3B8] italic leading-relaxed">{introText ?? "*Mohon konfirmasikan nomor resi pengiriman melalui WhatsApp agar kami dapat menyambut kado Anda dengan baik."}</p>
            </div>
          </div>
        )}
      </CelestialReveal>
    </section>
  );
};
