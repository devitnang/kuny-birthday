"use client";

import React from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

interface KeepsakeTinCanProps {
  recipientName?: string;
  isOpen: boolean;
  pullOffset: number;
  prefersReducedMotion: boolean | null;
  onTapCan: () => void;
  onRingPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onRingPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onRingPointerUp: () => void;
}

const CONFETTI_BURST = [
  { id: 1, x: -34, y: -26, size: 12, color: "#FF9EB5", delay: 0 },
  { id: 2, x: -14, y: -42, size: 14, color: "#FFE27A", delay: 0.03 },
  { id: 3, x: 8, y: -38, size: 11, color: "#FFB59E", delay: 0.06 },
  { id: 4, x: 30, y: -24, size: 13, color: "#FFF6D6", delay: 0.04 },
  { id: 5, x: -24, y: -12, size: 10, color: "#F7C5D8", delay: 0.08 },
  { id: 6, x: 20, y: -10, size: 10, color: "#FFD97D", delay: 0.05 },
];

export function KeepsakeTinCan({
  recipientName = BIRTHDAY_CONFIG.recipientName,
  isOpen,
  pullOffset,
  prefersReducedMotion,
  onTapCan,
  onRingPointerDown,
  onRingPointerMove,
  onRingPointerUp,
}: KeepsakeTinCanProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const tinRef = React.useRef<HTMLDivElement | null>(null);
  const isInView = useInView(tinRef, { margin: "120px 0px" });
  const shouldFloatIdle = isInView && !isOpen && !prefersReducedMotion;
  const shouldGlowOpen = isInView && isOpen && !prefersReducedMotion;

  return (
    <motion.div
      ref={tinRef}
      animate={shouldFloatIdle ? { y: [0, -5, 0] } : { y: 0 }}
      transition={
        shouldFloatIdle
          ? { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.4 }
      }
      className="relative h-[248px] w-[238px] sm:h-[292px] sm:w-[280px]"
    >
      {/* Soft breathing shadow cast by the tin can onto the gingham picnic cloth */}
      <motion.div
        aria-hidden="true"
        animate={
          shouldFloatIdle
            ? { scale: [1, 0.94, 1], opacity: [0.34, 0.24, 0.34] }
            : { scale: 1, opacity: 0.34 }
        }
        transition={
          shouldFloatIdle
            ? { duration: 4.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.4 }
        }
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(92, 73, 58, 0.46) 0%, rgba(92, 73, 58, 0.16) 52%, transparent 74%)",
        }}
        className="pointer-events-none absolute -bottom-3.5 left-1/2 h-11 w-[94%] -translate-x-1/2 rounded-[50%]"
      />

      {/* Soft magical warm glow rising from inside the opened tin */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{
              opacity: shouldGlowOpen ? [0.7, 0.95, 0.7] : 0.85,
              scale: shouldGlowOpen ? [0.96, 1.06, 0.96] : 1,
            }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={
              shouldGlowOpen
                ? { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0.2 }
            }
            className="pointer-events-none absolute left-1/2 -top-10 z-[18] h-36 w-[96%] -translate-x-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(255, 240, 198, 0.85) 0%, rgba(244, 178, 190, 0.45) 45%, transparent 72%)",
            }}
          />
        )}
      </AnimatePresence>

      {/* Base SVG: True 38° top-down cylindrical tin (deep ribbed interior + curved paper wrap + bottom rim) */}
      <svg
        viewBox="0 0 280 292"
        className="relative z-10 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          {/* Cylindrical brushed silver body shading */}
          <linearGradient id={`${uid}-metalX`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#858A88" />
            <stop offset="10%" stopColor="#DDE1DF" />
            <stop offset="22%" stopColor="#A9AEAC" />
            <stop offset="48%" stopColor="#F4F6F5" />
            <stop offset="76%" stopColor="#9DA2A0" />
            <stop offset="90%" stopColor="#D6DAD8" />
            <stop offset="100%" stopColor="#7A7F7D" />
          </linearGradient>

          {/* Deep interior wall vertical + horizontal cylindrical shading */}
          <linearGradient id={`${uid}-innerWall`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5D6260" />
            <stop offset="16%" stopColor="#D5D9D7" />
            <stop offset="32%" stopColor="#7C8280" />
            <stop offset="56%" stopColor="#EEF1EF" />
            <stop offset="82%" stopColor="#707573" />
            <stop offset="94%" stopColor="#C3C8C6" />
            <stop offset="100%" stopColor="#535856" />
          </linearGradient>

          <radialGradient id={`${uid}-innerFloor`} cx="50%" cy="52%" r="54%">
            <stop offset="0%" stopColor="#ECEFED" />
            <stop offset="48%" stopColor="#B6BBB9" />
            <stop offset="85%" stopColor="#7B817F" />
            <stop offset="100%" stopColor="#5B605E" />
          </radialGradient>

          {/* Curved cylindrical cream paper shading */}
          <linearGradient id={`${uid}-paperX`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D8CEBA" />
            <stop offset="10%" stopColor="#F2E9D7" />
            <stop offset="25%" stopColor="#FFF8EA" />
            <stop offset="52%" stopColor="#FFFBF2" />
            <stop offset="80%" stopColor="#F5EBDA" />
            <stop offset="92%" stopColor="#DFD4BE" />
            <stop offset="100%" stopColor="#CFC3AC" />
          </linearGradient>

          {/* Subtle painterly paper grain */}
          <filter id={`${uid}-grain`} x="-2%" y="-2%" width="104%" height="104%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.55  0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0.055 0"
              in="noise"
              result="tint"
            />
            <feComposite in="tint" in2="SourceGraphic" operator="atop" />
          </filter>

          {/* Heirloom Tomato painterly shading */}
          <radialGradient id={`${uid}-tomato`} cx="38%" cy="35%" r="64%">
            <stop offset="0%" stopColor="#FA8C57" />
            <stop offset="35%" stopColor="#E5502E" />
            <stop offset="76%" stopColor="#C8341B" />
            <stop offset="100%" stopColor="#8F1D0E" />
          </radialGradient>

          {/* Clip for interior cylinder cavity */}
          <ellipse id={`${uid}-cavityClipShape`} cx="140" cy="60" rx="126" ry="47" />
          <clipPath id={`${uid}-cavityClip`}>
            <ellipse cx="140" cy="60" rx="126" ry="47" />
          </clipPath>

          {/* Clip for curved paper label wrap */}
          <clipPath id={`${uid}-labelClip`}>
            <path d="M 8,70 Q 140,126 272,70 L 272,226 Q 140,282 8,226 Z" />
          </clipPath>

          {/* Curved paths for typography following cylinder wrap */}
          <path id={`${uid}-nameArc`} d="M 60,188 Q 140,224 220,188" />
          <path id={`${uid}-botArc`} d="M 44,228 Q 140,264 236,228" />
        </defs>

        {/* 1. Outer Cylindrical Metal Body & Bottom Rolled Rim */}
        <path
          d="M 8,58 L 8,236 Q 140,294 272,236 L 272,58 Z"
          fill={`url(#${uid}-metalX)`}
          stroke="#7A7F7D"
          strokeWidth="1.4"
        />
        {/* Bottom double silver rolled lip */}
        <path
          d="M 7,232 Q 140,290 273,232"
          fill="none"
          stroke="#EFF2F0"
          strokeWidth="2.4"
        />
        <path
          d="M 8,237 Q 140,295 272,237"
          fill="none"
          stroke="#6A6F6D"
          strokeWidth="1.6"
        />

        {/* 2. Curved Vintage Paper Label Wrapped Around the Tin */}
        <g clipPath={`url(#${uid}-labelClip)`}>
          <path
            d="M 8,70 Q 140,126 272,70 L 272,226 Q 140,282 8,226 Z"
            fill={`url(#${uid}-paperX)`}
          />

          {/* Subtle horizontal embossed tin ribs showing gently through the paper */}
          {[104, 134, 164, 194].map((ry) => (
            <path
              key={ry}
              d={`M 8,${ry} Q 140,${ry + 56} 272,${ry}`}
              fill="none"
              stroke="#B5A48B"
              strokeOpacity="0.16"
              strokeWidth="4"
            />
          ))}

          {/* Top & bottom terracotta border lines curving around the tin */}
          <path d="M 8,75 Q 140,131 272,75" fill="none" stroke="#B6765C" strokeWidth="1.1" opacity="0.72" />
          <path d="M 8,79 Q 140,135 272,79" fill="none" stroke="#B6765C" strokeWidth="0.7" opacity="0.55" />
          <path d="M 8,218 Q 140,274 272,218" fill="none" stroke="#B6765C" strokeWidth="0.8" opacity="0.6" />
          <path d="M 8,222 Q 140,278 272,222" fill="none" stroke="#B6765C" strokeWidth="1.1" opacity="0.72" />

          {/* Central Dotted Medallion */}
          <circle
            cx="140"
            cy="152"
            r="39"
            fill="#FFFDF7"
            fillOpacity="0.62"
            stroke="#B7755E"
            strokeWidth="0.95"
          />
          <circle
            cx="140"
            cy="152"
            r="35"
            fill="none"
            stroke="#B7755E"
            strokeWidth="0.95"
            strokeDasharray="1.5 3.2"
          />

          {/* Painted Heirloom Tomato */}
          <g transform="translate(140 156)">
            <ellipse cx="0" cy="3" rx="25" ry="20.5" fill={`url(#${uid}-tomato)`} />
            <ellipse cx="-8" cy="-4" rx="7" ry="4" transform="rotate(-24 -8 -4)" fill="#FFB896" opacity="0.52" />
            <ellipse cx="8" cy="11" rx="8" ry="3.5" transform="rotate(-14 8 11)" fill="#7E160A" opacity="0.22" />
            {/* Calyx leaves */}
            <path
              d="M0 -16 C-8 -17, -14 -11, -16 -8 C-10 -10, -5 -11, 0 -12 C5 -11, 10 -10, 16 -8 C14 -11, 8 -17, 0 -16 Z"
              fill="#466B32"
            />
            <path
              d="M0 -15 C-4 -22, -10 -23, -12 -21 C-6 -19, -3 -16, 0 -14 C4 -18, 10 -21, 14 -19 C9 -17, 4 -15, 0 -15 Z"
              fill="#628C48"
            />
            <path d="M0 -14 Q2 -21 6 -24" stroke="#3E602B" strokeWidth="2.2" strokeLinecap="round" fill="none" />
          </g>

          {/* Tiny burgundy wax seal left of medallion */}
          <g transform="translate(86 126)">
            <circle cx="0" cy="0" r="8.5" fill="#A02D38" />
            <circle cx="0" cy="0" r="5.3" fill="none" stroke="#CE757D" strokeWidth="0.9" />
          </g>

          {/* Tiny lemon slice right of medallion */}
          <g transform="translate(194 126) rotate(14)">
            <circle cx="0" cy="0" r="8" fill="#EBD060" stroke="#CCA731" strokeWidth="1" />
            <circle cx="0" cy="0" r="5.2" fill="#FCF1AC" />
          </g>

          {/* Tiny wildflower sprig left of "For you" */}
          <g transform="translate(66 196) rotate(-14)">
            <path d="M0 10 L-2 -8 M0 10 L5 -6 M0 10 L-7 -2" stroke="#6E8264" strokeWidth="1.3" strokeLinecap="round" />
            <circle cx="-2" cy="-8" r="2.7" fill="#A999BA" />
            <circle cx="5" cy="-6" r="2.7" fill="#F2CD5E" />
            <circle cx="-7" cy="-2" r="2.2" fill="#E3A5B2" />
          </g>

          {/* Tiny cherry pair right of "Kuny" */}
          <g transform="translate(208 186)">
            <path d="M-3 4 Q2 -6 8 -10 M5 5 Q5 -4 8 -10" stroke="#5E7B54" strokeWidth="1.2" strokeLinecap="round" fill="none" />
            <circle cx="-4" cy="6" r="4.1" fill="#991E37" />
            <circle cx="5" cy="7" r="4.1" fill="#82152C" />
          </g>

          {/* Curved handwritten "For you, Kuny" */}
          <text
            fill="#8E2A26"
            fontSize="23"
            fontWeight="600"
            style={{ fontFamily: "var(--font-dancing), Georgia, cursive" }}
          >
            <textPath href={`#${uid}-nameArc`} startOffset="50%" textAnchor="middle">
              For you, {recipientName}
            </textPath>
          </text>

          {/* Italic subline */}
          <text
            x="140"
            y="224"
            textAnchor="middle"
            fill="#7B4D3D"
            fontSize="11.5"
            fontStyle="italic"
            style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
          >
            packed with memories
          </text>

          {/* Angled "BEST BEFORE forever" stamp cleanly separated at bottom-right */}
          <g transform="translate(230 218) rotate(-22)">
            <rect
              x="-26"
              y="-12"
              width="52"
              height="22"
              rx="3"
              fill="none"
              stroke="#B2423B"
              strokeWidth="1.2"
            />
            <text
              x="0"
              y="-2"
              textAnchor="middle"
              fill="#B2423B"
              fontSize="5.1"
              fontWeight="700"
              letterSpacing="0.8"
              style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
            >
              BEST BEFORE
            </text>
            <text
              x="0"
              y="7"
              textAnchor="middle"
              fill="#B2423B"
              fontSize="8.2"
              fontStyle="italic"
              style={{ fontFamily: "var(--font-cormorant), Georgia, serif" }}
            >
              forever
            </text>
          </g>

          {/* Curved fine bottom typography */}
          <text
            fill="#8D7563"
            fontSize="5.4"
            fontWeight="600"
            letterSpacing="1.1"
            style={{ fontFamily: "var(--font-jakarta), sans-serif" }}
          >
            <textPath href={`#${uid}-botArc`} startOffset="50%" textAnchor="middle">
              NET WT. 100% LOVE • NO PRESERVATIVES
            </textPath>
          </text>
        </g>

        {/* 3. Top Metallic Rim Outer Collar */}
        <ellipse
          cx="140"
          cy="60"
          rx="132"
          ry="52"
          fill={`url(#${uid}-metalX)`}
          stroke="#797E7C"
          strokeWidth="1.6"
        />
        <ellipse
          cx="140"
          cy="58"
          rx="130"
          ry="50"
          fill="none"
          stroke="#F4F6F5"
          strokeOpacity="0.8"
          strokeWidth="1.8"
        />

        {/* 4. Deep Ribbed Interior Cavity (visible when opened!) */}
        <g clipPath={`url(#${uid}-cavityClip)`}>
          <rect x="10" y="10" width="260" height="106" fill={`url(#${uid}-innerWall)`} />
          {/* Deep concentric cylindrical wall ribs */}
          {[28, 40, 52, 64, 76].map((cy, idx) => (
            <ellipse
              key={cy}
              cx="140"
              cy={cy}
              rx={124 - idx * 2}
              ry={44 - idx * 1.4}
              fill="none"
              stroke={idx % 2 === 0 ? "#545957" : "#FFFFFF"}
              strokeOpacity={idx % 2 === 0 ? 0.45 : 0.35}
              strokeWidth="1.6"
            />
          ))}
          {/* Recessed metallic tin floor */}
          <ellipse
            cx="140"
            cy="92"
            rx="108"
            ry="36"
            fill={`url(#${uid}-innerFloor)`}
            stroke="#5D6260"
            strokeWidth="1.4"
          />
          <ellipse cx="140" cy="92" rx="76" ry="24" fill="none" stroke="#767C7A" strokeOpacity="0.55" strokeWidth="1.2" />
          <ellipse cx="140" cy="92" rx="44" ry="14" fill="none" stroke="#767C7A" strokeOpacity="0.45" strokeWidth="1" />
        </g>
        {/* Crisp inner cut edge */}
        <ellipse
          cx="140"
          cy="60"
          rx="126"
          ry="47"
          fill="none"
          stroke="#6A6F6D"
          strokeWidth="1.5"
        />
      </svg>

      {/* Closed Flat Metallic Lid with Concentric Pressed Rings & Right-Side Pull Tab */}
      <motion.svg
        viewBox="0 0 280 292"
        aria-hidden="true"
        initial={false}
        animate={
          isOpen
            ? { opacity: 0, scaleY: 0.55, y: -18 }
            : { opacity: 1, scaleY: 1, y: -pullOffset * 0.14 }
        }
        transition={{ duration: prefersReducedMotion ? 0.1 : 0.25 }}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
      >
        <defs>
          <radialGradient id={`${uid}-lidFace`} cx="45%" cy="44%" r="58%">
            <stop offset="0%" stopColor="#F5F7F6" />
            <stop offset="44%" stopColor="#D1D6D4" />
            <stop offset="82%" stopColor="#9FA5A2" />
            <stop offset="100%" stopColor="#E1E4E2" />
          </radialGradient>
          <linearGradient id={`${uid}-tabMetal`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F7F9F8" />
            <stop offset="48%" stopColor="#A9AFAC" />
            <stop offset="100%" stopColor="#E9ECEA" />
          </linearGradient>
        </defs>

        <ellipse
          cx="140"
          cy="60"
          rx="125"
          ry="46"
          fill={`url(#${uid}-lidFace)`}
          stroke="#777C7A"
          strokeWidth="1.4"
        />
        {/* Pressed concentric lid grooves */}
        <ellipse cx="140" cy="60" rx="112" ry="40" fill="none" stroke="#757A78" strokeOpacity="0.55" strokeWidth="1.5" />
        <ellipse cx="140" cy="60" rx="110" ry="39" fill="none" stroke="#FFFFFF" strokeOpacity="0.65" strokeWidth="1.1" />
        <ellipse cx="140" cy="60" rx="86" ry="29" fill="none" stroke="#757A78" strokeOpacity="0.45" strokeWidth="1.3" />
        <ellipse cx="140" cy="60" rx="56" ry="18" fill="none" stroke="#757A78" strokeOpacity="0.38" strokeWidth="1.1" />

        {/* Right-side pull tab */}
        <motion.g
          animate={{
            y: -pullOffset * 0.45,
            rotate: -pullOffset * 0.4,
          }}
          transition={{ type: "spring", stiffness: 260, damping: 20 }}
          style={{ transformOrigin: "218px 66px" }}
        >
          {/* Recessed finger shadow under ring */}
          <ellipse cx="174" cy="64" rx="22" ry="14" fill="#686D6B" fillOpacity="0.28" />
          {/* Tab tongue & rivet */}
          <rect
            x="192"
            y="54"
            width="42"
            height="19"
            rx="9.5"
            fill={`url(#${uid}-tabMetal)`}
            stroke="#6C7270"
            strokeWidth="1.3"
          />
          <circle cx="218" cy="63.5" r="4.5" fill="#B2B8B5" stroke="#646A68" strokeWidth="1.2" />
          {/* Pull-tab ring */}
          <ellipse
            cx="175"
            cy="61"
            rx="22"
            ry="13.5"
            fill="none"
            stroke={`url(#${uid}-tabMetal)`}
            strokeWidth="5.5"
          />
          <ellipse
            cx="175"
            cy="61"
            rx="22"
            ry="13.5"
            fill="none"
            stroke="#656A68"
            strokeWidth="1.1"
          />
          {/* Pearl pull-ring highlight matching screenshot */}
          <circle cx="175" cy="48" r="9.5" fill="#FFFDF9" fillOpacity="0.88" />
        </motion.g>
      </motion.svg>

      {/* Hinged Peeled-Back Metallic Lid Sheet (anchored at left rim, curled over top-left, behind Polaroids!) */}
      <AnimatePresence>
        {isOpen && (
          <motion.svg
            viewBox="0 0 280 292"
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 0, scaleY: 0.45, rotate: 14, y: 24 }
            }
            animate={{ opacity: 1, scaleY: 1, rotate: 0, y: 0 }}
            exit={{ opacity: 0, scaleY: 0.45, rotate: 14, y: 24 }}
            transition={{ type: "spring", stiffness: 165, damping: 16 }}
            style={{ transformOrigin: "36px 82px" }}
            className="pointer-events-none absolute inset-0 z-[15] h-full w-full overflow-visible"
          >
            <defs>
              <linearGradient id={`${uid}-peelMetal`} x1="12%" y1="10%" x2="88%" y2="85%">
                <stop offset="0%" stopColor="#EFF2F0" />
                <stop offset="22%" stopColor="#B8BEBC" />
                <stop offset="48%" stopColor="#FAFBF9" />
                <stop offset="72%" stopColor="#8C9290" />
                <stop offset="100%" stopColor="#D8DCDA" />
              </linearGradient>
            </defs>

            {/* Pull-tab ring peeking cleanly above the curled top edge */}
            <g transform="translate(88 -12) rotate(-18)">
              <ellipse cx="0" cy="0" rx="18" ry="11" fill="none" stroke="#B7BDBA" strokeWidth="4.8" />
              <ellipse cx="0" cy="0" rx="18" ry="11" fill="none" stroke="#646967" strokeWidth="1.2" />
              <ellipse cx="22" cy="4" rx="14" ry="8" fill="#CFD4D2" stroke="#6D7270" strokeWidth="1.2" />
            </g>

            {/* Realistic curved folded-back metallic lid anchored at bottom-left hinge (x:24, y:86) */}
            <path
              d="M 24,84 C 36,42 78,-12 146,-14 C 194,-15 212,12 198,38 C 180,68 110,76 42,84 Z"
              fill={`url(#${uid}-peelMetal)`}
              stroke="#6F7472"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            {/* Rolled back-side lip highlight along top arch */}
            <path
              d="M 48,46 C 72,8 112,-8 158,-8 C 186,-8 198,6 192,24"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.7"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            {/* Concentric pressed lid lines warped across the curved sheet */}
            <path
              d="M 40,74 C 58,40 94,4 148,2 C 176,1 190,14 182,30 C 168,54 114,62 56,72"
              fill="none"
              stroke="#6D7371"
              strokeOpacity="0.45"
              strokeWidth="1.4"
            />
            <path
              d="M 60,64 C 78,38 108,16 146,15 C 166,15 174,23 168,34 C 158,48 118,55 76,62"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            {/* Tiny golden sparkle glints on the curled lid */}
            <path d="M126 30 L128 35 L133 37 L128 39 L126 44 L124 39 L119 37 L124 35 Z" fill="#FBE18F" />
            <path d="M84 22 L85.5 25.5 L89 27 L85.5 28.5 L84 32 L82.5 28.5 L79 27 L82.5 25.5 Z" fill="#FFF7DE" />
          </motion.svg>
        )}
      </AnimatePresence>

      {/* Pastel Star Confetti Burst on Open */}
      <AnimatePresence>
        {isOpen && !prefersReducedMotion && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-4 z-[25]">
            {CONFETTI_BURST.map((star) => (
              <motion.svg
                key={star.id}
                viewBox="0 0 24 24"
                width={star.size}
                height={star.size}
                initial={{ opacity: 0.95, x: 0, y: 0, scale: 0.4, rotate: 0 }}
                animate={{
                  opacity: [0.95, 1, 0],
                  x: star.x,
                  y: star.y,
                  scale: [0.5, 1.15, 0.8],
                  rotate: 45,
                }}
                transition={{ duration: 0.9, delay: star.delay, ease: "easeOut" }}
                className="absolute"
              >
                <path
                  d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
                  fill={star.color}
                />
              </motion.svg>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Full-can tap target when closed so clicking anywhere on the tin opens it */}
      {!isOpen && (
        <button
          type="button"
          onClick={onTapCan}
          aria-label="Tap the vintage birthday tomato can to open your surprise"
          className="absolute inset-x-0 bottom-0 top-[76px] z-[25] cursor-pointer rounded-b-[48%_28px] bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
        />
      )}

      {/* Interactive Pull-Ring Target (closed state — supports both click and drag upward) */}
      {!isOpen && (
        <button
          type="button"
          onPointerDown={onRingPointerDown}
          onPointerMove={onRingPointerMove}
          onPointerUp={onRingPointerUp}
          aria-label="Pull the ring up or click to open childhood memory tin"
          className="group absolute left-1/2 top-0 z-30 flex h-[96px] w-[220px] -translate-x-1/2 cursor-grab items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] active:cursor-grabbing"
        >
          <span
            aria-hidden="true"
            className="h-20 w-48 rounded-full border-[1.8px] border-[#FFFDF8]/85 opacity-85 shadow-[0_0_22px_rgba(255,250,240,0.85)] transition-transform duration-300 group-hover:scale-105"
          />
        </button>
      )}
    </motion.div>
  );
}
