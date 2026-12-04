"use client";

import React, { useCallback, useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import type { GalleryImage } from "@/lib/gallery";
import {
  HeroPortraitCutout,
  pickFeaturedYoungPortrait,
} from "@/components/HeroPortraitVisual";

interface ScrollingBirthdayPortraitProps {
  youngImages: GalleryImage[];
  isVisible: boolean;
  prefersReducedMotion: boolean | null;
  mainRef: React.RefObject<HTMLElement | null>;
  heroSlotRef: React.RefObject<HTMLDivElement | null>;
  dobAnchorRef: React.RefObject<HTMLDivElement | null>;
  calendarSectionRef: React.RefObject<HTMLElement | null>;
  /** Incremented when layout settles (e.g. calendar entrance completion) */
  layoutVersion: number;
}

interface PathMetrics {
  containerW: number;
  startX: number;
  startY: number;
  startW: number;
  startH: number;
  endX: number;
  endY: number;
  endScale: number;
  startScrollY: number;
  endScrollY: number;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function cubicBezier(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Single scroll-driven birthday portrait that continuously travels from its
 * Hero home position along a responsive curved Cubic Bezier arc down to the
 * highlighted January 19 cell in the Birthday Calendar section.
 */
export function ScrollingBirthdayPortrait({
  youngImages,
  isVisible,
  prefersReducedMotion,
  mainRef,
  heroSlotRef,
  dobAnchorRef,
  calendarSectionRef,
  layoutVersion,
}: ScrollingBirthdayPortraitProps) {
  const { featuredYoungImage, isSundaeCloseup } = pickFeaturedYoungPortrait(youngImages);

  const metricsRef = useRef<PathMetrics | null>(null);
  const rawProgress = useMotionValue(0);
  const smoothProgress = useSpring(rawProgress, {
    stiffness: 340,
    damping: 36,
    mass: 0.42,
  });

  const xMV = useMotionValue(0);
  const yMV = useMotionValue(0);
  const scaleMV = useMotionValue(1);
  const rotateMV = useMotionValue(0);

  // Smooth transition from Hero oval cutout -> keepsake framed medallion upon landing on Jan 19
  const cameoFrameOpacity = useTransform(smoothProgress, [0.58, 0.96], [0, 1]);
  const arrivalSparkleOpacity = useTransform(smoothProgress, [0.84, 1], [0, 1]);
  const arrivalSparkleScale = useTransform(smoothProgress, [0.84, 1], [0.5, 1]);
  const heroShadowOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.22, 0.36, 0.2]);

  const { scrollY } = useScroll();

  const applyCurveTransform = useCallback(
    (rawT: number) => {
      const m = metricsRef.current;
      if (!m) return;

      const t = clamp(rawT, 0, 1);
      const dx = m.endX - m.startX;
      const dy = m.endY - m.startY;
      const easedScaleT = easeInOutCubic(t);
      const currentScale = 1 + (m.endScale - 1) * easedScaleT;

      // Responsive curved path bowing outward gracefully from Hero toward Jan 19
      const halfNow = m.startW * 0.5 * currentScale;
      const clampX = (val: number) =>
        clamp(val, halfNow + 12, m.containerW - halfNow - 12);

      // Gentle outward arc echoing a curved celebration ribbon across desktop and mobile
      const arcDirection = Math.abs(dx) < 20 ? 1 : Math.sign(m.startX - m.endX);
      const arcWidth = clamp(m.containerW * 0.085, 36, 108) * arcDirection;

      const c1x = clampX(m.startX + arcWidth);
      const c1y = m.startY + dy * 0.33;
      const c2x = clampX(m.endX + dx * -0.14 + arcWidth * 0.38);
      const c2y = m.startY + dy * 0.72;

      const cx = cubicBezier(m.startX, c1x, c2x, m.endX, t);
      const cy = cubicBezier(m.startY, c1y, c2y, m.endY, t);

      // Subtle bank rotation during mid-flight, settling cleanly to 0deg on arrival
      const flightRotation =
        Math.sin(t * Math.PI) * (arcDirection * 7.5) -
        Math.sin(t * Math.PI * 2) * (arcDirection * 3.5);

      xMV.set(cx - m.startW / 2);
      yMV.set(cy - m.startH / 2);
      scaleMV.set(currentScale);
      rotateMV.set(flightRotation);
    },
    [rotateMV, scaleMV, xMV, yMV],
  );

  const recalculateMetrics = useCallback(() => {
    const mainEl = mainRef.current;
    const heroSlotEl = heroSlotRef.current;
    const dobEl = dobAnchorRef.current;
    const calEl = calendarSectionRef.current;
    if (!mainEl || !heroSlotEl || !dobEl || !calEl) return;

    const mainRect = mainEl.getBoundingClientRect();
    const heroRect = heroSlotEl.getBoundingClientRect();
    const dobRect = dobEl.getBoundingClientRect();
    const calRect = calEl.getBoundingClientRect();

    if (heroRect.width === 0 || dobRect.width === 0) return;

    const startX = heroRect.left - mainRect.left + heroRect.width / 2;
    const startY = heroRect.top - mainRect.top + heroRect.height / 2;
    const endX = dobRect.left - mainRect.left + dobRect.width / 2;
    const endY = dobRect.top - mainRect.top + dobRect.height / 2;
    const endScale = clamp(dobRect.width / heroRect.width, 0.14, 0.34);

    // Arrive cleanly onto January 19 once calendar enters comfortable viewport frame
    const heroSectionEl = heroSlotEl.closest("section");
    const heroTopDoc = heroSectionEl
      ? heroSectionEl.getBoundingClientRect().top + window.scrollY
      : 0;
    const calTopDoc = calRect.top + window.scrollY;
    const dobCenterDocY = dobRect.top + window.scrollY + dobRect.height / 2;

    const startScrollY = Math.max(0, heroTopDoc);
    const endScrollY = Math.max(
      calTopDoc - 20,
      dobCenterDocY - window.innerHeight * 0.78,
      startScrollY + 240,
    );

    metricsRef.current = {
      containerW: mainRect.width || window.innerWidth,
      startX,
      startY,
      startW: heroRect.width,
      startH: heroRect.height,
      endX,
      endY,
      endScale,
      startScrollY,
      endScrollY,
    };

    const currentY = window.scrollY;
    const progress = clamp(
      (currentY - startScrollY) / Math.max(1, endScrollY - startScrollY),
      0,
      1,
    );
    rawProgress.set(progress);
    // Sync immediately without waiting for spring tick on resize/initial layout
    smoothProgress.jump(progress);
    applyCurveTransform(progress);
  }, [
    applyCurveTransform,
    calendarSectionRef,
    dobAnchorRef,
    heroSlotRef,
    mainRef,
    rawProgress,
    smoothProgress,
  ]);

  // Update progress on every scroll frame without touching React state
  useMotionValueEvent(scrollY, "change", (latestY) => {
    const m = metricsRef.current;
    if (!m) return;
    const nextProgress = clamp(
      (latestY - m.startScrollY) / Math.max(1, m.endScrollY - m.startScrollY),
      0,
      1,
    );
    rawProgress.set(nextProgress);
  });

  // Update curved transform whenever smoothed scroll progress changes
  useMotionValueEvent(smoothProgress, "change", (latestProgress) => {
    applyCurveTransform(latestProgress);
  });

  // Measure on mount, resize, font load, and calendar entrance settle
  useEffect(() => {
    let disposed = false;
    recalculateMetrics();
    const rafId = window.requestAnimationFrame(() => {
      if (!disposed) recalculateMetrics();
    });
    const settleTimer = window.setTimeout(() => {
      if (!disposed) recalculateMetrics();
    }, 180);

    const observer = new ResizeObserver(() => {
      if (!disposed) recalculateMetrics();
    });

    if (mainRef.current) observer.observe(mainRef.current);
    if (heroSlotRef.current) observer.observe(heroSlotRef.current);
    if (dobAnchorRef.current) observer.observe(dobAnchorRef.current);

    window.addEventListener("resize", recalculateMetrics, { passive: true });
    window.addEventListener("orientationchange", recalculateMetrics, { passive: true });
    void document.fonts?.ready?.then(() => {
      if (!disposed) recalculateMetrics();
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      observer.disconnect();
      window.removeEventListener("resize", recalculateMetrics);
      window.removeEventListener("orientationchange", recalculateMetrics);
    };
  }, [
    calendarSectionRef,
    dobAnchorRef,
    heroSlotRef,
    layoutVersion,
    mainRef,
    recalculateMetrics,
  ]);

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{
        x: xMV,
        y: yMV,
        scale: scaleMV,
        rotate: rotateMV,
      }}
      className="pointer-events-none absolute left-0 top-0 z-30 h-48 w-40 will-change-transform sm:h-56 sm:w-48"
    >
      {/* Initial Hero fade/scale entrance synced with page reveal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={isVisible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
        transition={{ duration: 0.85, delay: 0.25, ease: EASE_SMOOTH }}
        className="relative h-full w-full"
      >
        {/* Soft gentle floating motion */}
        <motion.div
          animate={{ y: [0, -5, 0], rotate: [0, 1.1, 0, -1.1, 0] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut" }}
          className="relative h-full w-full"
        >
          {/* Soft ambient shadow underneath floating portrait (radial gradient avoids per-frame scroll blur) */}
          <motion.div
            style={{
              opacity: heroShadowOpacity,
              background:
                "radial-gradient(ellipse at center, rgba(74, 48, 39, 0.34) 0%, rgba(74, 48, 39, 0.14) 45%, transparent 72%)",
            }}
            className="pointer-events-none absolute -bottom-4 left-1/2 h-8 w-4/5 -translate-x-1/2 rounded-full"
          />

          {/* Warm blush aura halo glowing gently once landed on January 19 */}
          <motion.div
            style={{
              opacity: arrivalSparkleOpacity,
              scale: arrivalSparkleScale,
              background:
                "radial-gradient(circle, rgba(247, 215, 223, 0.72) 0%, rgba(252, 240, 201, 0.56) 46%, rgba(232, 158, 177, 0.28) 66%, transparent 78%)",
            }}
            className="pointer-events-none absolute -inset-4 rounded-full"
          />

          {/* Portrait + Party Hat */}
          <div className="relative h-full w-full">
            <HeroPortraitCutout
              featuredYoungImage={featuredYoungImage}
              isSundaeCloseup={isSundaeCloseup}
            />

            {/* Crisp cream keepsake medallion frame fading in smoothly when landing on Jan 19 */}
            <motion.div
              style={{ opacity: cameoFrameOpacity }}
              className="pointer-events-none absolute inset-0 rounded-[48%_48%_50%_50%] border-[6px] border-[#FFFDF8] ring-2 ring-[#8F2345]/45 shadow-[0_14px_30px_rgba(143,35,69,0.28)] sm:border-[7px]"
            />
          </div>

          {/* Twinkling arrival sparkles around January 19 once landed */}
          <motion.div
            style={{ opacity: arrivalSparkleOpacity, scale: arrivalSparkleScale }}
            className="pointer-events-none absolute -inset-4 z-30"
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="#FCF0C9"
              className="absolute -left-2 top-2 drop-shadow-xs"
            >
              <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
            </svg>
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="#D87A93"
              className="absolute -bottom-1 -right-2 drop-shadow-xs"
            >
              <path d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z" />
            </svg>
          </motion.div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
