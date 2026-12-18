"use client";

import React from 'react';
import { Heart, Gem, Church } from 'lucide-react';

interface DeaJunaStoryProps {
  tagline?: string;
  heading?: string;
  story?: Array<{
    phase?: string;
    phaseLabel?: string;
    date?: string;
    title?: string;
    story?: string;
    photoUrl?: string;
  }>;
}

export const DeaJunaStory: React.FC<DeaJunaStoryProps> = ({
  tagline = 'Kisah Kasih Kami',
  heading = 'Our Love Story',
  story,
}) => {
  const defaultStories = [
    {
      chapter: 'Babak I · The First Sight',
      date: '17 Maret 2013',
      title: 'Pertemuan Pertama',
      desc: 'Pertama kali bertegur sapa di sebuah lokasi syuting iklan. Berawal dari tatapan mata dan obrolan hangat sederhana yang menumbuhkan rasa nyaman di lubuk hati terdalam.',
      photo: '/assets/dea-juna/gallery-3.png',
      icon: Heart,
    },
    {
      chapter: 'Babak II · The Proposal',
      date: '02 November 2019',
      title: 'Momen Lamaran',
      desc: 'Tepat di hari ulang tahun Felicya, setelah 6 tahun saling setia mendampingi, Hito berlutut melamar sang kekasih hati menuju ikatan suci pernikahan.',
      photo: '/assets/dea-juna/gallery-2.png',
      icon: Gem,
    },
    {
      chapter: 'Babak III · The Holy Matrimony',
      date: '12 Desember 2026',
      title: 'Janji Suci Seumur Hidup',
      desc: 'Puncak dari 13 tahun perjalanan cinta yang kami rawat bersama. Di hadapan altar kudus Tuhan Yesus Kristus dan keluarga tercinta, kami mengikat janji suci seumur hidup.',
      photo: '/assets/dea-juna/gallery-1.png',
      icon: Church,
    },
  ];

  const stories = defaultStories.map((def, idx) => {
    const ov = story?.[idx];
    return {
      ...def,
      chapter: ov?.phaseLabel ?? ov?.phase ?? def.chapter,
      date: ov?.date ?? def.date,
      title: ov?.title ?? def.title,
      desc: ov?.story ?? def.desc,
      photo: ov?.photoUrl || def.photo,
    };
  });

  return (
    <section className="relative w-full py-16 px-6 bg-gradient-to-b from-[#fdfbf7] via-[#faf4eb] to-[#f5ede1] text-[#2b050a] rounded-t-[40px] -mt-8 shadow-[0_-18px_45px_rgba(0,0,0,0.05)] border-t-2 border-[#c6a36a]/60 z-20 overflow-hidden">
      
      {/* 1. Top Left Floating Crimson Butterfly */}
      <div className="absolute top-7 left-6 w-11 h-11 pointer-events-none drop-shadow-md z-10 animate-butterfly-hover">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-1.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      {/* 2. Bottom Right Floating Crimson Butterfly */}
      <div className="absolute bottom-12 right-7 w-11 h-11 pointer-events-none drop-shadow-md z-10 animate-butterfly-right">
        <div className="w-full h-full animate-butterfly-flap">
          <img
            src="/assets/dea-juna/butterfly-2.png"
            alt="Crimson Butterfly"
            className="w-full h-full object-contain"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-[390px] mx-auto flex flex-col items-center">
        
        {/* Section Heading */}
        <div className="text-center mb-10 flex flex-col items-center">
          <p className="font-sans text-[11px] tracking-[0.3em] text-[#8e1220] font-semibold uppercase mb-1.5">
            {tagline}
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#2b050a] tracking-wide">{heading}</h2>
          
          {/* Clean Elegant Gold Divider */}
          <div className="flex items-center justify-center gap-2.5 my-3">
            <div className="w-12 h-[1px] bg-gradient-to-r from-transparent to-[#c6a36a]" />
            <div className="w-2 h-2 rotate-45 border border-[#c6a36a] bg-[#8e1220] shadow-2xs" />
            <div className="w-12 h-[1px] bg-gradient-to-l from-transparent to-[#c6a36a]" />
          </div>
        </div>

        {/* Storybook Timeline Container */}
        <div className="relative w-full flex flex-col gap-8">
          {/* Subtle Golden Thread Connecting Line */}
          <div className="absolute left-[23px] top-6 bottom-10 w-[2px] bg-gradient-to-b from-[#c6a36a] via-[#8e1220] to-[#c6a36a]/40" />

          {stories.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="relative flex items-start gap-4">
                {/* Glowing Medallion Node */}
                <div className="relative z-10 w-12 h-12 rounded-full bg-gradient-to-br from-[#8e1220] via-[#780f1b] to-[#500710] border-2 border-[#e3cfa0] text-white flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(142,18,32,0.3)]">
                  <Icon className="w-5 h-5 text-[#fdfaf5]" />
                </div>

                {/* Fairytale Storybook Card */}
                <div className="relative flex-1 bg-white/95 backdrop-blur-sm border border-[#c6a36a]/40 rounded-3xl p-5 sm:p-6 shadow-[0_8px_25px_rgba(142,18,32,0.06)] overflow-hidden transition-all hover:border-[#c6a36a]/70 hover:shadow-md group">
                  {/* Inner Inset Hairline */}
                  <div className="absolute inset-2 rounded-[20px] border border-[#c6a36a]/20 pointer-events-none" />

                  {/* Top Chapter Tag & Date Pill */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 relative z-10">
                    <span className="font-sans text-[10px] tracking-[0.18em] font-bold text-[#c6a36a] uppercase whitespace-nowrap">
                      {item.chapter}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#fbf6ef] border border-[#c6a36a]/30 text-[#8e1220] font-sans text-[10px] font-semibold tracking-wider whitespace-nowrap shrink-0">
                      {item.date}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#8e1220] mb-2 relative z-10">
                    {item.title}
                  </h3>

                  {/* Story Description */}
                  <p className="font-sans text-xs text-[#554042] leading-relaxed mb-4 relative z-10">
                    {item.desc}
                  </p>

                  {/* Prewedding Photo Frame (Clean, No Sticking Butterfly) */}
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-inner border border-[#c6a36a]/30 bg-[#f3e8dd] relative z-10">
                    <img
                      src={item.photo}
                      alt={item.title}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
};