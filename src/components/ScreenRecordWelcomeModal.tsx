"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Sparkles, Video, X } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

const FIRST_VISIT_STORAGE_KEY = "kunny-birthday-screen-record-prompt-v1";
const INITIAL_BANNER_DELAY_MS = 1500;
const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

function readBannerSeen(): boolean {
  try {
    return window.localStorage.getItem(FIRST_VISIT_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

function persistBannerSeen(): void {
  try {
    window.localStorage.setItem(FIRST_VISIT_STORAGE_KEY, "seen");
  } catch {
    // Ignore storage errors in restricted privacy contexts
  }
}

/**
 * Manages first-visit display persistence for the screen-record question banner.
 */
export function useFirstVisitScreenRecordBanner(canShow = true) {
  const [isBannerOpen, setIsBannerOpen] = useState(false);

  // Defer reading localStorage until after mount and delay appearance briefly so the envelope settles first
  useEffect(() => {
    if (!canShow || readBannerSeen()) return;
    const timerId = window.setTimeout(() => {
      setIsBannerOpen(true);
    }, INITIAL_BANNER_DELAY_MS);
    return () => window.clearTimeout(timerId);
  }, [canShow]);

  const dismissBanner = useCallback(() => {
    persistBannerSeen();
    setIsBannerOpen(false);
  }, []);

  return {
    isBannerOpen,
    dismissBanner,
  };
}

interface ScreenRecordWelcomeModalProps {
  isOpen: boolean;
  onDismiss: () => void;
}

/**
 * Translucent, blurred frosted-glass banner centered on first visit asking
 * the visitor whether they would like to record their screen before opening.
 */
export function ScreenRecordWelcomeModal({
  isOpen,
  onDismiss,
}: ScreenRecordWelcomeModalProps) {
  const prefersReducedMotion = useReducedMotion();
  const { screenRecordPrompt } = BIRTHDAY_CONFIG;

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onDismiss();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onDismiss]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="screen-record-welcome-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.28, ease: EASE_SMOOTH }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onDismiss();
            }
          }}
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto overflow-x-hidden overscroll-contain bg-[#3F3027]/20 pb-[max(1rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1rem,env(safe-area-inset-top))] backdrop-blur-[2px] sm:p-6"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="screen-record-prompt-title"
            aria-describedby="screen-record-prompt-description"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.94, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.12 : 0.34,
              ease: EASE_SMOOTH,
            }}
            className="relative my-auto w-full max-w-md shrink-0 overflow-hidden rounded-2xl border border-[#FFFDF9]/75 bg-[#FFFDF8]/55 p-6 shadow-[0_24px_64px_-16px_rgba(88,63,43,0.28)] ring-1 ring-[#DFCBB0]/50 backdrop-blur-xl backdrop-saturate-150 sm:p-7"
          >
            {/* Top-right close (x) button */}
            <button
              type="button"
              onClick={onDismiss}
              aria-label={screenRecordPrompt.closeLabel}
              className="absolute right-3 top-3 z-20 inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-full border border-[#DFCBB0]/75 bg-[#FFFDF9]/65 text-[#6E5A4C] backdrop-blur-md transition-colors duration-200 hover:border-[#8F2345]/40 hover:bg-[#FFFDF9]/90 hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] sm:right-4 sm:top-4 sm:h-9 sm:w-9"
            >
              <X className="pointer-events-none h-4 w-4" aria-hidden="true" />
            </button>

            {/* Header icon + eyebrow */}
            <div className="flex items-center gap-2.5 pr-9">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#8F2345]/20 bg-[#8F2345]/10 text-[#8F2345]">
                <Video className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D6654]">
                <Sparkles className="h-3 w-3 text-[#8F2345]" aria-hidden="true" />
                {screenRecordPrompt.eyebrow}
              </span>
            </div>

            {/* Banner question */}
            <h2
              id="screen-record-prompt-title"
              className="mt-4 font-serif text-[25px] font-semibold leading-[1.2] tracking-tight text-[#3F3027] sm:text-[29px]"
            >
              {screenRecordPrompt.title}
            </h2>

            {/* Short gentle note */}
            <p
              id="screen-record-prompt-description"
              className="mt-2.5 font-sans text-[13.5px] leading-relaxed text-[#5C493B] sm:text-sm"
            >
              {screenRecordPrompt.description}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
