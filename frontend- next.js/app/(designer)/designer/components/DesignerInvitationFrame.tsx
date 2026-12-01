"use client";

import React from "react";
import { Lock, Smartphone } from "lucide-react";

interface DesignerInvitationFrameProps {
  children: React.ReactNode;
  url: string;
  title: string;
  zoom: number;
}

export function DesignerInvitationFrame({
  children,
  url,
  title,
  zoom,
}: DesignerInvitationFrameProps) {
  return (
    <div
      className="mx-auto w-[390px] box-content max-w-full rounded-[32px] border border-[#34363a] bg-[#202124] p-2 shadow-lg"
      style={{ transform: `scale(${zoom / 100})`, transformOrigin: "top center", boxSizing: "content-box" }}
      aria-label={`Pratinjau mobile ${title}`}
    >
      <div className="flex w-[390px] max-w-full flex-col overflow-hidden rounded-[24px] bg-white" style={{ aspectRatio: "390 / 780" }}>
        <div className="flex h-10 shrink-0 items-center justify-between px-6 text-xs text-[#20242c]">
          <span className="font-medium">9:41</span>
          <Smartphone size={14} strokeWidth={1.8} aria-hidden="true" />
        </div>
        <div className="min-h-0 flex-1 w-[390px] overflow-hidden">
          {children}
        </div>
        <div className="shrink-0 border-t border-[#EAE5DF] bg-white px-4 py-3">
          <div className="flex items-center justify-center gap-2 rounded-full border border-[#EAE5DF] bg-[#FFF8EE] px-3 py-2 text-xs text-[#422B1C]">
            <Lock size={12} strokeWidth={1.8} className="text-[#FFAD38]" aria-hidden="true" />
            <span className="truncate">{url}</span>
          </div>
          <div className="mx-auto mt-2 h-1 w-24 rounded-full bg-[#20242c]" />
        </div>
      </div>
    </div>
  );
}
