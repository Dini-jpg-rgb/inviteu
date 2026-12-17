"use client";

import React, { useState } from 'react';
import { MapPin, Clock, Calendar, Navigation, Copy, Check, Gem, Wine } from 'lucide-react';
import { ParthaStarData } from '../types';
import { BalineseWaveDivider, FrangipaniIcon } from './ParthaStarIcons';

interface ParthaStarEventProps {
  event: ParthaStarData['event'];
  tagline?: string;
  title?: string;
  akadTitle?: string;
  resepsiTitle?: string;
}

export const ParthaStarEvent: React.FC<ParthaStarEventProps> = ({
  event,
  tagline = 'Rangkaian Acara',
  title = 'Detail Acara',
  akadTitle = 'Upacara Pawiwahan',
  resepsiTitle = 'Resepsi Pernikahan',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = () => {
    navigator.clipboard.writeText(`${event.venueName}, ${event.address}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="event" className="relative w-full py-16 px-4 sm:px-5 bg-[#07131e] text-white overflow-hidden">
      
      {/* Background Ambient Prewedding Photo */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 bg-[#07131e]">
        <img
          src="/assets/partha-star/photo-8.jpg"
          alt="Partha & Star Event Backdrop"
          className="w-full h-full object-cover object-center filter brightness-75 contrast-105 opacity-30"
        />
        {/* Deep Coastal Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#07131e] via-[#07131e]/85 to-[#07131e]" />
      </div>

      {/* Floating Frangipani Petals */}
      <div className="absolute top-12 left-4 w-7 h-7 opacity-75 animate-petal-drift-1 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>
      <div className="absolute bottom-16 right-4 w-7 h-7 opacity-70 animate-petal-drift-2 pointer-events-none z-10">
        <FrangipaniIcon className="w-full h-full drop-shadow-md" />
      </div>

      <div className="relative z-10 max-w-[390px] w-full mx-auto flex flex-col items-center">
        
        {/* Section Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#cfa866]/40 bg-[#0d233a]/80 backdrop-blur-md text-[#f4cf68] font-sans text-[10px] tracking-[0.25em] uppercase font-semibold mb-2 shadow-sm">
          <span>{tagline}</span>
        </div>

        <h2 className="font-serif text-3xl sm:text-4xl text-center text-white font-normal tracking-wide drop-shadow-md mb-2">
          {title}
        </h2>

        <div className="my-2 w-full max-w-[200px]">
          <BalineseWaveDivider className="w-full h-4 text-[#cfa866]" />
        </div>

        <p className="font-sans text-xs text-center text-[#fbf8f3]/80 leading-relaxed max-w-[300px] mb-6">
          Dengan memohon asung kertha wara nugraha Ida Sang Hyang Widhi Wasa, kami mengundang kehadiran Bapak/Ibu/Saudara/i pada:
        </p>

        {/* ================= 1 UNIFIED MASTER EVENT CARD ================= */}
        <div className="w-full bg-[#0d233a]/80 border border-[#cfa866]/40 backdrop-blur-md rounded-[32px] p-6 sm:p-7 text-center shadow-2xl relative overflow-hidden transition-all duration-300">
          
          {/* Top Date Banner */}
          <div className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full border border-[#cfa866]/45 bg-[#07131e]/70 text-[#f4cf68] font-sans text-xs font-semibold tracking-wider mb-6 shadow-sm">
            <Calendar className="w-4 h-4 text-[#f4cf68]" />
            <span className="text-[#fbf8f3] font-bold">{event.dateDisplay}</span>
          </div>

          {/* ================= SUBSECTION 1: UPACARA PAWIWAHAN ================= */}
          <div className="text-left py-1 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#cfa866]/25 to-[#07131e] border border-[#cfa866]/60 text-[#f4cf68] flex items-center justify-center shrink-0 mt-0.5 shadow-md">
              <Gem className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h3 className="font-serif text-xl sm:text-2xl text-white font-medium tracking-wide">
                  {akadTitle}
                </h3>
                <span className="font-sans text-[10px] font-bold text-[#f4cf68] bg-[#07131e]/85 border border-[#cfa866]/35 px-2.5 py-1 rounded-full shrink-0">
                  {event.blessingTime || '09.00 - 11.00 WITA'}
                </span>
              </div>
              
              <p className="font-sans text-[11px] text-[#cfa866] font-medium tracking-wider uppercase mb-2">
                Pemberkatan Suci
              </p>
              
              <p className="font-sans text-xs text-[#fbf8f3]/75 leading-relaxed">
                Khusus dihadiri oleh keluarga besar dan kerabat terdekat demi kekhidmatan upacara sakral pawiwahan.
              </p>
            </div>
          </div>

          {/* Elegant Divider between ceremonies */}
          <div className="flex items-center justify-center gap-3 my-5 text-[#cfa866]/50">
            <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#cfa866]/40" />
            <div className="w-1.5 h-1.5 rotate-45 bg-[#cfa866]" />
            <div className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#cfa866]/40" />
          </div>

          {/* ================= SUBSECTION 2: RESEPSI PERNIKAHAN ================= */}
          <div className="text-left py-1 flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#cfa866]/25 to-[#07131e] border border-[#cfa866]/60 text-[#f4cf68] flex items-center justify-center shrink-0 mt-0.5 shadow-md">
              <Wine className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h3 className="font-serif text-xl sm:text-2xl text-white font-medium tracking-wide">
                  {resepsiTitle}
                </h3>
                <span className="font-sans text-[10px] font-bold text-[#f4cf68] bg-[#07131e]/85 border border-[#cfa866]/35 px-2.5 py-1 rounded-full shrink-0">
                  {event.receptionTime || '13.00 - Selesai WITA'}
                </span>
              </div>
              
              <p className="font-sans text-[11px] text-[#cfa866] font-medium tracking-wider uppercase mb-2">
                Wedding Reception & Dinner
              </p>
              
              <p className="font-sans text-xs text-[#fbf8f3]/75 leading-relaxed">
                Jamuan santap malam bersama sembari menikmati suasana senja matahari terbenam di pesisir pantai Jimbaran.
              </p>
            </div>
          </div>

          {/* Elegant Divider to Venue & Location */}
          <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-[#cfa866]/35 to-transparent my-6" />

          {/* ================= SUBSECTION 3: VENUE & NAVIGATION ================= */}
          <div className="flex flex-col items-center text-center">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#cfa866]/20 border border-[#cfa866]/50 text-[#f4cf68] mb-2.5 shadow-sm">
              <MapPin className="w-5 h-5 text-[#f4cf68]" />
            </div>

            <h4 className="font-serif text-xl sm:text-2xl text-white font-medium mb-1">
              {event.venueName}
            </h4>

            <p className="font-sans text-xs text-[#fbf8f3]/80 leading-relaxed max-w-[290px] mx-auto mb-5">
              {event.address}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">
              <a
                href={event.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#cfa866] via-[#f4cf68] to-[#cfa866] text-[#07131e] font-sans font-semibold text-xs tracking-wider uppercase shadow-[0_4px_14px_rgba(0,0,0,0.4)] hover:shadow-[0_6px_18px_rgba(0,0,0,0.6)] active:scale-95 transition-all cursor-pointer"
              >
                <Navigation className="w-3.5 h-3.5 text-[#07131e]" />
                <span>Buka Google Maps</span>
              </a>

              <button
                onClick={handleCopyAddress}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full border border-[#cfa866]/40 bg-[#07131e]/75 text-[#f4cf68] font-sans font-medium text-xs hover:bg-[#cfa866] hover:text-[#07131e] active:scale-95 transition-all cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Tersalin!' : 'Salin Alamat'}</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
