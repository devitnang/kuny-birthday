"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Delete, Lock, Unlock } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import { BotanicalCluster, WaxSeal } from "@/components/BotanicalAccent";
import {
  EnvelopeFloralBloom,
  FLOWER_SPRITE_PATHS,
} from "@/components/EnvelopeFloralBloom";
import { AmbientSnowfall } from "@/components/AmbientSnowfall";

const UNLOCK_PIN = "1901";

const PASSCODE_KEYS = [
  { digit: "1", letters: "" },
  { digit: "2", letters: "ABC" },
  { digit: "3", letters: "DEF" },
  { digit: "4", letters: "GHI" },
  { digit: "5", letters: "JKL" },
  { digit: "6", letters: "MNO" },
  { digit: "7", letters: "PQRS" },
  { digit: "8", letters: "TUV" },
  { digit: "9", letters: "WXYZ" },
] as const;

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
  const [pin, setPin] = useState("");
  const [hasPinError, setHasPinError] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const timersRef = useRef<number[]>([]);
  const pinTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
    if (pinTimerRef.current !== null) {
      window.clearTimeout(pinTimerRef.current);
      pinTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    // Pre-decode floral sprites and lock-screen background photo while envelope sits idle
    for (const src of [...FLOWER_SPRITE_PATHS, "/assets/images/IMG_8374.jpg"]) {
      const img = new window.Image();
      img.src = src;
    }
    return () => clearTimers();
  }, [clearTimers]);

  const handleSkip = useCallback(() => {
    clearTimers();
    setFlapBehindLetter(true);
    setStage("letterExpanded");
  }, [clearTimers]);

  useEffect(() => {
    if (disableEscapeShortcut || stage === "letterExpanded") return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleSkip();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [disableEscapeShortcut, handleSkip, stage]);

  const handlePinInputChange = useCallback(
    (rawValue: string) => {
      if (isUnlocked || hasPinError) return;
      const digits = rawValue.replace(/\D/g, "").slice(0, 4);
      setPin(digits);

      if (digits.length === 4) {
        if (digits === UNLOCK_PIN) {
          setIsUnlocked(true);
          pinTimerRef.current = window.setTimeout(() => {
            pinTimerRef.current = null;
            onEnterSite();
          }, prefersReducedMotion ? 80 : 240);
        } else {
          setHasPinError(true);
          pinTimerRef.current = window.setTimeout(() => {
            pinTimerRef.current = null;
            setHasPinError(false);
            setPin("");
          }, 560);
        }
      }
    },
    [hasPinError, isUnlocked, onEnterSite, prefersReducedMotion],
  );

  const handleDigitPress = useCallback(
    (digit: string) => {
      handlePinInputChange(`${pin}${digit}`);
    },
    [handlePinInputChange, pin],
  );

  const handleDeleteDigit = useCallback(() => {
    if (isUnlocked || hasPinError) return;
    setPin((prev) => prev.slice(0, -1));
  }, [hasPinError, isUnlocked]);

  useEffect(() => {
    if (stage !== "letterExpanded") return;

    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (/^[0-9]$/.test(event.key)) {
        event.preventDefault();
        handleDigitPress(event.key);
      } else if (event.key === "Backspace") {
        event.preventDefault();
        handleDeleteDigit();
      }
    };

    window.addEventListener("keydown", onWindowKeyDown);
    return () => {
      window.removeEventListener("keydown", onWindowKeyDown);
    };
  }, [handleDeleteDigit, handleDigitPress, stage]);

  const handleBackToEnvelope = useCallback(() => {
    clearTimers();
    setPin("");
    setHasPinError(false);
    setIsUnlocked(false);
    setFlapBehindLetter(false);
    setStage("idle");
  }, [clearTimers]);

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
    }, 240);

    // Swap top-flap z-index cleanly once it swings past 90 degrees
    const t2 = window.setTimeout(() => {
      setFlapBehindLetter(true);
    }, 600);

    const t3 = window.setTimeout(() => {
      setStage("letterRising");
    }, 720);

    // Full-screen shower of flowers blooms after the open flap & rising letter moment is clearly visible
    const t4 = window.setTimeout(() => {
      setStage("floralBloom");
    }, 1550);

    const t5 = window.setTimeout(() => {
      setStage("letterExpanded");
    }, 3950);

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
      className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto overflow-x-hidden overscroll-contain bg-dotted-cream pb-[max(2.5rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(4rem,calc(env(safe-area-inset-top)+2.75rem))] sm:pt-[max(5rem,calc(env(safe-area-inset-top)+3rem))]"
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

      {/* Subtle warm halo directly behind the envelope/letter (pure radial-gradient avoids full-screen blur-3xl) */}
      <motion.div
        aria-hidden="true"
        animate={{
          opacity: isOpening ? 0.95 : 0.45,
          scale: isOpening ? 1.2 : 1,
        }}
        transition={{ duration: 1, ease: EASE_CINEMATIC }}
        className="pointer-events-none fixed left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full sm:h-[560px] sm:w-[560px]"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 245, 228, 0.95) 0%, rgba(243, 219, 204, 0.38) 45%, transparent 72%)",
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

      {/* Top-right Skip Intro button (jumps cleanly to the PIN lock screen) */}
      {stage !== "letterExpanded" && (
        <div className="fixed right-[max(1.25rem,env(safe-area-inset-right))] top-[max(1.25rem,env(safe-area-inset-top))] z-50 sm:right-[max(2.25rem,env(safe-area-inset-right))] sm:top-[max(2rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={handleSkip}
            className="group inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-1.5 rounded-full border border-[#8B7563]/25 bg-[#FAF4EA]/85 px-4 py-2 font-sans text-[11px] font-semibold tracking-[0.2em] text-[#8B7563] backdrop-blur-sm transition-all duration-200 hover:border-[#8B7563]/50 hover:bg-[#FFFDF9] hover:text-[#654E3E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] sm:min-h-[38px]"
          >
            <span>{BIRTHDAY_CONFIG.envelope.skipLabel}</span>
          </button>
        </div>
      )}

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
                className="group relative cursor-pointer touch-manipulation rounded-xl focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#8F2345] disabled:cursor-default"
              >
                {/* Envelope geometry container (flat stacking context preserves clean z-index layers while flap handles its own 3D fold) */}
                <div
                  className="relative aspect-[426/292] w-[min(calc(100vw-2rem),312px)] sm:h-[268px] sm:w-[392px] md:h-[292px] md:w-[426px]"
                  style={{ perspective: "1400px", WebkitPerspective: 1400 }}
                >
                  {/* Back paper panel & inner dotted throat lining (z-10) */}
                  <div
                    className="paper-grain absolute inset-[1px] z-10 overflow-hidden rounded-[7px] shadow-[0_18px_40px_-14px_rgba(92,69,48,0.22)]"
                    style={{
                      backgroundColor: "#E8D4B7",
                      backgroundImage:
                        "radial-gradient(rgba(255, 250, 240, 0.72) 1.55px, transparent 1.55px), linear-gradient(160deg, #EEDCC3 0%, #E4CCB0 55%, #DBC19E 100%)",
                      backgroundSize: "16px 16px, 100% 100%",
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
                    animate={{ rotateX: isFlapOpen ? 180 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.74,
                      ease: EASE_CINEMATIC,
                    }}
                    style={{
                      transformOrigin: "top center",
                      transformStyle: "preserve-3d",
                      WebkitTransformStyle: "preserve-3d",
                      zIndex: flapBehindLetter ? 15 : 40,
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                  >
                    {/* Front face of top flap */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "translateZ(0.5px)",
                      }}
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

                    {/* Inner lining face: rotateY(180deg) keeps base at top seam so parent rotateX(180deg) points tip upward */}
                    <div
                      className="absolute inset-0"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg) translateZ(0.5px)",
                      }}
                    >
                      <svg
                        viewBox="0 0 400 160"
                        preserveAspectRatio="none"
                        className="h-full w-full"
                        aria-hidden="true"
                      >
                        <defs>
                          <linearGradient id="liningBaseGrad" x1="50%" y1="0%" x2="50%" y2="100%">
                            <stop offset="0%" stopColor="#E4CFAF" />
                            <stop offset="65%" stopColor="#EBD8BD" />
                            <stop offset="100%" stopColor="#F2E4CE" />
                          </linearGradient>
                          <pattern id="liningDots" width="16" height="16" patternUnits="userSpaceOnUse">
                            <circle cx="8" cy="8" r="1.5" fill="#FFFDF8" fillOpacity="0.72" />
                          </pattern>
                        </defs>
                        <path
                          d="M0,4 Q0,0 6,0 L394,0 Q400,0 400,4 L212,146 Q200,155 188,146 Z"
                          fill="url(#liningBaseGrad)"
                          stroke="#D8C2A4"
                          strokeWidth="1"
                        />
                        <path
                          d="M0,4 Q0,0 6,0 L394,0 Q400,0 400,4 L212,146 Q200,155 188,146 Z"
                          fill="url(#liningDots)"
                        />
                        {/* Soft romantic stitched lining detail */}
                        <path
                          d="M36,12 L200,132 L364,12"
                          fill="none"
                          stroke="#C8AD8B"
                          strokeOpacity="0.75"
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

              {/* Soft floating shadow underneath envelope (radial gradient eliminates animated blur-xl) */}
              <motion.div
                aria-hidden="true"
                animate={
                  stage === "idle" && !prefersReducedMotion
                    ? { scale: [1, 0.92, 1], opacity: [0.36, 0.24, 0.36] }
                    : { scale: 0.98, opacity: 0.24 }
                }
                transition={
                  stage === "idle" && !prefersReducedMotion
                    ? { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
                    : { duration: 0.4 }
                }
                style={{
                  background:
                    "radial-gradient(ellipse at center, rgba(122, 94, 71, 0.38) 0%, rgba(122, 94, 71, 0.14) 50%, transparent 74%)",
                }}
                className="mt-6 h-8 w-[260px] rounded-full sm:mt-7 sm:w-[340px]"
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
          /* Telegram/iOS-style Full-Screen PIN Lock Screen [1901] over IMG_8374.jpg */
          <motion.div
            key="pin-lock-screen"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.12 : 0.65, ease: EASE_CINEMATIC }}
            className="fixed inset-0 z-40 flex flex-col items-center justify-between overflow-y-auto overflow-x-hidden bg-[#120D0C] pb-[max(1.25rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-[max(1.5rem,env(safe-area-inset-top))] text-white select-none"
          >
            {/* Full-bleed IMG_8374.jpg background with soft blur & atmospheric dark scrim */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/images/IMG_8374.jpg"
                alt=""
                className="h-full w-full scale-105 object-cover object-[50%_72%] blur-[5px]"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 50% 48%, rgba(16, 11, 10, 0.56) 0%, rgba(16, 11, 10, 0.72) 55%, rgba(12, 8, 8, 0.84) 100%)",
                }}
              />
            </div>

            {/* Antigravity snowfall overlay drifting gently over IMG_8374.jpg */}
            <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]">
              <AmbientSnowfall />
            </div>

            <div aria-hidden="true" className="h-2 shrink-0 sm:h-6" />

            {/* Centered Lock Icon + Title + Enter PIN + 4 Circular PIN Dots + iOS Glass Keypad */}
            <div className="relative z-10 my-auto flex w-full max-w-xs flex-col items-center text-center sm:max-w-sm">
              <motion.div
                initial={prefersReducedMotion ? false : { scale: 0.9, opacity: 0 }}
                animate={{ scale: isUnlocked ? 1.08 : 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: EASE_CINEMATIC }}
                className="flex h-10 w-10 items-center justify-center text-white sm:h-12 sm:w-12"
              >
                {isUnlocked ? (
                  <Unlock className="h-7 w-7 stroke-[1.9] sm:h-9 sm:w-9" aria-hidden="true" />
                ) : (
                  <Lock className="h-7 w-7 stroke-[1.9] sm:h-9 sm:w-9" aria-hidden="true" />
                )}
              </motion.div>

              <h2 className="mt-1.5 font-sans text-lg font-semibold tracking-tight text-white sm:mt-2 sm:text-[22px]">
                Unlock to view Kuny&apos;s Birthday
              </h2>
              <p className="mt-0.5 font-sans text-xs text-white/75 sm:text-sm">
                Enter Passcode
              </p>

              {/* 4 Circular PIN Dots */}
              <motion.div
                role="status"
                aria-label={`${pin.length} of 4 PIN digits entered`}
                animate={
                  hasPinError && !prefersReducedMotion
                    ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.42, ease: "easeInOut" }}
                className="mt-4 flex items-center justify-center gap-4 sm:mt-5 sm:gap-5"
              >
                {[0, 1, 2, 3].map((dotIdx) => {
                  const isFilled = dotIdx < pin.length;
                  return (
                    <span
                      key={dotIdx}
                      className={`block h-3.5 w-3.5 rounded-full border-2 transition-all duration-150 sm:h-4 sm:w-4 ${
                        hasPinError
                          ? "border-[#FF9DB2] bg-[#FF9DB2]/80"
                          : isFilled
                            ? "scale-110 border-white bg-white shadow-[0_0_12px_rgba(255,255,255,0.45)]"
                            : "border-white/85 bg-transparent"
                      }`}
                    />
                  );
                })}
              </motion.div>

              <div className="mt-1.5 min-h-[20px] font-sans text-xs tracking-wide sm:mt-2" aria-live="polite">
                {hasPinError && (
                  <span className="text-[#FFB3C2]">
                    Incorrect PIN — hint: Kuny&apos;s birthday (DDMM)
                  </span>
                )}
              </div>

              {/* Frosted Glass Numeric Keypad (1-9, 0, Delete) */}
              <div
                role="group"
                aria-label="Passcode numeric keypad"
                className="mt-3 grid grid-cols-3 gap-x-5 gap-y-2.5 min-[375px]:gap-x-6 min-[375px]:gap-y-3 sm:mt-4 sm:gap-x-7 sm:gap-y-3.5"
              >
                {PASSCODE_KEYS.map(({ digit, letters }) => (
                  <button
                    key={digit}
                    type="button"
                    onClick={() => handleDigitPress(digit)}
                    aria-label={letters ? `${digit} ${letters}` : digit}
                    className="flex h-[58px] w-[58px] cursor-pointer touch-manipulation flex-col items-center justify-center rounded-full border border-white/30 bg-white/14 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-md backdrop-saturate-150 transition-all duration-150 hover:bg-white/24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 active:bg-white/35 min-[375px]:h-[66px] min-[375px]:w-[66px] sm:h-[74px] sm:w-[74px]"
                  >
                    <span className="font-sans text-[22px] font-normal leading-none min-[375px]:text-[25px] sm:text-[28px]">
                      {digit}
                    </span>
                    <span className="mt-0.5 min-h-[10px] font-sans text-[8.5px] font-semibold uppercase tracking-[0.18em] text-white/75 sm:text-[9px]">
                      {letters}
                    </span>
                  </button>
                ))}

                {/* Row 4 Left: Empty Spacer */}
                <div aria-hidden="true" />

                {/* Row 4 Center: 0 */}
                <button
                  type="button"
                  onClick={() => handleDigitPress("0")}
                  aria-label="0"
                  className="flex h-[58px] w-[58px] cursor-pointer touch-manipulation flex-col items-center justify-center rounded-full border border-white/30 bg-white/14 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.2)] backdrop-blur-md backdrop-saturate-150 transition-all duration-150 hover:bg-white/24 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 active:bg-white/35 min-[375px]:h-[66px] min-[375px]:w-[66px] sm:h-[74px] sm:w-[74px]"
                >
                  <span className="font-sans text-[22px] font-normal leading-none min-[375px]:text-[25px] sm:text-[28px]">
                    0
                  </span>
                </button>

                {/* Row 4 Right: Delete last digit */}
                <div className="flex items-center justify-center">
                  <button
                    type="button"
                    onClick={handleDeleteDigit}
                    disabled={pin.length === 0 || isUnlocked}
                    aria-label="Delete last digit"
                    className="inline-flex h-[58px] w-[58px] cursor-pointer touch-manipulation items-center justify-center rounded-full text-white/85 transition-all duration-150 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent min-[375px]:h-[66px] min-[375px]:w-[66px] sm:h-[74px] sm:w-[74px]"
                  >
                    <Delete className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Subtle bottom link back to the envelope */}
            <div className="relative z-10 shrink-0 pt-2">
              <button
                type="button"
                onClick={handleBackToEnvelope}
                className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center justify-center px-4 font-sans text-sm font-medium text-white/75 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                Back to Envelope
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
