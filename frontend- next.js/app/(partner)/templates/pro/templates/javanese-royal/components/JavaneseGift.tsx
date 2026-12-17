"use client";

import React, { useState } from 'react';
import { Gift, Copy, Check, CreditCard, Package, MapPin, Phone } from 'lucide-react';
import { JavaneseRoyalData } from '../types';
import {
  JavaneseKawungBg,
  JavaneseCornerCarving,
  JavaneseDivider,
  JavaneseWayang,
} from './JavaneseOrnaments';
import { JavaneseReveal } from './JavaneseReveal';

interface JavaneseGiftProps {
  accounts: JavaneseRoyalData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
}

export const JavaneseGift: React.FC<JavaneseGiftProps> = ({ accounts, tagline, title, introText }) => {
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
      className="relative w-full -mt-6 pt-16 pb-24 px-5 bg-[#21150F] text-[#F5EDE0] overflow-hidden rounded-t-[44px] border-t-2 border-[#D4A656]/70 shadow-[0_-16px_40px_rgba(0,0,0,0.75)] z-20 text-center"
    >
      <JavaneseKawungBg opacity={0.1} />
      <JavaneseCornerCarving position="top-left" className="absolute top-6 left-4 opacity-65" />
      <JavaneseCornerCarving position="top-right" className="absolute top-6 right-4 opacity-65" />
      <JavaneseCornerCarving position="bottom-left" className="absolute bottom-8 left-4 opacity-50" />
      <JavaneseCornerCarving position="bottom-right" className="absolute bottom-8 right-4 opacity-50" />
      <JavaneseWayang variant="left" size="sm" opacity={0.28} className="absolute left-1 bottom-2" />
      <JavaneseWayang variant="right" size="sm" opacity={0.28} className="absolute right-1 bottom-2" />

      <JavaneseReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#D4A656]/40 bg-[#170E0A]/85 text-[#ECC87E] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "WEDDING GIFT"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#F5EDE0] font-normal tracking-wide mb-2">{title ?? (<>
          Tanda Kasih
        </>)}</h2>

        <JavaneseDivider className="my-2" />

        <p className="font-sans text-xs text-[#C9B59C] leading-relaxed max-w-[300px] mt-1 mb-6">
          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat menyampaikannya melalui:
        </p>

        {/* High-Contrast Segmented Tab Switcher */}
        <div className="w-full max-w-[330px] p-1 rounded-full bg-[#120A07] border border-[#D4A656]/45 flex items-center justify-between mb-7 shadow-inner">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-full font-sans text-xs font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'transfer'
                ? 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] !text-[#170E0A] shadow-md'
                : 'bg-transparent !text-[#E8DAC5] hover:!text-[#ECC87E]'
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
                ? 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] !text-[#170E0A] shadow-md'
                : 'bg-transparent !text-[#E8DAC5] hover:!text-[#ECC87E]'
            }`}
          >
            <Gift className="w-3.5 h-3.5 shrink-0" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {/* ================= TAB 1: KRATON GOLD PLATINUM DEBIT CARDS ================= */}
        {activeTab === 'transfer' && (
          <div className="w-full space-y-4">
            {accounts.map((acc, idx) => {
              const isCopied = copiedIdx === idx;
              const isBca = acc.bank.toUpperCase().includes('BCA');

              return (
                <div
                  key={idx}
                  className="relative w-full rounded-[26px] p-5 shadow-2xl overflow-hidden border border-[#D4A656]/50 bg-gradient-to-br from-[#301E15] via-[#1E130D] to-[#120A07] text-left"
                >
                  <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full border border-[#D4A656]/15 pointer-events-none" />
                  <div className="absolute -right-4 -bottom-4 w-28 h-28 rounded-full border border-[#D4A656]/10 pointer-events-none" />

                  <div className="flex items-center justify-between mb-4 relative z-10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-[#D4A656]/20 border border-[#D4A656]/45 text-[#ECC87E] flex items-center justify-center shadow-inner">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="font-serif text-lg font-bold tracking-wider text-[#F5EDE0]">
                          {isBca ? 'BCA' : 'Bank Mandiri'}
                        </span>
                        <span className="block font-sans text-[9px] text-[#ECC87E]/85 tracking-wider uppercase font-medium">
                          {isBca ? 'Bank Central Asia' : 'Terdepan, Terpercaya'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <svg
                        className="w-4 h-4 text-[#ECC87E]/70 rotate-90"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10" />
                        <path d="M8 5a10.3 10.3 0 0 1 2.5 7 10.3 10.3 0 0 1-2.5 7" />
                        <path d="M4 8a5.3 5.3 0 0 1 1 4 5.3 5.3 0 0 1-1 4" />
                      </svg>
                      <div className="w-9 h-7 rounded-md bg-gradient-to-br from-[#f3d999] via-[#cfa85c] to-[#9e7832] p-[1.5px] shadow-md">
                        <div className="w-full h-full rounded-[4px] border border-[#fff2cc]/70 bg-gradient-to-br from-[#e7c474] to-[#b18739] flex items-center justify-center">
                          <div className="w-4 h-3 border border-[#6e5018]/40 rounded-xs" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="py-2 relative z-10">
                    <div className="font-mono text-xl sm:text-[22px] font-bold tracking-[0.14em] text-[#ECC87E] drop-shadow-sm select-all">
                      {formatAccountNumber(acc.accountNumber)}
                    </div>
                  </div>

                  <div className="flex items-end justify-between mb-4 relative z-10">
                    <div>
                      <p className="font-sans text-[9px] uppercase tracking-widest text-[#C9B59C]/80 mb-0.5">
                        Nama Pemilik Rekening
                      </p>
                      <p className="font-sans text-xs sm:text-[13px] font-semibold text-[#F5EDE0]">
                        {acc.accountHolder}
                      </p>
                    </div>
                    <span className="font-sans text-[9px] uppercase font-bold tracking-widest text-[#ECC87E] px-2 py-0.5 rounded bg-[#D4A656]/15 border border-[#D4A656]/35">
                      PLATINUM
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(acc.accountNumber, idx)}
                    className={`relative z-10 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-sans text-xs font-semibold tracking-wider uppercase transition-all cursor-pointer active:scale-95 shadow-md ${
                      isCopied
                        ? 'bg-emerald-600 text-white border border-emerald-400'
                        : 'bg-[#170E0A] hover:bg-[#D4A656] text-[#ECC87E] hover:text-[#170E0A] border border-[#D4A656]/45'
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
            <div className="relative w-full rounded-[26px] p-6 shadow-2xl overflow-hidden border border-[#D4A656]/50 bg-gradient-to-br from-[#301E15] via-[#1E130D] to-[#120A07] text-left">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#D4A656]/20 border border-[#D4A656]/45 text-[#ECC87E] flex items-center justify-center shadow-inner">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-serif text-lg font-bold tracking-wide text-[#F5EDE0]">
                      Kirim Kado Fisik
                    </span>
                    <span className="block font-sans text-[9px] text-[#ECC87E]/85 tracking-wider uppercase font-medium">
                      Alamat Parcel &amp; Bingkisan
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#D4A656]/15 border border-[#D4A656]/35 text-[#ECC87E] font-sans text-[9px] font-bold tracking-widest uppercase">
                  PARCEL
                </span>
              </div>

              <div className="space-y-3 mb-5 p-4 rounded-2xl bg-[#120A07]/85 border border-[#D4A656]/25">
                <div>
                  <p className="font-sans text-[10px] uppercase tracking-wider text-[#ECC87E] font-semibold mb-0.5">
                    Nama Penerima:
                  </p>
                  <p className="font-sans text-xs sm:text-sm font-semibold text-[#F5EDE0]">
                    {recipientName}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-[#DFCBB3]">
                  <Phone className="w-3.5 h-3.5 text-[#D4A656]" />
                  <span className="font-mono text-xs font-semibold text-[#ECC87E]">
                    {recipientPhone}
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D4A656]" />
                    <p className="font-sans text-[10px] uppercase tracking-wider text-[#ECC87E] font-semibold">
                      Alamat Tujuan:
                    </p>
                  </div>
                  <p className="font-sans text-xs text-[#DFCBB3] leading-relaxed pl-5">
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
                    : 'bg-gradient-to-r from-[#B8893A] via-[#ECC87E] to-[#B8893A] text-[#170E0A] hover:brightness-105'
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

              <p className="font-sans text-[10.5px] text-center text-[#C9B59C] italic leading-relaxed">{introText ?? "*Mohon konfirmasikan nomor resi pengiriman melalui WhatsApp agar kami dapat menyambut kado Anda dengan baik."}</p>
            </div>
          </div>
        )}
      </JavaneseReveal>
    </section>
  );
};
