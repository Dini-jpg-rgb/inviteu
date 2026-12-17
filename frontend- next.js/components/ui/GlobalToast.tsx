"use client";

import React, { useEffect, useRef, useState } from "react";

export type AppToastVariant = "success" | "warning" | "danger" | "info";

export interface AppToastPayload {
  title: string;
  subtitle?: string;
  variant?: AppToastVariant;
  durationMs?: number;
}

const TOAST_EVENT_NAME = "inviteu_app_toast";
const DEFAULT_TOAST_DURATION_MS = 7000;
const EXIT_ANIMATION_MS = 320;

export function showAppToast(payload: AppToastPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<AppToastPayload>(TOAST_EVENT_NAME, { detail: payload })
  );
}

interface ActiveToast extends AppToastPayload {
  id: number;
}

export default function GlobalToast() {
  const [toast, setToast] = useState<ActiveToast | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const stayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const rafRef = useRef<number | null>(null);

  const clearAllTimers = () => {
    if (stayTimerRef.current) {
      clearTimeout(stayTimerRef.current);
      stayTimerRef.current = null;
    }
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const dismissToast = (targetId?: number) => {
    setIsVisible(false);
    if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    exitTimerRef.current = setTimeout(() => {
      setToast((current) => {
        if (targetId !== undefined && current?.id !== targetId) return current;
        return null;
      });
    }, EXIT_ANIMATION_MS);
  };

  useEffect(() => {
    const handleToast = (event: Event) => {
      const customEvent = event as CustomEvent<AppToastPayload>;
      const detail = customEvent.detail;
      if (!detail || !detail.title) return;

      clearAllTimers();

      const id = Date.now();
      const duration = detail.durationMs ?? DEFAULT_TOAST_DURATION_MS;

      setIsVisible(false);
      setToast({
        id,
        title: detail.title,
        subtitle: detail.subtitle,
        variant: detail.variant || "success",
        durationMs: duration,
      });

      // Trigger smooth slide-in from the right on next paint
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });

      // Stay visible on top-right for 7 seconds, then slide back out to the right
      stayTimerRef.current = setTimeout(() => {
        dismissToast(id);
      }, duration);
    };

    window.addEventListener(TOAST_EVENT_NAME, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT_NAME, handleToast);
      clearAllTimers();
    };
  }, []);

  if (!toast) return null;

  const variant = toast.variant || "success";

  const renderIcon = () => {
    if (variant === "danger") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#c5221f] text-white flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.75}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
      );
    }

    if (variant === "warning") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#d98617] text-white flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v4m0 4h.01M10.29 3.86l-7.5 13A2 2 0 004.5 20h15a2 2 0 001.71-3.14l-7.5-13a2 2 0 00-3.42 0z"
            />
          </svg>
        </div>
      );
    }

    if (variant === "info") {
      return (
        <div className="w-8 h-8 rounded-full bg-[#f5a638] text-[#24140b] flex items-center justify-center shrink-0">
          <svg
            className="w-4 h-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      );
    }

    return (
      <div className="w-8 h-8 rounded-full bg-[#187a3b] text-white flex items-center justify-center shrink-0">
        <svg
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M5 13l4 4L19 7"
          />
        </svg>
      </div>
    );
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-5 right-5 z-[120] max-w-[calc(100vw-2.5rem)] pointer-events-none print:hidden overflow-x-clip"
    >
      <div
        onClick={() => {
          clearAllTimers();
          dismissToast(toast.id);
        }}
        className={`pointer-events-auto cursor-pointer bg-[#361f0f] border border-[#4f301a] text-white rounded-[4px] px-5 py-3.5 min-w-[290px] sm:min-w-[380px] max-w-[460px] shadow-2xl flex items-center gap-3.5 transition-all duration-300 ease-out transform ${
          isVisible
            ? "translate-x-0 opacity-100"
            : "translate-x-[120%] opacity-0"
        }`}
      >
        {renderIcon()}
        <div className="min-w-0 flex-1">
          <p className="text-[13px] sm:text-sm font-bold text-white leading-snug">
            {toast.title}
          </p>
          {toast.subtitle && (
            <p className="text-xs text-[#cbb9a8] font-normal leading-snug mt-0.5 truncate">
              {toast.subtitle}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
