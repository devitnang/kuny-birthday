"use client";

import React from "react";
import { motion } from "framer-motion";

export const FLOWER_SPRITE_PATHS = [
  "/assets/images/flowers/rose-peach.webp",
  "/assets/images/flowers/sunflower.webp",
  "/assets/images/flowers/poppy-coral.webp",
  "/assets/images/flowers/dahlia-berry.webp",
  "/assets/images/flowers/hydrangea-blue.webp",
  "/assets/images/flowers/iris-purple.webp",
  "/assets/images/flowers/daisy-white.webp",
  "/assets/images/flowers/plumeria-lily.webp",
] as const;

type FlowerKey =
  | "rose-peach"
  | "sunflower"
  | "poppy-coral"
  | "dahlia-berry"
  | "hydrangea-blue"
  | "iris-purple"
  | "daisy-white"
  | "plumeria-lily";

interface BouquetItem {
  id: string;
  src: string;
  leftPct: number;
  left: string;
  top: string;
  /** Viewport-relative size using vmax so both widescreen desktop & tall mobile stay edge-to-edge */
  sizeVmax: number;
  rotateFrom: number;
  rotateTo: number;
  swayRotate: number;
  delay: number;
  duration: number;
  zIndex: number;
}

const EASE_BLOOM: [number, number, number, number] = [0.22, 0.85, 0.32, 1];
// Smooth ease-in-out S-curve: gentle zero-jerk launch, seamless center glide, feathery slow settle
const EASE_CURTAIN_PART: [number, number, number, number] = [0.42, 0, 0.18, 1];

const LAYER_BASE_POOL: readonly FlowerKey[] = [
  "rose-peach",
  "sunflower",
  "plumeria-lily",
  "poppy-coral",
  "rose-peach",
  "dahlia-berry",
  "hydrangea-blue",
  "sunflower",
];

const LAYER_MID_POOL: readonly FlowerKey[] = [
  "hydrangea-blue",
  "rose-peach",
  "poppy-coral",
  "dahlia-berry",
  "sunflower",
  "plumeria-lily",
  "iris-purple",
  "daisy-white",
  "rose-peach",
];

const LAYER_FRONT_POOL: readonly FlowerKey[] = [
  "iris-purple",
  "daisy-white",
  "dahlia-berry",
  "poppy-coral",
  "hydrangea-blue",
  "plumeria-lily",
  "rose-peach",
  "daisy-white",
  "iris-purple",
];

/**
 * Deterministic golden-ratio pseudo-offset in [-1, 1] so dense layers feel
 * completely organic while staying 100% pure for React hydration.
 */
function seededUnit(index: number, salt: number): number {
  const raw = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return (raw - Math.floor(raw)) * 2 - 1;
}

function buildSplitBouquet(): { leftWing: BouquetItem[]; rightWing: BouquetItem[] } {
  const items: BouquetItem[] = [];

  // Layer 1: 6x5 overlapping edge-to-edge warm backdrop blooms (30 large flowers)
  let seq = 0;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const idx = row * 6 + col;
      const flower = LAYER_BASE_POOL[(idx + row * 3) % LAYER_BASE_POOL.length];
      const jitterX = seededUnit(idx, 1) * 6.5;
      const jitterY = seededUnit(idx, 2) * 7.5;
      const leftPct = (col / 5) * 100 + jitterX;
      const topPct = (row / 4) * 100 + jitterY;
      // Pop outward organically from center first
      const centerDist = Math.hypot((leftPct - 50) / 50, (topPct - 50) / 50);

      items.push({
        id: `base-${seq}`,
        src: `/assets/images/flowers/${flower}.webp`,
        leftPct,
        left: `${leftPct.toFixed(1)}%`,
        top: `${topPct.toFixed(1)}%`,
        sizeVmax: 24 + (seededUnit(idx, 3) + 1) * 4.5,
        rotateFrom: seededUnit(idx, 4) * 32,
        rotateTo: seededUnit(idx, 5) * 18,
        swayRotate: seededUnit(idx, 6) * 4,
        delay: 0.06 + centerDist * 0.3,
        duration: 0.78 + (seededUnit(idx, 7) + 1) * 0.1,
        zIndex: 10 + (idx % 5),
      });
      seq += 1;
    }
  }

  // Layer 2: 6x4 staggered rich mid-tier filler blooms closing every pocket (24 medium-large flowers)
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 6; col += 1) {
      const idx = 40 + row * 6 + col;
      const flower = LAYER_MID_POOL[(idx + col * 2) % LAYER_MID_POOL.length];
      const jitterX = seededUnit(idx, 11) * 7;
      const jitterY = seededUnit(idx, 12) * 8;
      const leftPct = ((col + 0.5) / 6) * 100 + jitterX;
      const topPct = ((row + 0.45) / 4) * 100 + jitterY;
      const centerDist = Math.hypot((leftPct - 50) / 50, (topPct - 50) / 50);

      items.push({
        id: `mid-${seq}`,
        src: `/assets/images/flowers/${flower}.webp`,
        leftPct,
        left: `${leftPct.toFixed(1)}%`,
        top: `${topPct.toFixed(1)}%`,
        sizeVmax: 18 + (seededUnit(idx, 13) + 1) * 4.2,
        rotateFrom: seededUnit(idx, 14) * 36,
        rotateTo: seededUnit(idx, 15) * 20,
        swayRotate: seededUnit(idx, 16) * 5,
        delay: 0.3 + centerDist * 0.34,
        duration: 0.76 + (seededUnit(idx, 17) + 1) * 0.1,
        zIndex: 20 + (idx % 6),
      });
      seq += 1;
    }
  }

  // Layer 3: Foreground accent focal blooms — purple irises, crisp white daisies, bright dahlias (22 flowers)
  for (let i = 0; i < 22; i += 1) {
    const idx = 80 + i;
    const flower = LAYER_FRONT_POOL[i % LAYER_FRONT_POOL.length];
    const row = Math.floor(i / 5.5);
    const col = i % 6;
    const leftPct = Math.max(4, Math.min(96, (col / 5) * 92 + 4 + seededUnit(idx, 21) * 8));
    const topPct = Math.max(5, Math.min(95, (row / 3) * 84 + 8 + seededUnit(idx, 22) * 9));

    items.push({
      id: `front-${seq}`,
      src: `/assets/images/flowers/${flower}.webp`,
      leftPct,
      left: `${leftPct.toFixed(1)}%`,
      top: `${topPct.toFixed(1)}%`,
      sizeVmax: 13.5 + (seededUnit(idx, 23) + 1) * 3.5,
      rotateFrom: seededUnit(idx, 24) * 40,
      rotateTo: seededUnit(idx, 25) * 24,
      swayRotate: seededUnit(idx, 26) * 6,
      delay: 0.54 + (i % 8) * 0.065,
      duration: 0.74,
      zIndex: 30 + (i % 6),
    });
    seq += 1;
  }

  // Explicit center-viewport cushion blooms so the heart of the screen stays 100% lush
  const centerFillSpecs: Array<{
    flower: FlowerKey;
    leftPct: number;
    top: string;
    sizeVmax: number;
    rotateTo: number;
    delay: number;
    zIndex: number;
  }> = [
    { flower: "rose-peach", leftPct: 49.5, top: "44.0%", sizeVmax: 24, rotateTo: -10, delay: 0.08, zIndex: 19 },
    { flower: "sunflower", leftPct: 44.0, top: "48.0%", sizeVmax: 20, rotateTo: 14, delay: 0.14, zIndex: 24 },
    { flower: "plumeria-lily", leftPct: 54.5, top: "40.5%", sizeVmax: 19, rotateTo: -16, delay: 0.2, zIndex: 28 },
    { flower: "poppy-coral", leftPct: 50.5, top: "34.0%", sizeVmax: 18.5, rotateTo: 12, delay: 0.28, zIndex: 33 },
  ];

  centerFillSpecs.forEach((spec, idx) => {
    items.push({
      id: `center-fill-${idx}`,
      src: `/assets/images/flowers/${spec.flower}.webp`,
      leftPct: spec.leftPct,
      left: `${spec.leftPct.toFixed(1)}%`,
      top: spec.top,
      sizeVmax: spec.sizeVmax,
      rotateFrom: spec.rotateTo - 24,
      rotateTo: spec.rotateTo,
      swayRotate: idx % 2 === 0 ? 4 : -4,
      delay: spec.delay,
      duration: 0.74,
      zIndex: spec.zIndex,
    });
  });

  // Sort horizontally and split evenly so exactly 50% exit left and 50% exit right
  const sorted = [...items].sort((a, b) => a.leftPct - b.leftPct || a.id.localeCompare(b.id));
  const midpoint = Math.floor(sorted.length / 2);

  return {
    leftWing: sorted.slice(0, midpoint),
    rightWing: sorted.slice(midpoint),
  };
}

const { leftWing: LEFT_BOUQUET_HALF, rightWing: RIGHT_BOUQUET_HALF } = buildSplitBouquet();

function FlowerSpriteItem({ item }: { item: BouquetItem }) {
  const sizeCss = `clamp(115px, ${item.sizeVmax.toFixed(1)}vmax, 345px)`;

  return (
    <motion.div
      initial={{
        opacity: 0,
        scale: 0.25,
        rotate: item.rotateFrom,
      }}
      animate={{
        opacity: 1,
        scale: [0.25, 1.04, 1],
        rotate: item.rotateTo + item.swayRotate,
      }}
      transition={{
        opacity: { duration: 0.34, delay: item.delay, ease: "easeOut" },
        scale: { duration: item.duration, delay: item.delay, ease: EASE_BLOOM },
        rotate: { duration: item.duration * 1.45, delay: item.delay, ease: EASE_BLOOM },
      }}
      className="absolute -translate-x-1/2 -translate-y-1/2 will-change-transform"
      style={{
        left: item.left,
        top: item.top,
        width: sizeCss,
        height: sizeCss,
        zIndex: item.zIndex,
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.src}
        alt=""
        decoding="async"
        draggable={false}
        className="h-full w-full select-none object-contain"
      />
    </motion.div>
  );
}

const CURTAIN_ROOT_VARIANTS = {
  curtainInitial: { opacity: 1 },
  curtainOpen: { opacity: 1 },
  curtainPart: {
    opacity: 1,
    transition: { when: "afterChildren" as const },
  },
};

const BACKDROP_VARIANTS = {
  curtainInitial: { opacity: 0 },
  curtainOpen: {
    opacity: 1,
    transition: { duration: 0.4, ease: EASE_BLOOM },
  },
  curtainPart: {
    opacity: 0,
    transition: { duration: 1.45, ease: EASE_CURTAIN_PART },
  },
};

function makeWingVariants(direction: "left" | "right") {
  const exitX = direction === "left" ? "-112vw" : "112vw";
  return {
    curtainInitial: { x: 0, opacity: 1 },
    curtainOpen: { x: 0, opacity: 1 },
    curtainPart: {
      x: exitX,
      opacity: [1, 1, 0],
      transition: {
        x: { duration: 1.85, ease: EASE_CURTAIN_PART },
        opacity: { duration: 1.85, times: [0, 0.84, 1], ease: "easeOut" as const },
      },
    },
  };
}

const LEFT_WING_VARIANTS = makeWingVariants("left");
const RIGHT_WING_VARIANTS = makeWingVariants("right");

/**
 * Full-screen overlapping painterly watercolor flower bouquet that blooms
 * across the viewport after clicking to open the envelope, then parts cleanly
 * 50% to the left and 50% to the right to reveal the birthday letter.
 */
export function EnvelopeFloralBloom() {
  return (
    <motion.div
      aria-hidden="true"
      initial="curtainInitial"
      animate="curtainOpen"
      exit="curtainPart"
      variants={CURTAIN_ROOT_VARIANTS}
      className="pointer-events-none fixed inset-0 z-40 overflow-hidden"
    >
      {/* Warm translucent floral wash that clears smoothly as the two wings part */}
      <motion.div
        variants={BACKDROP_VARIANTS}
        className="pointer-events-none fixed inset-0 bg-[#FCEEE4]/65 backdrop-blur-[2px]"
      />

      {/* Left 50% of flowers — parts offscreen to the left (single composite drop-shadow keeps mobile 60fps) */}
      <motion.div
        variants={LEFT_WING_VARIANTS}
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
        className="pointer-events-none fixed inset-0 drop-shadow-[0_10px_20px_rgba(68,36,24,0.2)] will-change-transform"
      >
        {LEFT_BOUQUET_HALF.map((item) => (
          <FlowerSpriteItem key={item.id} item={item} />
        ))}
      </motion.div>

      {/* Right 50% of flowers — parts offscreen to the right */}
      <motion.div
        variants={RIGHT_WING_VARIANTS}
        style={{
          backfaceVisibility: "hidden",
          WebkitBackfaceVisibility: "hidden",
        }}
        className="pointer-events-none fixed inset-0 drop-shadow-[0_10px_20px_rgba(68,36,24,0.2)] will-change-transform"
      >
        {RIGHT_BOUQUET_HALF.map((item) => (
          <FlowerSpriteItem key={item.id} item={item} />
        ))}
      </motion.div>
    </motion.div>
  );
}
