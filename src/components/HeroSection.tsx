"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { GalleryImage } from "@/lib/gallery";
import {
  HeroPortraitCutout,
  pickFeaturedYoungPortrait,
} from "@/components/HeroPortraitVisual";

interface HeroSectionProps {
  youngImages: GalleryImage[];
  isVisible: boolean;
  onExploreMemories: () => void;
  heroSlotRef?: React.RefObject<HTMLDivElement | null>;
  hideNativePortrait?: boolean;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const TITLE_LINES = [
  { text: "HAPPY", indentClass: "md:pl-10 lg:pl-14", baseDelay: 0.05, waveDelay: 0 },
  { text: "BIRTHDAY", indentClass: "mt-1 sm:mt-1.5", baseDelay: 0.24, waveDelay: 0.45 },
  {
    text: BIRTHDAY_CONFIG.recipientName.toUpperCase(),
    indentClass: "mt-1 sm:mt-1.5 md:pl-12 lg:pl-18",
    baseDelay: 0.54,
    waveDelay: 0.9,
  },
] as const;

const CUTE_ACCENTS = [
  { id: "s1", x: "-left-2.5 -top-3 sm:-left-7", delay: 0.4, duration: 2.9, kind: "star" as const },
  { id: "s2", x: "right-2 -top-4 sm:right-6", delay: 1.1, duration: 3.3, kind: "heart" as const },
  { id: "s3", x: "-right-2.5 bottom-1 sm:-right-7", delay: 0.8, duration: 3.1, kind: "star" as const },
] as const;

function AnimatedTitleWord({
  text,
  indentClass,
  baseDelay,
  waveDelay,
  isVisible,
  prefersReducedMotion,
  lineIndex,
}: {
  text: string;
  indentClass: string;
  baseDelay: number;
  waveDelay: number;
  isVisible: boolean;
  prefersReducedMotion: boolean | null;
  lineIndex: number;
}) {
  const letters = Array.from(text);

  return (
    <motion.span
      aria-hidden="true"
      animate={
        isVisible && !prefersReducedMotion
          ? { y: [0, -3.5, 0] }
          : { y: 0 }
      }
      transition={
        isVisible && !prefersReducedMotion
          ? {
              duration: 3.6,
              delay: baseDelay + 0.6 + waveDelay,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : undefined
      }
      className={`relative inline-flex flex-wrap justify-center md:justify-start ${indentClass}`}
    >
      {letters.map((char, idx) => {
        const tilt = (idx + lineIndex) % 2 === 0 ? -7 : 7;
        const hoverTilt = (idx + lineIndex) % 2 === 0 ? -9 : 9;

        return (
          <motion.span
            key={`${lineIndex}-${idx}-${char}`}
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 26, scale: 0.72, rotate: tilt }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                : isVisible
                  ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                  : { opacity: 0, y: 26, scale: 0.72, rotate: tilt }
            }
            transition={{
              type: "spring",
              stiffness: 290,
              damping: 17,
              mass: 0.72,
              delay: prefersReducedMotion ? 0 : baseDelay + idx * 0.042,
            }}
            whileHover={
              prefersReducedMotion
                ? undefined
                : {
                    y: -9,
                    scale: 1.18,
                    rotate: hoverTilt,
                    color: "#B43757",
                    transition: { type: "spring", stiffness: 460, damping: 14 },
                  }
            }
            whileTap={
              prefersReducedMotion
                ? undefined
                : { scale: 0.9, y: 1 }
            }
            className="inline-block cursor-default will-change-transform"
          >
            {char}
          </motion.span>
        );
      })}
    </motion.span>
  );
}

export function HeroSection({
  youngImages,
  isVisible,
  onExploreMemories,
  heroSlotRef,
  hideNativePortrait = false,
}: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const { featuredYoungImage, isSundaeCloseup } = pickFeaturedYoungPortrait(youngImages);

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#F4EFE9] px-6 py-16 sm:px-10"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-14 md:flex-row md:gap-12 lg:gap-16">
        {/* Left: Cute spring-animated hand-drawn burgundy stacked title */}
        <h1
          aria-label={`Happy Birthday ${BIRTHDAY_CONFIG.recipientName}`}
          className="font-display relative flex select-none flex-col items-center text-center text-[2.5rem] font-normal uppercase leading-[1.08] tracking-[0.03em] text-[#78333D] min-[375px]:text-[3.05rem] sm:text-[4.4rem] md:items-start md:text-left lg:text-[5.2rem]"
        >
          {/* Delicate twinkling sparkles & tiny heart around the title */}
          {isVisible && !prefersReducedMotion && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-0">
              {CUTE_ACCENTS.map((item) => (
                <motion.span
                  key={item.id}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{
                    opacity: [0.15, 0.85, 0.15],
                    scale: [0.75, 1.12, 0.75],
                    y: [0, -6, 0],
                    rotate: item.kind === "star" ? [0, 18, 0] : [-8, 8, -8],
                  }}
                  transition={{
                    duration: item.duration,
                    delay: item.delay + 0.7,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  className={`absolute ${item.x} text-[#C76D7E]`}
                >
                  {item.kind === "star" ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  )}
                </motion.span>
              ))}
            </span>
          )}

          {TITLE_LINES.map((line, lineIndex) => (
            <AnimatedTitleWord
              key={line.text}
              text={line.text}
              indentClass={line.indentClass}
              baseDelay={line.baseDelay}
              waveDelay={line.waveDelay}
              isVisible={isVisible}
              prefersReducedMotion={prefersReducedMotion}
              lineIndex={lineIndex}
            />
          ))}
        </h1>

        {/* Right: Cutout Portrait Anchor with Red Polka-Dot Party Hat + "open me" */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={
            prefersReducedMotion || isVisible
              ? { opacity: 1 }
              : { opacity: 0 }
          }
          transition={{ duration: 0.85, delay: 0.25, ease: EASE_SMOOTH }}
          className="flex flex-col items-center"
        >
          {/* Fixed-coordinate portrait anchor slot so scroll path start stays pixel-exact */}
          <div
            ref={heroSlotRef}
            role={hideNativePortrait ? "img" : undefined}
            aria-label={
              hideNativePortrait
                ? featuredYoungImage?.alt ?? "Portrait of Kuny wearing a party hat"
                : undefined
            }
            className="relative mt-12 h-48 w-40 sm:mt-14 sm:h-56 sm:w-48"
          >
            {!hideNativePortrait && (
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : { y: [0, -6, 0], rotate: [0, 1.2, 0, -1.2, 0] }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
                }
                className="relative h-full w-full"
              >
                <HeroPortraitCutout
                  featuredYoungImage={featuredYoungImage}
                  isSundaeCloseup={isSundaeCloseup}
                />
              </motion.div>
            )}
          </div>

          {/* Minimal "open me" pill trigger scrolls into Page 2 memories */}
          <button
            type="button"
            onClick={onExploreMemories}
            className="mt-7 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-[#6F6058] bg-transparent px-6 py-2 font-sans text-sm font-medium tracking-[0.04em] text-[#5C4E46] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#78333D] hover:bg-[#78333D] hover:text-[#FAF6F1] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#78333D]"
          >
            open me
          </button>
        </motion.div>
      </div>
    </section>
  );
}
