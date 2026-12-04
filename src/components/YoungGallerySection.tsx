"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Clock, Images, RotateCcw, Sparkles, X } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { GalleryImage } from "@/lib/gallery";
import { KeepsakeTinCan } from "@/components/KeepsakeTinCan";
import type { DrumItem } from "@/components/ui/word-drum";
import { PhotoDetailsModal } from "@/components/PhotoDetailsModal";
import {
  CherryPair,
  PicnicBasket,
  PinkLemonadeJar,
  RibbonScroll,
  ScrapbookNoteCard,
  WildflowerBouquet,
  type ScrapbookMotif,
} from "@/components/PicnicProps";

export interface ScrapbookCardItem {
  id: string;
  label: string;
  message: string;
  motif: ScrapbookMotif;
}

interface YoungGallerySectionProps {
  images: GalleryImage[];
  recipientName?: string;
  tapInstruction?: string;
  replayLabel?: string;
  finalMessageTitle?: string;
  finalMessageBody?: string;
  cards?: readonly ScrapbookCardItem[];
}

type ViewportTier = "xs" | "sm" | "md" | "lg";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
const POLAROID_SPRING = { type: "spring" as const, stiffness: 140, damping: 18, mass: 0.9 };

const POLAROID_FAN = [
  { xLg: -190, xMd: -162, xSm: -116, xXs: -88, yDesktop: -18, yMobile: -6, rotate: -6 },
  { xLg: 0, xMd: -54, xSm: -38, xXs: -29, yDesktop: -34, yMobile: -24, rotate: 0 },
  { xLg: 190, xMd: 54, xSm: 38, xXs: 29, yDesktop: -16, yMobile: -22, rotate: 6 },
  { xLg: 340, xMd: 162, xSm: 116, xXs: 88, yDesktop: 4, yMobile: -4, rotate: 11 },
];

// 6 compact square wax-sealed & flower-stamped cards fanned around the opened tin (matching 2.3s-4.2s storyboard)
const CARD_SLOTS = [
  { xDesktop: -166, xMobile: -114, xXs: -94, topDesktop: 52, topMobile: 42, rotate: -12, delay: 1.85 },
  { xDesktop: -176, xMobile: -122, xXs: -102, topDesktop: 144, topMobile: 120, rotate: 10, delay: 2.02 },
  { xDesktop: -116, xMobile: -82, xXs: -72, topDesktop: 236, topMobile: 198, rotate: -8, delay: 2.18 },
  { xDesktop: 166, xMobile: 114, xXs: 94, topDesktop: 50, topMobile: 42, rotate: 12, delay: 1.94 },
  { xDesktop: 176, xMobile: 122, xXs: 102, topDesktop: 144, topMobile: 120, rotate: -10, delay: 2.1 },
  { xDesktop: 116, xMobile: 82, xXs: 72, topDesktop: 236, topMobile: 198, rotate: 8, delay: 2.26 },
];

function getViewportTier(width: number): ViewportTier {
  if (width >= 1024) return "lg";
  if (width >= 640) return "md";
  if (width >= 430) return "sm";
  return "xs";
}

const AMBIENT_SPARKLES = [
  { id: 1, top: "18%", left: "16%", delay: 0.2, duration: 4.8 },
  { id: 2, top: "26%", left: "84%", delay: 1.1, duration: 5.4 },
  { id: 3, top: "64%", left: "12%", delay: 0.8, duration: 5.1 },
  { id: 4, top: "70%", left: "86%", delay: 1.7, duration: 4.9 },
];

export function YoungGallerySection({
  images,
  recipientName = BIRTHDAY_CONFIG.recipientName,
  tapInstruction = BIRTHDAY_CONFIG.youngSection.tapInstruction,
  replayLabel = BIRTHDAY_CONFIG.youngSection.replayLabel,
  finalMessageTitle = BIRTHDAY_CONFIG.youngSection.finalMessageTitle,
  finalMessageBody = BIRTHDAY_CONFIG.youngSection.finalMessageBody,
  cards = BIRTHDAY_CONFIG.youngSection.scrapbookNotes,
}: YoungGallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [tier, setTier] = useState<ViewportTier>("lg");
  const [pullOffset, setPullOffset] = useState(0);
  const [selectedNote, setSelectedNote] = useState<{ label: string; message: string } | null>(null);
  const [detailIndex, setDetailIndex] = useState<number | null>(null);
  const dragStartY = useRef<number | null>(null);
  const replayTimerRef = useRef<number | null>(null);

  const drumItems: DrumItem[] = useMemo(
    () =>
      images.map((img) => ({
        src: img.src,
        alt: img.alt,
        title: img.title,
        caption: img.dateLabel ? `${img.dateLabel} — ${img.caption}` : img.caption,
      })),
    [images],
  );

  useEffect(() => {
    const syncTier = () => setTier(getViewportTier(window.innerWidth));
    const rafId = window.requestAnimationFrame(syncTier);
    window.addEventListener("resize", syncTier, { passive: true });
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", syncTier);
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
      }
    };
  }, []);

  const isWide = tier === "lg" || tier === "md";

  const displayImages = images.slice(0, 4);

  const handleOpenTin = () => {
    if (!isOpen) {
      setPullOffset(0);
      setIsOpen(true);
    }
  };

  const handleCloseTin = () => {
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
      replayTimerRef.current = null;
    }
    setIsOpen(false);
    setSelectedNote(null);
    setPullOffset(0);
  };

  const handleReplay = () => {
    handleCloseTin();
    replayTimerRef.current = window.setTimeout(() => {
      setIsOpen(true);
      replayTimerRef.current = null;
    }, prefersReducedMotion ? 180 : 620);
  };

  const handleRingPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isOpen) return;
    dragStartY.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleRingPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isOpen || dragStartY.current === null) return;
    const deltaY = dragStartY.current - e.clientY;
    const clamped = Math.max(0, Math.min(54, deltaY));
    setPullOffset(clamped);
    if (deltaY >= 24) {
      dragStartY.current = null;
      handleOpenTin();
    }
  };

  const handleRingPointerUp = () => {
    if (dragStartY.current !== null && !isOpen) {
      dragStartY.current = null;
      handleOpenTin();
    }
  };

  const sectionRef = useRef<HTMLElement | null>(null);
  const isGalleryInView = useInView(sectionRef, { margin: "160px 0px" });
  const shouldAnimateLoop = isGalleryInView && !prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="young-gallery"
      className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-20 sm:py-24"
      style={{
        backgroundColor: "#FBF6EC",
        backgroundImage: `
          linear-gradient(90deg, rgba(168, 208, 186, 0.34) 50%, transparent 50%),
          linear-gradient(rgba(168, 208, 186, 0.34) 50%, transparent 50%)
        `,
        backgroundSize: "52px 52px",
      }}
    >
      {/* Warm lighting vignette & subtle paper grain */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 48%, rgba(255, 250, 238, 0.45) 0%, rgba(251, 246, 236, 0.12) 55%, rgba(212, 198, 176, 0.22) 100%)",
        }}
      />
      <div className="paper-grain pointer-events-none absolute inset-0 opacity-45" />

      {/* Top & bottom soft edge blends */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#FAF4EB] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#F8F1E6] to-transparent"
      />

      {/* Ambient gentle sparkles when opened */}
      {isOpen && shouldAnimateLoop && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {AMBIENT_SPARKLES.map((sp) => (
            <motion.span
              key={sp.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: [0.15, 0.75, 0.15], y: [0, -10, 0], scale: [0.85, 1.1, 0.85] }}
              transition={{ duration: sp.duration, delay: sp.delay, repeat: Infinity, ease: "easeInOut" }}
              style={{ top: sp.top, left: sp.left }}
              className="absolute text-[#D89BA7]"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
              </svg>
            </motion.span>
          ))}
        </div>
      )}

      <div className="relative z-20 mx-auto w-full max-w-4xl px-4 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, ease: EASE_SMOOTH }}
          className="mx-auto max-w-xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#DFCBB0] bg-[#FFFDF8]/92 px-4 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8F2345] shadow-xs backdrop-blur-xs">
            <Clock className="h-3.5 w-3.5" />
            {BIRTHDAY_CONFIG.youngSection.chapter}
          </span>
          <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#3F3027] sm:text-5xl">
            {BIRTHDAY_CONFIG.youngSection.title}
          </h2>
        </motion.div>

        {/* Interactive Picnic Table Stage */}
        <div
          className={`relative mx-auto mt-6 flex flex-col items-center justify-end transition-[padding] duration-700 sm:mt-8 ${
            isOpen ? "pb-16 pt-[186px] min-[390px]:pt-[215px] sm:pb-20 sm:pt-[270px]" : "pb-16 pt-10 sm:pb-20 sm:pt-12"
          }`}
        >
          {/* Gently Animated Picnic Corner Props */}
          <motion.div
            aria-hidden="true"
            animate={shouldAnimateLoop ? { rotate: [-6, -3, -6] } : { rotate: -6 }}
            transition={shouldAnimateLoop ? { duration: 6, repeat: Infinity, ease: "easeInOut" } : { duration: 0.25 }}
            className="pointer-events-none absolute left-0 top-0 z-10 sm:left-2 sm:top-2"
          >
            <WildflowerBouquet className="h-20 w-16 opacity-90 min-[390px]:h-24 min-[390px]:w-20 sm:h-40 sm:w-32" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            animate={shouldAnimateLoop ? { y: [0, -4, 0], rotate: [6, 8, 6] } : { y: 0, rotate: 6 }}
            transition={shouldAnimateLoop ? { duration: 5.5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.25 }}
            className="pointer-events-none absolute right-0 top-0 z-10 sm:right-4 sm:top-2"
          >
            <PinkLemonadeJar className="h-22 w-16 opacity-90 min-[390px]:h-26 min-[390px]:w-20 sm:h-44 sm:w-32" />
          </motion.div>

          <PicnicBasket className="pointer-events-none absolute -bottom-2 left-0 z-10 h-20 w-28 opacity-95 min-[390px]:h-22 min-[390px]:w-32 sm:bottom-0 sm:left-2 sm:h-36 sm:w-48" />

          <motion.div
            aria-hidden="true"
            animate={shouldAnimateLoop ? { rotate: [0, 3, 0, -2, 0] } : { rotate: 0 }}
            transition={shouldAnimateLoop ? { duration: 5.2, repeat: Infinity, ease: "easeInOut" } : { duration: 0.25 }}
            className="pointer-events-none absolute bottom-1 right-1 z-10 sm:bottom-4 sm:right-6"
          >
            <CherryPair className="h-14 w-14 opacity-95 min-[390px]:h-16 min-[390px]:w-16 sm:h-24 sm:w-24" />
          </motion.div>

          {/* Center Tin Can + Storyboard Pop-Out Collage */}
          <div className="relative z-30 flex flex-col items-center">
            <div className="relative h-[222px] w-[210px] min-[375px]:h-[242px] min-[375px]:w-[232px] sm:h-[292px] sm:w-[280px]">
              {/* Fanned Childhood Polaroids floating upward one-by-one (1.4s-2.0s in storyboard) */}
              <AnimatePresence>
                {isOpen &&
                  displayImages.map((image, idx) => {
                    const pos = POLAROID_FAN[idx] ?? POLAROID_FAN[1];
                    const targetX =
                      tier === "lg"
                        ? pos.xLg
                        : tier === "md"
                          ? pos.xMd
                          : tier === "sm"
                            ? pos.xSm
                            : pos.xXs;
                    const targetY = isWide ? pos.yDesktop : pos.yMobile;
                    const polaroidHalfW = tier === "lg" ? 78 : tier === "md" ? 68 : tier === "sm" ? 48 : 39;

                    return (
                      <motion.figure
                        key={image.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1, x: targetX, y: targetY, rotate: pos.rotate }
                            : { opacity: 0, x: 0, y: 120, scale: 0.36, rotate: 0 }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1,
                          rotate: pos.rotate,
                          x: targetX,
                          y: targetY,
                        }}
                        exit={
                          prefersReducedMotion
                            ? { opacity: 0 }
                            : { opacity: 0, x: 0, y: 120, scale: 0.36, rotate: 0 }
                        }
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.15 }
                            : { ...POLAROID_SPRING, delay: 1.05 + idx * 0.22 }
                        }
                        style={{
                          left: "50%",
                          bottom: "calc(100% + 20px)",
                          marginLeft: `-${polaroidHalfW}px`,
                        }}
                        className="group absolute z-[35]"
                      >
                        <button
                          type="button"
                          onClick={() => setDetailIndex(idx)}
                          aria-label={`View photo details for ${image.title}`}
                          className="paper-grain relative flex w-[78px] cursor-pointer touch-manipulation flex-col rounded-sm border border-[#DFCBB0] bg-[#FFFDF9] p-1 pb-2 text-left shadow-[0_18px_36px_-12px_rgba(63,48,39,0.34)] transition-transform duration-300 hover:-translate-y-2 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] min-[430px]:w-[96px] min-[430px]:p-1.5 min-[430px]:pb-2.5 sm:w-[136px] lg:w-[156px] lg:p-2 lg:pb-4"
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-[#EFE4D3]">
                            <Image
                              src={image.src}
                              alt={image.alt}
                              fill
                              sizes="(max-width: 640px) 102px, 156px"
                              className="object-cover"
                            />
                          </div>
                          <span className="mt-1.5 block font-script text-[12px] leading-tight text-[#8F2345] sm:mt-2 sm:text-base">
                            {image.title}
                          </span>
                        </button>
                      </motion.figure>
                    );
                  })}
              </AnimatePresence>

              {/* Rolled pink-ribbon scroll rising behind top-left rim (1.0s-1.3s in storyboard) */}
              <AnimatePresence>
                {isOpen && (
                  <motion.button
                    type="button"
                    onClick={() =>
                      setSelectedNote({
                        label: finalMessageTitle,
                        message: finalMessageBody,
                      })
                    }
                    aria-label={`Read birthday message scroll for ${recipientName}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, x: 42, y: 46, scale: 0.45 }
                    }
                    animate={{
                      opacity: 1,
                      x: tier === "lg" ? -88 : tier === "md" ? -64 : tier === "sm" ? -28 : -10,
                      y: tier === "lg" ? -26 : tier === "md" ? -22 : -16,
                      scale: tier === "lg" ? 1 : tier === "md" ? 0.88 : tier === "sm" ? 0.76 : 0.66,
                      rotate: -16,
                    }}
                    exit={{ opacity: 0, x: 42, y: 46, scale: 0.45 }}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.15 }
                        : { ...POLAROID_SPRING, delay: 0.78 }
                    }
                    style={{ left: 0, top: 0 }}
                    className="absolute z-[28] cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-[#8F2345]"
                  >
                    <RibbonScroll className="h-14 w-32 drop-shadow-md sm:h-16 sm:w-36" />
                  </motion.button>
                )}
              </AnimatePresence>

              {/* 6 Interactive Wax-Sealed & Floral Stamp Mini-Cards around the tin (2.0s-3.7s in storyboard) */}
              <AnimatePresence>
                {isOpen &&
                  cards.slice(0, CARD_SLOTS.length).map((card, idx) => {
                    const slot = CARD_SLOTS[idx];
                    const targetX =
                      isWide ? slot.xDesktop : tier === "xs" ? slot.xXs : slot.xMobile;
                    const targetTop = isWide ? slot.topDesktop : slot.topMobile;

                    return (
                      <motion.div
                        key={card.id}
                        initial={
                          prefersReducedMotion
                            ? { opacity: 1, x: targetX }
                            : { opacity: 0, x: 0, y: -30, scale: 0.3, rotate: 0 }
                        }
                        animate={{
                          opacity: 1,
                          x: targetX,
                          y: 0,
                          scale: 1,
                          rotate: slot.rotate,
                        }}
                        exit={{ opacity: 0, x: 0, y: -20, scale: 0.3 }}
                        transition={
                          prefersReducedMotion
                            ? { duration: 0.15 }
                            : { ...POLAROID_SPRING, delay: slot.delay }
                        }
                        style={{
                          left: "50%",
                          top: targetTop,
                          marginLeft: isWide ? "-28px" : tier === "xs" ? "-22px" : "-24px",
                        }}
                        className="absolute z-[36]"
                      >
                        <ScrapbookNoteCard
                          label={card.label}
                          motif={card.motif}
                          isActive={selectedNote?.label === card.label}
                          onClick={() =>
                            setSelectedNote((prev) =>
                              prev?.label === card.label
                                ? null
                                : { label: card.label, message: card.message },
                            )
                          }
                        />
                      </motion.div>
                    );
                  })}
              </AnimatePresence>

              {/* Floating Vintage Note Popover when clicking any mini sealed card or the ribbon scroll */}
              <AnimatePresence>
                {selectedNote && (
                  <motion.div
                    role="status"
                    initial={{ opacity: 0, y: 10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.94 }}
                    className="paper-grain absolute left-1/2 top-1/2 z-50 w-[min(calc(100vw-2.5rem),18rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl border border-[#DFCBB0] bg-[#FFFDF8]/95 px-5 py-4 text-center shadow-xl backdrop-blur-xs sm:w-72"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedNote(null)}
                      aria-label="Close card message"
                      className="absolute right-2 top-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#6E594B] transition hover:bg-[#FAF0E1] hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                    <p className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8F2345]">
                      <Sparkles className="h-3 w-3" />
                      <span>{selectedNote.label}</span>
                    </p>
                    <p className="mt-2 font-serif text-base italic leading-relaxed text-[#4E3B31] sm:text-lg">
                      {selectedNote.message}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Gently scaled tin when open (matching 1.3s-4.2s storyboard proportion) */}
              <motion.div
                animate={
                  isOpen
                    ? { scale: isWide ? 0.9 : 0.86, y: 14 }
                    : { scale: 1, y: 0 }
                }
                transition={{ duration: prefersReducedMotion ? 0.15 : 0.7, ease: EASE_SMOOTH }}
              >
                <KeepsakeTinCan
                  recipientName={recipientName}
                  isOpen={isOpen}
                  pullOffset={pullOffset}
                  prefersReducedMotion={prefersReducedMotion}
                  onTapCan={handleOpenTin}
                  onRingPointerDown={handleRingPointerDown}
                  onRingPointerMove={handleRingPointerMove}
                  onRingPointerUp={handleRingPointerUp}
                />
              </motion.div>
            </div>

            {/* Bottom Instruction / Replay Controls (clear of bottom cards and corner props) */}
            <div className="relative z-30 mt-14 flex flex-col items-center gap-3 text-center sm:mt-16">
              {!isOpen ? (
                <button
                  type="button"
                  onClick={handleOpenTin}
                  className="inline-flex min-h-[44px] cursor-pointer items-center justify-center bg-transparent px-4 py-2 font-serif text-base italic tracking-[0.04em] text-[#5C4A3E] transition-colors duration-200 hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                >
                  {tapInstruction}
                </button>
              ) : (
                <motion.div
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: prefersReducedMotion ? 0 : 2.3 }}
                  className="flex flex-col items-center gap-2.5"
                >
                  <p className="font-serif text-sm italic text-[#6E5849]">
                    Tap any photo for details, or tap the ribbon &amp; sealed mini cards
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleReplay}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#8F2345] px-5 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFFDF8] shadow-sm transition hover:bg-[#731A36] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{replayLabel}</span>
                    </button>
                    {drumItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setDetailIndex(0)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#8F2345]/25 bg-[#FFFDF8]/95 px-5 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8F2345] shadow-xs transition hover:border-[#8F2345]/50 hover:bg-[#8F2345] hover:text-[#FFFDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                      >
                        <Images className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View Photo Details</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={handleCloseTin}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#DFCBB0] bg-[#FFFDF8]/95 px-5 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E5849] shadow-xs transition hover:border-[#8F2345]/45 hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                    >
                      <span>Close tin</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PhotoDetailsModal
        isOpen={detailIndex !== null}
        items={drumItems}
        initialIndex={detailIndex ?? 0}
        sectionTitle={BIRTHDAY_CONFIG.youngSection.title}
        onClose={() => setDetailIndex(null)}
      />
    </section>
  );
}
