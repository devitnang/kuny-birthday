"use client";

import React, { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export type CassetteReelMode = "ambient" | "playing" | "paused";
export type CassetteTheme = "pink" | "buttercream";

const CASSETTE_THEMES = {
  pink: {
    bodyBorder: "border-[#CE8D9A]",
    bodyShadow:
      "shadow-[inset_0_2px_4px_rgba(255,244,246,0.85),inset_0_-3px_6px_rgba(148,78,92,0.22),0_18px_38px_-14px_rgba(88,53,58,0.34)]",
    bodyBg: "linear-gradient(168deg, #F4C3CC 0%, #EAA9B6 48%, #DE95A4 100%)",
    innerFrameBorder: "border-[#FADCE2]/70",
    topGripBg: "bg-[#C98593]/45",
    labelBorder: "border-[#D89FA9]",
    labelBg: "#FFF3E4",
    labelStripe: "rgba(245, 198, 174, 0.52)",
    windowBorder: "border-[#96505D]",
    windowBg: "linear-gradient(180deg, #984D5B 0%, #B46371 100%)",
    bridgeClass: "border-[#C47C8C] bg-gradient-to-b from-[#E59FAE] to-[#D48797]",
  },
  buttercream: {
    bodyBorder: "border-[#D8BF9E]",
    bodyShadow:
      "shadow-[inset_0_2px_4px_rgba(255,252,245,0.9),inset_0_-3px_6px_rgba(142,107,70,0.22),0_18px_38px_-14px_rgba(88,68,48,0.32)]",
    bodyBg: "linear-gradient(168deg, #FBF0D9 0%, #F1DEC0 50%, #E3C9A3 100%)",
    innerFrameBorder: "border-[#FFF9EE]/75",
    topGripBg: "bg-[#C9AE8B]/45",
    labelBorder: "border-[#DEC5A6]",
    labelBg: "#FDF6EB",
    labelStripe: "rgba(222, 183, 192, 0.44)",
    windowBorder: "border-[#8F2345]/75",
    windowBg: "linear-gradient(180deg, #7D263E 0%, #9E3E58 100%)",
    bridgeClass: "border-[#C7A984] bg-gradient-to-b from-[#E9D1AF] to-[#D7B78E]",
  },
} as const;

interface RetroCassetteProps {
  labelTitle: string;
  isPlaying: boolean;
  reelMode: CassetteReelMode;
  progress: number; // 0..1
  onTogglePlay?: () => void;
  theme?: CassetteTheme;
  hideShadow?: boolean;
}

function BrassScrew({ className = "" }: { className?: string }) {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-brass`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#F0D4A0" />
          <stop offset="55%" stopColor="#BA8F55" />
          <stop offset="100%" stopColor="#7C5A31" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="9.5" fill="#9E794B" stroke="#6E512E" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="7.2" fill={`url(#${id}-brass)`} />
      <path d="M8 12 H16 M12 8 V16" stroke="#5B4020" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
}

function CassetteReel({
  reelRef,
}: {
  reelRef: React.RefObject<SVGSVGElement | null>;
}) {
  return (
    <div className="relative flex h-9 w-9 items-center justify-center rounded-full border-[2px] border-[#F6EAEB] bg-[#FBF4F4]/95 shadow-[inset_0_2px_4px_rgba(94,45,56,0.28)] min-[375px]:h-10 min-[375px]:w-10 min-[375px]:border-[2.5px] sm:h-14 sm:w-14 sm:border-[3px]">
      <svg
        ref={reelRef}
        viewBox="0 0 64 64"
        className="h-full w-full will-change-transform"
        aria-hidden="true"
      >
        {/* Outer guide ring */}
        <circle cx="32" cy="32" r="24" fill="none" stroke="#8C515C" strokeWidth="1.5" strokeOpacity="0.45" />
        {/* Three classic curved cassette reel windows so rotation is unmistakable */}
        {[0, 120, 240].map((deg) => (
          <path
            key={deg}
            d="M 27,10 A 22,22 0 0 1 39,10.5 L 36,16.5 A 15,15 0 0 0 29,16 Z"
            fill="#B57480"
            fillOpacity="0.45"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        {/* 6 inner sprocket teeth */}
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <rect
            key={deg}
            x="29.5"
            y="14.5"
            width="5"
            height="7"
            rx="1.5"
            fill="#9B5865"
            transform={`rotate(${deg} 32 32)`}
          />
        ))}
        <circle cx="32" cy="32" r="10.5" fill="#EAD7D8" stroke="#9B606B" strokeWidth="1.5" />
        {/* Tiny marker dot on hub */}
        <circle cx="32" cy="24.5" r="1.8" fill="#8F2345" opacity="0.7" />
      </svg>
    </div>
  );
}

export function RetroCassette({
  labelTitle,
  isPlaying,
  reelMode,
  progress,
  onTogglePlay,
  theme = "pink",
  hideShadow = false,
}: RetroCassetteProps) {
  const palette = CASSETTE_THEMES[theme];
  const prefersReducedMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const leftReelRef = useRef<SVGSVGElement | null>(null);
  const rightReelRef = useRef<SVGSVGElement | null>(null);
  const angleRef = useRef(0);
  const speedRef = useRef(0);
  const targetSpeedRef = useRef(0);
  const isInViewRef = useRef(true);
  const ensureLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) {
      targetSpeedRef.current = 0;
    } else if (reelMode === "playing") {
      targetSpeedRef.current = 195; // deg/sec crisp tape playback
    } else if (reelMode === "ambient") {
      targetSpeedRef.current = 42; // deg/sec gentle visible rotation
    } else {
      targetSpeedRef.current = 0; // smoothly coasts to stop when paused
    }
    ensureLoopRef.current?.();
  }, [prefersReducedMotion, reelMode]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = 0;
      if (!isInViewRef.current) {
        isRunning = false;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Smooth motor acceleration & coasting inertia
      const target = targetSpeedRef.current;
      speedRef.current += (target - speedRef.current) * Math.min(1, dt * 6);

      if (Math.abs(speedRef.current) > 0.25) {
        angleRef.current = (angleRef.current + speedRef.current * dt) % 360;
        const deg = angleRef.current.toFixed(2);
        if (leftReelRef.current) {
          leftReelRef.current.style.transform = `rotate(${deg}deg)`;
        }
        if (rightReelRef.current) {
          rightReelRef.current.style.transform = `rotate(${deg}deg)`;
        }
        rafId = window.requestAnimationFrame(tick);
      } else if (target !== 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        speedRef.current = 0;
        isRunning = false;
      }
    };

    const startLoop = () => {
      if (isRunning || !isInViewRef.current) return;
      if (targetSpeedRef.current === 0 && Math.abs(speedRef.current) <= 0.25) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    ensureLoopRef.current = startLoop;

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined" && rootRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          isInViewRef.current = visible;
          if (visible) {
            startLoop();
          } else if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = 0;
            isRunning = false;
          }
        },
        { rootMargin: "120px" },
      );
      observer.observe(rootRef.current);
    }

    startLoop();
    return () => {
      ensureLoopRef.current = null;
      observer?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const leftScale = 1.08 - progress * 0.24;
  const rightScale = 0.84 + progress * 0.24;

  return (
    <div ref={rootRef} className="relative mx-auto w-full max-w-[450px] select-none">
      {/* Soft realistic shadow underneath cassette (radial gradient avoids per-frame GPU blur) */}
      {!hideShadow && (
        <div
          aria-hidden="true"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(92, 61, 56, 0.34) 0%, rgba(92, 61, 56, 0.14) 48%, transparent 72%)",
          }}
          className="pointer-events-none absolute -bottom-3.5 left-4 right-4 h-10 rounded-full"
        />
      )}

      {/* Pastel Blush-Pink Plastic Cassette Body (clicking cassette toggles Play/Pause) */}
      <div
        role={onTogglePlay ? "button" : undefined}
        tabIndex={onTogglePlay ? 0 : undefined}
        aria-label={onTogglePlay ? (isPlaying ? "Pause mixtape cassette" : "Play mixtape cassette") : undefined}
        onClick={onTogglePlay}
        onKeyDown={(e) => {
          if (onTogglePlay && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            onTogglePlay();
          }
        }}
        className={`relative overflow-hidden rounded-[20px] border p-2 pb-0 transition-transform duration-300 min-[375px]:p-2.5 min-[375px]:pb-0 sm:rounded-[22px] sm:p-4 sm:pb-0 ${
          palette.bodyBorder
        } ${palette.bodyShadow} ${
          onTogglePlay ? "cursor-pointer hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F2345]" : ""
        }`}
        style={{
          background: palette.bodyBg,
        }}
      >
        {/* Subtle plastic bevel inner frame */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-[5px] rounded-[17px] border ${palette.innerFrameBorder}`}
        />

        {/* Top subtle cassette edge grip notches */}
        <div
          aria-hidden="true"
          className={`absolute inset-x-16 top-0 h-1 rounded-b ${palette.topGripBg}`}
        />

        {/* Corner Brass Screws */}
        <BrassScrew className="absolute left-2.5 top-2.5 z-20 h-3 w-3 sm:left-3 sm:top-3 sm:h-4.5 sm:w-4.5" />
        <BrassScrew className="absolute right-2.5 top-2.5 z-20 h-3 w-3 sm:right-3 sm:top-3 sm:h-4.5 sm:w-4.5" />
        <BrassScrew className="absolute bottom-2.5 left-2.5 z-20 h-3 w-3 sm:bottom-3 sm:left-3 sm:h-4.5 sm:w-4.5" />
        <BrassScrew className="absolute bottom-2.5 right-2.5 z-20 h-3 w-3 sm:bottom-3 sm:right-3 sm:h-4.5 sm:w-4.5" />

        {/* Peach & Cream Checkered Sticker Label */}
        <div
          className={`relative mx-2 mt-0.5 flex flex-col items-center rounded-[11px] border px-2.5 pb-2 pt-1.5 shadow-[inset_0_1px_2px_rgba(255,255,255,0.65)] min-[375px]:mx-2.5 min-[375px]:mt-1 min-[375px]:px-3.5 min-[375px]:pb-2.5 min-[375px]:pt-2 sm:mx-4 sm:mt-1.5 sm:rounded-[12px] sm:px-6 sm:pb-6 sm:pt-3.5 ${palette.labelBorder}`}
          style={{
            backgroundColor: palette.labelBg,
            backgroundImage: `
              linear-gradient(90deg, ${palette.labelStripe} 50%, transparent 50%),
              linear-gradient(${palette.labelStripe} 50%, transparent 50%)
            `,
            backgroundSize: "22px 22px",
          }}
        >
          {/* Top White Pill Title Strip */}
          <div className="relative z-10 rounded-full border border-[#E9D1C0] bg-[#FFFDF8]/95 px-4 py-0.5 shadow-xs min-[375px]:px-5 sm:px-9 sm:py-1">
            <span className="font-serif text-[11px] italic font-medium tracking-wide text-[#5B453C] min-[375px]:text-xs sm:text-base">
              {labelTitle}
            </span>
          </div>

          {/* Central Burgundy-Rose Tape Window */}
          <div
            className={`relative mt-1.5 flex h-[50px] w-[90%] items-center justify-between overflow-hidden rounded-full border-[2.5px] px-1.5 shadow-[inset_0_4px_10px_rgba(68,28,36,0.38),0_2px_0_rgba(255,236,240,0.65)] min-[375px]:mt-2 min-[375px]:h-[54px] min-[375px]:w-[88%] min-[375px]:px-2 sm:mt-3.5 sm:h-[86px] sm:w-[86%] sm:border-[3px] sm:px-3 ${palette.windowBorder}`}
            style={{
              background: palette.windowBg,
            }}
          >
            {/* Left Reel */}
            <div className="relative z-10">
              <CassetteReel reelRef={leftReelRef} />
            </div>

            {/* Center Clear Window Showing Dark Magnetic Tape Spools */}
            <div className="relative mx-2 flex h-9 flex-1 items-center justify-between overflow-hidden rounded-lg border border-[#72333F] bg-[#FFF9F4]/85 px-1 shadow-inner sm:h-12">
              <div
                aria-hidden="true"
                className="-ml-7 h-14 w-14 rounded-full border-2 border-[#432A24] bg-[#5E3F37] transition-transform duration-300"
                style={{ transform: `scale(${leftScale})` }}
              />
              <div
                aria-hidden="true"
                className="flex h-full items-center gap-1.5 opacity-35"
              >
                <span className="h-2.5 w-[1px] bg-[#6E4D45]" />
                <span className="h-3.5 w-[1px] bg-[#6E4D45]" />
                <span className="h-2.5 w-[1px] bg-[#6E4D45]" />
              </div>
              <div
                aria-hidden="true"
                className="-mr-7 h-14 w-14 rounded-full border-2 border-[#432A24] bg-[#5E3F37] transition-transform duration-300"
                style={{ transform: `scale(${rightScale})` }}
              />
            </div>

            {/* Right Reel */}
            <div className="relative z-10">
              <CassetteReel reelRef={rightReelRef} />
            </div>
          </div>

          {/* Cute Decorative Stickers on Lower Label */}
          <div className="mt-1.5 flex items-center justify-center gap-4 sm:mt-3 sm:gap-6">
            <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#DFC7AC] bg-[#FFF9EE]/95 shadow-xs sm:h-9 sm:w-9">
              <svg viewBox="0 0 36 36" className="h-4.5 w-4.5 sm:h-7 sm:w-7" aria-hidden="true">
                <circle cx="18" cy="18" r="3" fill="#D58A4A" />
                <circle cx="18" cy="10" r="2.6" fill="#F2C85B" />
                <circle cx="25" cy="14" r="2.6" fill="#E39FA9" />
                <circle cx="23" cy="23" r="2.6" fill="#F2C85B" />
                <circle cx="13" cy="23" r="2.6" fill="#E39FA9" />
                <circle cx="11" cy="14" r="2.6" fill="#8EA187" />
              </svg>
            </div>

            <div className="flex h-6 w-8 items-center justify-center sm:h-9 sm:w-11">
              <svg viewBox="0 0 48 36" className="h-full w-full drop-shadow-xs" aria-hidden="true">
                <path
                  d="M24 17 C12 4, 2 10, 10 21 C14 25, 21 21, 24 17 Z"
                  fill="#D6858F"
                  stroke="#A85963"
                  strokeWidth="1.2"
                />
                <path
                  d="M24 17 C36 4, 46 10, 38 21 C34 25, 27 21, 24 17 Z"
                  fill="#E49EA7"
                  stroke="#A85963"
                  strokeWidth="1.2"
                />
                <path d="M22 19 L14 33 M26 19 L34 33" stroke="#C56D78" strokeWidth="3.2" strokeLinecap="round" />
                <circle cx="24" cy="17" r="3.4" fill="#B55C67" />
              </svg>
            </div>
          </div>
        </div>

        {/* Bottom Raised Trapezoidal Tape-Head Bridge */}
        <div
          className={`relative mx-auto mt-1.5 flex h-8 w-[78%] items-center justify-center rounded-t-[12px] border-x border-t px-6 shadow-[inset_0_2px_3px_rgba(255,238,242,0.55)] sm:mt-2.5 sm:h-14 sm:rounded-t-[14px] ${palette.bridgeClass}`}
        >
          <BrassScrew className="absolute top-1 h-2.5 w-2.5 sm:top-1.5 sm:h-4 sm:w-4" />
          <div className="mt-1.5 flex w-full items-center justify-between px-3 sm:mt-3 sm:px-5">
            <span className="h-2.5 w-2.5 rounded-full border border-[#8E4856] bg-[#5F2934] shadow-inner sm:h-3.5 sm:w-3.5" />
            <span className="h-2 w-2 rounded-sm border border-[#8E4856] bg-[#5F2934] shadow-inner sm:h-3 sm:w-3" />
            <span className="h-2 w-2 rounded-sm border border-[#8E4856] bg-[#5F2934] shadow-inner sm:h-3 sm:w-3" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#8E4856] bg-[#5F2934] shadow-inner sm:h-3.5 sm:w-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}
