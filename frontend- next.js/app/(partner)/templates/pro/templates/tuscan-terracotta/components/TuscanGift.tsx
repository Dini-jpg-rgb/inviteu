"use client";

import React, { useState } from 'react';
import { CreditCard, Package, Copy, Check, MapPin, Phone, User } from 'lucide-react';
import { TuscanTerracottaData } from '../types';
import {
  TuscanPlasterBg,
  TuscanCornerArch,
  TuscanDivider,
  TuscanOliveBranch,
  TuscanSlidingBackdrop,
} from './TuscanOrnaments';
import { TuscanReveal } from './TuscanReveal';

interface TuscanGiftProps {
  accounts: TuscanTerracottaData['giftAccounts'];
  tagline?: string;
  title?: string;
  introText?: string;
}

export const TuscanGift: React.FC<TuscanGiftProps> = ({ accounts, tagline, title, introText }) => {
  const [activeTab, setActiveTab] = useState<'transfer' | 'kado'>('transfer');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [copiedParcel, setCopiedParcel] = useState(false);

  const parcelRecipient = 'Immanuel Caesar Hito & Felicya Angelista';
  const parcelPhone = '0812-3456-7890';
  const parcelAddress =
    'The Residence SCBD Penthouse Unit 28A, Jl. Jend. Sudirman Kav. 52-53, Kebayoran Baru, Jakarta Selatan 12190';

  const handleCopy = (accountNumber: string, idx: number) => {
    navigator.clipboard.writeText(accountNumber.replace(/\s+/g, ''));
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2200);
  };

  const handleCopyParcel = () => {
    navigator.clipboard.writeText(`${parcelRecipient} (${parcelPhone}) - ${parcelAddress}`);
    setCopiedParcel(true);
    setTimeout(() => setCopiedParcel(false), 2200);
  };

  const formatCardNumber = (num: string) =>
    num.replace(/\s+/g, '').replace(/(.{4})/g, '$1 ').trim();

  return (
    <section
      id="gift"
      className="relative w-full -mt-6 pt-16 pb-22 px-5 bg-[#3B2117] text-[#FAF5EE] overflow-hidden rounded-t-[44px] border-t-2 border-[#E8B878]/65 shadow-[0_-16px_40px_rgba(44,26,18,0.55)] z-20 text-center"
    >
      <TuscanSlidingBackdrop tone="dark-terracotta" startOffset={6} intervalMs={4800} />
      <TuscanPlasterBg opacity={0.12} />
      <TuscanCornerArch position="top-left" tone="brass" className="absolute top-6 left-4 opacity-60" />
      <TuscanCornerArch position="top-right" tone="brass" className="absolute top-6 right-4 opacity-60" />
      <TuscanCornerArch position="bottom-left" tone="brass" className="absolute bottom-8 left-4 opacity-50" />
      <TuscanCornerArch position="bottom-right" tone="brass" className="absolute bottom-8 right-4 opacity-50" />
      <TuscanOliveBranch variant="left" className="absolute -left-2 top-24 opacity-50" />
      <TuscanOliveBranch variant="right" className="absolute -right-2 bottom-24 opacity-50" />

      <TuscanReveal className="relative z-10 max-w-[380px] mx-auto flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full border border-[#E8B878]/40 bg-[#2C1A12]/85 text-[#F6DFB8] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-3 shadow-sm">
          <span>{tagline ?? "WEDDING GIFT"}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-[#FAF5EE] font-normal tracking-wide mb-2">{title ?? (<>
          Tanda Kasih
        </>)}</h2>

        <TuscanDivider tone="brass" className="my-2" />

        <p className="font-sans text-xs text-[#E5CFC0] leading-relaxed max-w-[295px] mt-1 mb-7">
          Doa restu Anda merupakan karunia terindah bagi kami. Namun jika memberi adalah ungkapan tanda kasih, Anda dapat menyampaikannya melalui:
        </p>

        {/* High-Contrast Segmented Switcher */}
        <div className="w-full grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#2C1A12]/90 border border-[#E8B878]/35 shadow-inner mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('transfer')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-sans font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'transfer'
                ? 'bg-gradient-to-r from-[#E8B878] via-[#F6DFB8] to-[#D49B5E] !text-[#2C1A12] shadow-md'
                : 'bg-transparent !text-[#F6DFB8] hover:!text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Transfer Bank</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('kado')}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-sans font-bold tracking-wider uppercase transition-all cursor-pointer ${
              activeTab === 'kado'
                ? 'bg-gradient-to-r from-[#E8B878] via-[#F6DFB8] to-[#D49B5E] !text-[#2C1A12] shadow-md'
                : 'bg-transparent !text-[#F6DFB8] hover:!text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Kirim Kado</span>
          </button>
        </div>

        {activeTab === 'transfer' ? (
          /* PLATINUM DEBIT CARDS */
          <div className="w-full space-y-4">
            {accounts.map((acc, idx) => (
              <div
                key={idx}
                className="relative w-full rounded-[26px] p-5 text-left overflow-hidden border border-[#E8B878]/50 shadow-[0_14px_34px_rgba(0,0,0,0.5)] bg-gradient-to-br from-[#2C1A12] via-[#4A2518] to-[#1F120C] group"
              >
                {/* Metallic Warm Brass Sheen */}
                <div className="absolute -top-16 -right-12 w-40 h-40 rounded-full bg-[#E8B878]/15 blur-2xl pointer-events-none" />
                <div className="absolute inset-2 rounded-[20px] border border-[#E8B878]/15 pointer-events-none" />

                {/* Top Row: Bank + PLATINUM Badge */}
                <div className="relative z-10 flex items-center justify-between mb-5">
                  <span className="font-serif text-lg font-bold tracking-[0.16em] text-[#FAF5EE] uppercase">
                    {acc.bank}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8B878]/20 border border-[#E8B878]/55 text-[#F6DFB8] font-sans text-[9px] font-bold tracking-[0.22em] uppercase">
                    PLATINUM
                  </span>
                </div>

                {/* Chip & Contactless Row */}
                <div className="relative z-10 flex items-center justify-between mb-4">
                  {/* Brushed Brass EMV Chip */}
                  <div className="w-11 h-8 rounded-md bg-gradient-to-br from-[#F6DFB8] via-[#D49B5E] to-[#9A6A34] border border-[#FAF5EE]/40 p-1 flex flex-col justify-between shadow-inner">
                    <div className="w-full h-[1px] bg-[#2C1A12]/30" />
                    <div className="flex justify-between items-center h-3">
                      <div className="w-3 h-full border-r border-[#2C1A12]/30" />
                      <div className="w-3 h-full border-l border-[#2C1A12]/30" />
                    </div>
                    <div className="w-full h-[1px] bg-[#2C1A12]/30" />
                  </div>

                  {/* Contactless Wave SVG */}
                  <svg
                    width="22"
                    height="22"
                    viewBox="0 0 24 24"
                    fill="none"
                    className="text-[#E8B878]/80"
                  >
                    <path
                      d="M8.5 8.5C10.5 10.5 10.5 13.5 8.5 15.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M12 6C15.3 9.3 15.3 14.7 12 18"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                    <path
                      d="M15.5 3.5C20.2 8.2 20.2 15.8 15.5 20.5"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                {/* Account Number */}
                <div className="relative z-10 font-mono text-lg sm:text-xl font-bold tracking-[0.18em] text-[#FAF5EE] mb-4 drop-shadow-xs">
                  {formatCardNumber(acc.accountNumber)}
                </div>

                {/* Bottom Row: Card Holder + Copy */}
                <div className="relative z-10 flex items-end justify-between gap-2 pt-3 border-t border-[#E8B878]/20">
                  <div>
                    <span className="block font-sans text-[8px] tracking-[0.22em] text-[#E8B878]/80 uppercase">
                      CARD HOLDER
                    </span>
                    <span className="font-sans text-xs font-semibold text-[#FAF5EE] tracking-wide">
                      {acc.accountHolder}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(acc.accountNumber, idx)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#E8B878] hover:bg-[#F6DFB8] text-[#2C1A12] font-sans text-[10px] font-bold tracking-wider uppercase transition-all cursor-pointer active:scale-95 shrink-0 shadow-md"
                  >
                    {copiedIdx === idx ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Salin No. Rek</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* PHYSICAL PARCEL CARD */
          <div className="w-full rounded-[28px] p-6 text-left bg-[#2C1A12]/92 border border-[#E8B878]/45 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E8B878]/20">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#C86242]/35 to-[#3B2117] border border-[#E8B878]/50 flex items-center justify-center text-[#F6DFB8]">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <span className="block font-serif text-lg font-semibold text-[#FAF5EE]">
                    Kirim Kado Fisik
                  </span>
                  <span className="font-sans text-[10px] tracking-[0.18em] text-[#E8B878] uppercase">
                    Alamat Pengiriman Mempelai
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8B878]/15 border border-[#E8B878]/40 text-[#F6DFB8] font-sans text-[9px] font-bold tracking-widest uppercase">
                PARCEL
              </span>
            </div>

            <div className="space-y-3 text-xs text-[#E5CFC0]">
              <div className="flex items-start gap-2.5">
                <User className="w-4 h-4 text-[#E8B878] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#E8B878]/85">
                    Penerima
                  </span>
                  <span className="font-semibold text-[#FAF5EE]">{parcelRecipient}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#E8B878] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#E8B878]/85">
                    No. Telepon / WhatsApp
                  </span>
                  <span className="font-mono font-semibold text-[#FAF5EE]">{parcelPhone}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E8B878] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-[10px] uppercase tracking-wider text-[#E8B878]/85">
                    Alamat Lengkap
                  </span>
                  <p className="leading-relaxed text-[#FAF5EE]/90">{parcelAddress}</p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyParcel}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-[#E8B878] via-[#F6DFB8] to-[#D49B5E] text-[#2C1A12] font-sans text-xs font-bold tracking-widest uppercase shadow-md hover:brightness-105 active:scale-95 transition-all cursor-pointer"
            >
              {copiedParcel ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Alamat Pengiriman Tersalin!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Salin Alamat Pengiriman</span>
                </>
              )}
            </button>

            <p className="text-center font-serif italic text-[11px] text-[#E5CFC0]/80 pt-1">{introText ?? "*Mohon konfirmasikan nomor resi pengiriman melalui WhatsApp agar kami dapat menyambut kado Anda dengan baik."}</p>
          </div>
        )}
      </TuscanReveal>
    </section>
  );
};
