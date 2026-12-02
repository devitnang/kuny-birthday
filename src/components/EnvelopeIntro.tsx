"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import { BotanicalCluster, WaxSeal } from "@/components/BotanicalAccent";
import {
  EnvelopeFloralBloom,
  FLOWER_SPRITE_PATHS,
} from "@/components/EnvelopeFloralBloom";

type EnvelopeStage =
  | "idle"
  | "unsealing"
  | "flapOpening"
  | "letterRising"
  | "floralBloom"
  | "letterExpanded";

interface EnvelopeIntroProps {
  onEnterSite: () => void;
  disableEscapeShortcut?: boolean;
}

const SPARKLES = [
  { id: 1, top: "12%", left: "14%", size: 12, duration: "5.4s", delay: "0.2s", kind: "star" as const },
  { id: 2, top: "20%", left: "82%", size: 10, duration: "6.1s", delay: "1.1s", kind: "dot" as const },
  { id: 3, top: "34%", left: "9%", size: 8, duration: "4.8s", delay: "0.8s", kind: "dot" as const },
  { id: 4, top: "28%", left: "90%", size: 13, duration: "5.9s", delay: "2.0s", kind: "star" as const },
  { id: 5, top: "68%", left: "11%", size: 11, duration: "6.4s", delay: "1.4s", kind: "star" as const },
  { id: 6, top: "76%", left: "86%", size: 9, duration: "5.2s", delay: "0.5s", kind: "dot" as const },
  { id: 7, top: "82%", left: "22%", size: 8, duration: "5.8s", delay: "2.4s", kind: "dot" as const },
  { id: 8, top: "14%", left: "48%", size: 9, duration: "6.8s", delay: "1.7s", kind: "dot" as const },
  { id: 9, top: "62%", left: "91%", size: 12, duration: "5.1s", delay: "0.9s", kind: "star" as const },
  { id: 10, top: "88%", left: "71%", size: 10, duration: "6.2s", delay: "1.9s", kind: "star" as const },
  { id: 11, top: "45%", left: "16%", size: 7, duration: "4.9s", delay: "2.8s", kind: "dot" as const },
  { id: 12, top: "48%", left: "84%", size: 7, duration: "5.7s", delay: "0.3s", kind: "dot" as const },
];

const EASE_CINEMATIC: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function EnvelopeIntro({
  onEnterSite,
  disableEscapeShortcut = false,
}: EnvelopeIntroProps) {
  const prefersReducedMotion = useReducedMotion();
  const [stage, setStage] = useState<EnvelopeStage>("idle");
  const [flapBehindLetter, setFlapBehindLetter] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    // Pre-decode all 8 watercolor flower sprites while the envelope sits idle
    for (const src of FLOWER_SPRITE_PATHS) {
      const img = new window.Image();
      img.src = src;
    }
    return () => clearTimers();
  }, [clearTimers]);

  const handleSkip = useCallback(() => {
    clearTimers();
    onEnterSite();
  }, [clearTimers, onEnterSite]);

  useEffect(() => {
    if (disableEscapeShortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disableEscapeShortcut, handleSkip]);

  const handleOpenEnvelope = useCallback(() => {
    if (stage !== "idle") return;

    if (prefersReducedMotion) {
      setFlapBehindLetter(true);
      setStage("letterExpanded");
      return;
    }

    setStage("unsealing");

    const t1 = window.setTimeout(() => {
      setStage("flapOpening");
    }, 260);

    // Swap top-flap z-index cleanly once it swings past 90 degrees
    const t2 = window.setTimeout(() => {
      setFlapBehindLetter(true);
    }, 600);

    const t3 = window.setTimeout(() => {
      setStage("letterRising");
    }, 820);

    // Full-screen shower of flowers blooming before smoothly parting left & right
    const t4 = window.setTimeout(() => {
      setStage("floralBloom");
    }, 950);

    const t5 = window.setTimeout(() => {
      setStage("letterExpanded");
    }, 3350);

    timersRef.current.push(t1, t2, t3, t4, t5);
  }, [prefersReducedMotion, stage]);

  const isOpening = stage !== "idle";
  const isFlapOpen =
    stage === "flapOpening" ||
    stage === "letterRising" ||
    stage === "floralBloom" ||
    stage === "letterExpanded";
  const isLetterRising =
    stage === "letterRising" ||
    stage === "floralBloom" ||
    stage === "letterExpanded";
  const isFloralBloom = stage === "floralBloom";

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Birthday envelope invitation for Kuny"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: prefersReducedMotion ? 0.15 : 0.65, ease: EASE_CINEMATIC } }}
      className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto overflow-x-hidden bg-dotted-cream px-4 pb-10 pt-16 sm:pt-20"
    >
      {/* Ambient radial lighting — brightens smoothly as the letter opens */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isOpening ? 1 : 0.78,
          scale: isOpening ? 1.12 : 1,
        }}
        transition={{ duration: 1.1, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 46%, rgba(255, 251, 244, 0.92) 0%, rgba(248, 241, 230, 0.45) 48%, rgba(212, 189, 162, 0.28) 100%)",
        }}
      />

      {/* Subtle warm halo directly behind the envelope/letter */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isOpening ? 0.95 : 0.45,
          scale: isOpening ? 1.2 : 1,
        }}
        transition={{ duration: 1, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl sm:h-[560px] sm:w-[560px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 245, 228, 0.95) 0%, rgba(243, 219, 204, 0.38) 45%, transparent 75%)",
        }}
      />

      {/* Decorative floating sparkles */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
          {SPARKLES.map((item) => (
            <span
              key={item.id}
              className="animate-sparkle absolute text-[#B99E86]"
              style={
                {
                  top: item.top,
                  left: item.left,
                  "--sparkle-duration": item.duration,
                  "--sparkle-delay": item.delay,
                } as React.CSSProperties
              }
            >
              {item.kind === "star" ? (
                <svg width={item.size} height={item.size} viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
                </svg>
              ) : (
                <span
                  className="block rounded-full bg-[#C7AB91]/70"
                  style={{ width: item.size * 0.55, height: item.size * 0.55 }}
                />
              )}
            </span>
          ))}
        </div>
      )}

      {/* Top-right Skip Intro button */}
      <div className="fixed right-5 top-5 z-50 sm:right-9 sm:top-8">
        <button
          type="button"
          onClick={handleSkip}
          className="group inline-flex items-center gap-1.5 rounded-full border border-[#8B7563]/25 bg-[#FAF4EA]/85 px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.2em] text-[#8B7563] backdrop-blur-sm transition-all duration-200 hover:border-[#8B7563]/50 hover:bg-[#FFFDF9] hover:text-[#654E3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
        >
          <span>{BIRTHDAY_CONFIG.envelope.skipLabel}</span>
        </button>
      </div>

      {/* Full-screen floral bloom overlay right before letter expands */}
      <AnimatePresence>
        {isFloralBloom && !prefersReducedMotion && (
          <EnvelopeFloralBloom key="envelope-floral-bloom" />
        )}
      </AnimatePresence>

      {/* Stage 1-5: Envelope, Rising Letter & Full-Screen Floral Bloom | Stage 6: Unfolded Letter Card */}
      <AnimatePresence mode="wait">
        {stage !== "letterExpanded" ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={
              isFloralBloom
                ? { opacity: 0.55, y: 4, scale: 0.94 }
                : { opacity: 1, y: 0, scale: 1 }
            }
            exit={{
              opacity: 0,
              scale: 0.96,
              y: -16,
              transition: { duration: prefersReducedMotion ? 0.12 : 0.22, ease: EASE_CINEMATIC },
            }}
            transition={{ duration: 0.75, ease: EASE_CINEMATIC }}
            className="relative z-20 my-auto flex shrink-0 flex-col items-center"
          >
            {/* Floating animation wrapper */}
            <motion.div
              animate={
                stage === "idle" && !prefersReducedMotion
                  ? { y: [0, -8, 0] }
                  : { y: 0 }
              }
              transition={
                stage === "idle" && !prefersReducedMotion
                  ? { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.45, ease: EASE_CINEMATIC }
              }
              className="relative flex flex-col items-center"
            >
              {/* Envelope clickable trigger */}
              <button
                type="button"
                onClick={handleOpenEnvelope}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                disabled={isOpening}
                aria-label="Open romantic birthday envelope for Kuny"
                className="group relative cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#8F2345] disabled:cursor-default"
                style={{ perspective: "1400px" }}
              >
                {/* Envelope geometry container */}
                <div className="relative aspect-[426/292] w-[min(calc(100vw-2rem),312px)] sm:h-[268px] sm:w-[392px] md:h-[292px] md:w-[426px]">
                  {/* Back paper panel (z-10) */}
                  <div
                    className="paper-grain absolute inset-0 z-10 rounded-lg border border-[#DEC9AC] shadow-[0_18px_40px_-14px_rgba(92,69,48,0.22)]"
                    style={{
                      background:
                        "linear-gradient(160deg, #EEDCC3 0%, #E6CFAF 55%, #DFC6A3 100%)",
                    }}
                  >
                    {/* Subtle inside-top border trim */}
                    <div className="absolute inset-x-3 top-2 bottom-3 rounded border border-[#D4BC9B]/60" />
                  </div>

                  {/* Rising Letter Sheet tucked inside pocket (z-20) */}
                  <motion.div
                    initial={{ y: "4%", opacity: 0.96 }}
                    animate={
                      isLetterRising
                        ? { y: "-58%", opacity: 1 }
                        : { y: "4%", opacity: 0.96 }
                    }
                    transition={{ duration: 0.85, ease: EASE_CINEMATIC }}
                    className="paper-grain pointer-events-none absolute inset-x-4 bottom-2 z-20 flex h-[86%] flex-col items-center justify-start rounded-md border border-[#E5D3B8] bg-[#FFFDF8] px-6 pt-5 shadow-[0_8px_24px_rgba(88,66,46,0.12)] sm:inset-x-6 sm:pt-7"
                  >
                    <div className="w-full border border-[#EBDDCA] p-3 text-center sm:p-4">
                      <p className="font-sans text-[9px] uppercase tracking-[0.26em] text-[#A28A76] sm:text-[10px]">
                        {BIRTHDAY_CONFIG.letter.eyebrow}
                      </p>
                      <p className="mt-1.5 font-script text-xl text-[#8F2345] sm:text-2xl">
                        {BIRTHDAY_CONFIG.letter.greeting}
                      </p>
                      <p className="mt-1.5 line-clamp-2 font-serif text-xs italic leading-relaxed text-[#7A6351] sm:text-sm">
                        {BIRTHDAY_CONFIG.letter.paragraphs[0]}
                      </p>
                    </div>
                  </motion.div>

                  {/* Front Pocket: Left, Right, and Bottom triangular flaps (z-30) */}
                  <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-lg">
                    <svg
                      viewBox="0 0 400 274"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient id="leftFlapGrad" x1="0%" y1="0%" x2="100%" y2="50%">
                          <stop offset="0%" stopColor="#F5E9D6" />
                          <stop offset="100%" stopColor="#EBDBC2" />
                        </linearGradient>
                        <linearGradient id="rightFlapGrad" x1="100%" y1="0%" x2="0%" y2="50%">
                          <stop offset="0%" stopColor="#F4E7D2" />
                          <stop offset="100%" stopColor="#E9D8BE" />
                        </linearGradient>
                        <linearGradient id="bottomFlapGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                          <stop offset="0%" stopColor="#F7ECDC" />
                          <stop offset="45%" stopColor="#F3E5D0" />
                          <stop offset="100%" stopColor="#EAD8BE" />
                        </linearGradient>
                        <filter id="pocketShadow" x="-5%" y="-5%" width="110%" height="110%">
                          <feDropShadow dx="0" dy="-2" stdDeviation="3" floodColor="#755A42" floodOpacity="0.12" />
                        </filter>
                      </defs>

                      {/* Left fold */}
                      <polygon
                        points="0,0 208,144 0,274"
                        fill="url(#leftFlapGrad)"
                        stroke="#DEC9AC"
                        strokeWidth="1"
                      />
                      {/* Right fold */}
                      <polygon
                        points="400,0 192,144 400,274"
                        fill="url(#rightFlapGrad)"
                        stroke="#DEC9AC"
                        strokeWidth="1"
                      />
                      {/* Bottom pocket fold overlapping center */}
                      <polygon
                        points="0,274 200,118 400,274"
                        fill="url(#bottomFlapGrad)"
                        stroke="#DEC9AC"
                        strokeWidth="1.1"
                        filter="url(#pocketShadow)"
                      />
                    </svg>

                    {/* Paper texture & decorative botanical floral sprigs on the envelope */}
                    <div className="paper-grain absolute inset-0 opacity-65" />

                    {/* Bottom-left floral & lavender cluster */}
                    <BotanicalCluster className="absolute -bottom-3 -left-3 h-28 w-32 opacity-90 sm:-bottom-4 sm:-left-4 sm:h-36 sm:w-40" />

                    {/* Top-right / side delicate tucked floral cluster */}
                    <BotanicalCluster
                      flip
                      className="absolute -right-4 bottom-2 h-24 w-28 rotate-[16deg] opacity-80 sm:h-32 sm:w-36"
                    />
                  </div>

                  {/* Hinged Top Triangular Flap (3D rotateX) */}
                  <motion.div
                    initial={{ rotateX: 0 }}
                    animate={{ rotateX: isFlapOpen ? 176 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.78,
                      ease: EASE_CINEMATIC,
                    }}
                    style={{
                      transformOrigin: "top center",
                      transformStyle: "preserve-3d",
                      zIndex: flapBehindLetter ? 15 : 40,
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                  >
                    {/* Front face of top flap */}
                    <div
                      className="absolute inset-0"
                      style={{ backfaceVisibility: "hidden" }}
                    >
                      <svg
                        viewBox="0 0 400 160"
                        preserveAspectRatio="none"
                        className="h-full w-full drop-shadow-[0_6px_12px_rgba(92,70,50,0.16)]"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="topFlapGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                            <stop offset="0%" stopColor="#F7ECDC" />
                            <stop offset="70%" stopColor="#F1E1C9" />
                            <stop offset="100%" stopColor="#E9D6BA" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0,4 Q0,0 6,0 L394,0 Q400,0 400,4 L212,146 Q200,155 188,146 Z"
                          fill="url(#topFlapGrad)"
                          stroke="#DBC4A5"
                          strokeWidth="1.2"
                        />
                        {/* Subtle inner envelope crease highlight */}
                        <path
                          d="M14,6 L200,141 L386,6"
                          fill="none"
                          stroke="#FAF3E8"
                          strokeOpacity="0.65"
                          strokeWidth="1.1"
                        />
                      </svg>
                    </div>

                    {/* Inner lining face visible after flap rotates open */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: "hidden",
                        transform: "rotateX(180deg)",
                      }}
                    >
                      <svg
                        viewBox="0 0 400 160"
                        preserveAspectRatio="none"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <path
                          d="M0,4 Q0,0 6,0 L394,0 Q400,0 400,4 L212,146 Q200,155 188,146 Z"
                          fill="#EDE0CC"
                          stroke="#D8C2A4"
                          strokeWidth="1"
                        />
                        {/* Soft romantic diagonal lining pattern */}
                        <path
                          d="M40,12 L200,130 L360,12"
                          fill="none"
                          stroke="#D5BC9B"
                          strokeDasharray="3 4"
                          strokeWidth="1"
                        />
                      </svg>
                    </div>
                  </motion.div>

                  {/* Circular Burgundy Wax Seal with Heart Icon (z-50) */}
                  <motion.div
                    initial={{ scale: 1, opacity: 1 }}
                    animate={
                      isOpening
                        ? { scale: 0.45, opacity: 0, rotate: -14 }
                        : isHovered
                          ? { scale: 1.08, opacity: 1, y: -2 }
                          : { scale: 1, opacity: 1, y: 0 }
                    }
                    transition={{ duration: 0.34, ease: EASE_CINEMATIC }}
                    className="absolute left-1/2 top-[53%] z-50 h-16 w-16 -translate-x-1/2 -translate-y-1/2 sm:h-[74px] sm:w-[74px]"
                  >
                    {/* Soft glow halo on hover */}
                    <span
                      aria-hidden="true"
                      className={`absolute -inset-2 rounded-full bg-[#8F2345]/20 blur-md transition-opacity duration-300 ${
                        isHovered && !isOpening ? "opacity-100" : "opacity-0"
                      }`}
                    />
                    <WaxSeal className="h-full w-full" isHovered={isHovered} />
                  </motion.div>
                </div>
              </button>

              {/* Soft floating shadow underneath envelope */}
              <motion.div
                aria-hidden="true"
                animate={
                  stage === "idle" && !prefersReducedMotion
                    ? { scale: [1, 0.92, 1], opacity: [0.34, 0.22, 0.34] }
                    : { scale: 0.98, opacity: 0.24 }
                }
                transition={
                  stage === "idle" && !prefersReducedMotion
                    ? { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.4 }
                }
                className="mt-7 h-5 w-[240px] rounded-full bg-[#7A5E47]/35 blur-xl sm:mt-8 sm:w-[320px]"
              />
            </motion.div>

            {/* Prompt Typography below envelope */}
            <motion.div
              animate={{
                opacity: isOpening ? 0 : 1,
                y: isOpening ? 8 : 0,
              }}
              transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
              className="mt-5 flex flex-col items-center text-center sm:mt-6"
            >
              <p className="font-serif text-[26px] italic tracking-wide text-[#8B7563] sm:text-[32px]">
                {BIRTHDAY_CONFIG.envelope.promptTitle}
              </p>
              <button
                type="button"
                onClick={handleOpenEnvelope}
                disabled={isOpening}
                className="mt-2 inline-flex min-h-[44px] cursor-pointer items-center justify-center px-3 font-sans text-[11px] font-semibold tracking-[0.28em] text-[#6E594B] transition-colors hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F2345] sm:text-xs"
              >
                {BIRTHDAY_CONFIG.envelope.clickHint}
              </button>
            </motion.div>
          </motion.div>
        ) : (
          /* Unfolded / Expanded Romantic Letter Card */
          <motion.article
            key="letter-card"
            initial={{ opacity: 0, y: 22, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 0.98 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 1.15,
              ease: [0.32, 0.04, 0.2, 1],
            }}
            className="paper-grain relative z-30 my-auto w-full max-w-xl shrink-0 overflow-hidden rounded-2xl border border-[#DFCBB0] bg-[#FFFDF8] p-5 shadow-[0_28px_70px_-18px_rgba(88,63,43,0.24)] sm:p-8"
          >
            {/* Corner floral details inside letter card */}
            <BotanicalCluster className="pointer-events-none absolute -bottom-6 -left-6 h-32 w-36 opacity-55" />
            <BotanicalCluster
              flip
              className="pointer-events-none absolute -top-6 -right-6 h-28 w-32 rotate-180 opacity-45"
            />

            {/* Delicate inner double frame */}
            <div className="relative rounded-xl border border-[#E9DAC3] bg-[#FFFDF9]/85 px-5 py-6 backdrop-blur-[2px] sm:px-8 sm:py-7">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 0.22, duration: 0.7 }}
                className="flex items-center justify-between gap-3 border-b border-[#EDE0CE] pb-3.5"
              >
                <span className="inline-flex items-center gap-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9A826F] sm:text-[11px]">
                  <Sparkles className="h-3.5 w-3.5 text-[#8F2345]" />
                  {BIRTHDAY_CONFIG.letter.eyebrow}
                </span>
                <span className="h-7 w-7 opacity-90">
                  <WaxSeal className="h-full w-full" />
                </span>
              </motion.div>

              <motion.h2
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 0.34, duration: 0.7 }}
                className="mt-4 font-script text-3xl text-[#8F2345] sm:text-4xl"
              >
                {BIRTHDAY_CONFIG.letter.greeting}
              </motion.h2>

              <div className="mt-3.5 space-y-3 font-serif text-[17px] leading-relaxed text-[#5C493B] sm:text-[18.5px]">
                {BIRTHDAY_CONFIG.letter.paragraphs.map((paragraph, index) => (
                  <motion.p
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : 0.48 + index * 0.14,
                      duration: 0.7,
                    }}
                  >
                    {paragraph}
                  </motion.p>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 0.9, duration: 0.7 }}
                className="mt-5 border-t border-[#EDE0CE] pt-4"
              >
                <p className="font-serif text-base italic text-[#8B7563]">
                  {BIRTHDAY_CONFIG.letter.closing}
                </p>
                <p className="mt-0.5 font-script text-2xl text-[#6A4D3E]">
                  {BIRTHDAY_CONFIG.letter.signature}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: prefersReducedMotion ? 0 : 1.05, duration: 0.7 }}
                className="mt-6 flex flex-wrap items-center justify-between gap-4"
              >
                <button
                  type="button"
                  onClick={onEnterSite}
                  className="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#8F2345] px-7 py-3.5 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#FFFDF9] shadow-[0_12px_28px_-8px_rgba(143,35,69,0.5)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#761B38] hover:shadow-[0_16px_32px_-8px_rgba(143,35,69,0.62)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] sm:w-auto"
                >
                  <span>{BIRTHDAY_CONFIG.letter.enterButton}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </motion.div>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
