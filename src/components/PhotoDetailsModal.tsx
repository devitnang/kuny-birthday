"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { WordDrum, type DrumItem } from "@/components/ui/word-drum";

interface PhotoDetailsModalProps {
  isOpen: boolean;
  items: DrumItem[];
  initialIndex: number;
  sectionTitle?: string;
  onClose: () => void;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Full-screen interactive Photo Details overlay wrapping WordDrum with
 * Escape/Close dismissal and background scroll locking.
 */
export function PhotoDetailsModal({
  isOpen,
  items,
  initialIndex,
  sectionTitle,
  onClose,
}: PhotoDetailsModalProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverscroll = body.style.overscrollBehavior;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    html.style.overscrollBehavior = "none";
    body.style.overscrollBehavior = "none";
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overscrollBehavior = prevBodyOverscroll;
      body.style.paddingRight = prevBodyPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && items.length > 0 && (
        <motion.div
          key="photo-details-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={sectionTitle ? `${sectionTitle} photo details` : "Photo details viewer"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.12 : 0.32, ease: EASE_SMOOTH }}
          className="fixed inset-0 z-[70] overscroll-none bg-black"
        >
          {/* Top-left Close button (clear of WordDrum's top-right hint, hairlines, caption, and bottom bar) */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo details"
            className="fixed left-[max(5vw,env(safe-area-inset-left))] top-[max(2.6vh,max(1rem,env(safe-area-inset-top)))] z-[110] inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-white/25 bg-black/45 px-4 py-2 font-sans text-xs font-medium tracking-[0.14em] text-white/95 backdrop-blur-md transition hover:border-white/55 hover:bg-black/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="pointer-events-none h-4 w-4" aria-hidden="true" />
            <span>Close</span>
          </button>

          <WordDrum
            key={`word-drum-${initialIndex}-${items.length}`}
            items={items}
            spacing={20}
            initialIndex={initialIndex}
            autoFocus
            className="h-dvh w-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
