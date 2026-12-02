"use client";

import React, { useId } from "react";
import Image from "next/image";
import type { GalleryImage } from "@/lib/gallery";

/**
 * White party hat with red polka dots and curly silver tinsel on top.
 * Uses React useId() so SVG gradient/clip IDs stay unique across instances.
 */
export function PolkaDotPartyHat({ className = "" }: { className?: string }) {
  const uid = useId();
  const clipId = `partyHatCone-${uid}`;
  const gradId = `hatBodyGrad-${uid}`;

  return (
    <svg
      viewBox="0 0 140 165"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={clipId}>
          <path d="M72 34 L18 144 Q72 158 124 144 Z" />
        </clipPath>
        <linearGradient id={gradId} x1="25%" y1="20%" x2="90%" y2="85%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="68%" stopColor="#F4F0EA" />
          <stop offset="100%" stopColor="#E3DDD5" />
        </linearGradient>
      </defs>

      {/* Curly metallic silver tinsel strands at hat tip */}
      <g stroke="#B8B4AE" strokeWidth="1.4" strokeLinecap="round" fill="none">
        <path d="M72 35 C66 22, 58 17, 50 14" />
        <path d="M72 35 C68 18, 70 8, 65 3" stroke="#9B9791" />
        <path d="M72 35 C76 19, 86 11, 93 6" />
        <path d="M72 35 C81 24, 92 22, 102 19" stroke="#C8C4BE" />
        <path d="M72 35 C61 28, 49 28, 40 24" stroke="#A6A29C" />
        <path d="M72 35 C74 22, 79 14, 78 5" stroke="#D1CDC7" />
      </g>

      {/* Party hat cone */}
      <path
        d="M72 34 L18 144 Q72 158 124 144 Z"
        fill={`url(#${gradId})`}
        stroke="#D8D1C7"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Red polka dots clipped neatly inside cone */}
      <g clipPath={`url(#${clipId})`} fill="#DA2C2C">
        <circle cx="71" cy="56" r="5.5" />
        <circle cx="54" cy="79" r="6" />
        <circle cx="85" cy="76" r="5.8" />
        <circle cx="42" cy="103" r="6.2" />
        <circle cx="69" cy="100" r="6.3" />
        <circle cx="98" cy="102" r="5.8" />
        <circle cx="31" cy="130" r="6.4" />
        <circle cx="57" cy="126" r="6.5" />
        <circle cx="84" cy="128" r="6.4" />
        <circle cx="111" cy="129" r="6" />
        <circle cx="44" cy="147" r="5.6" />
        <circle cx="72" cy="148" r="5.8" />
        <circle cx="99" cy="147" r="5.5" />
      </g>

      {/* Subtle shadow rim along bottom curve */}
      <path
        d="M21 144 Q72 157 121 144"
        stroke="#CFC7BC"
        strokeWidth="1.2"
        fill="none"
      />
    </svg>
  );
}

/**
 * Fallback minimalist cameo head cutout slot shown before a childhood photo
 * is placed into public/assets/images/young/.
 */
export function YoungPhotoPlaceholderCutout() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[48%_48%_46%_46%] border border-[#DCD3C7] bg-gradient-to-b from-[#FAF6F0] to-[#ECE4D8] shadow-[0_18px_36px_-18px_rgba(92,74,62,0.28)]">
      <svg viewBox="0 0 180 210" className="h-full w-full" aria-hidden="true">
        <ellipse cx="90" cy="116" rx="58" ry="68" fill="#F3E7DA" />
        <path
          d="M31 112 C28 60, 56 32, 90 32 C124 32, 152 60, 149 112 C144 82, 132 76, 122 86 C113 74, 98 74, 90 85 C81 74, 67 74, 58 86 C48 76, 36 82, 31 112 Z"
          fill="#4A3C37"
        />
        <circle cx="69" cy="116" r="4.2" fill="#4A3C37" />
        <circle cx="111" cy="116" r="4.2" fill="#4A3C37" />
        <circle cx="70.5" cy="114.5" r="1.4" fill="#FFFDF9" />
        <circle cx="112.5" cy="114.5" r="1.4" fill="#FFFDF9" />
        <ellipse cx="56" cy="130" rx="8.5" ry="5" fill="#E39CA6" opacity="0.45" />
        <ellipse cx="124" cy="130" rx="8.5" ry="5" fill="#E39CA6" opacity="0.45" />
        <path
          d="M88 124 Q90 128 92 124"
          stroke="#A88573"
          strokeWidth="1.6"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M80 142 Q90 148 100 142"
          stroke="#9E6E66"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
}

export function pickFeaturedYoungPortrait(youngImages: GalleryImage[]) {
  const closeupPortrait = youngImages.find((img) => img.id.includes("IMG_9420"));
  const featuredYoungImage = closeupPortrait ?? youngImages[0];
  const isSundaeCloseup = featuredYoungImage?.id.includes("IMG_9420");
  return { featuredYoungImage, isSundaeCloseup };
}

interface HeroPortraitCutoutProps {
  featuredYoungImage?: GalleryImage;
  isSundaeCloseup?: boolean;
  sizes?: string;
  priority?: boolean;
  /** Keep soft radial edge fade for Hero; set false for crisp framed medallion */
  featheredEdge?: boolean;
}

/**
 * Shared cutout portrait oval + tilted polka-dot party hat used both as
 * static Hero portrait and inside the scroll-driven traveling portrait.
 */
export function HeroPortraitCutout({
  featuredYoungImage,
  isSundaeCloseup = false,
  sizes = "(max-width: 640px) 160px, 192px",
  priority = true,
  featheredEdge = true,
}: HeroPortraitCutoutProps) {
  return (
    <div className="relative h-full w-full">
      <PolkaDotPartyHat className="pointer-events-none absolute -right-3 -top-[4.4rem] z-20 h-32 w-28 rotate-[22deg] drop-shadow-[0_6px_12px_rgba(74,57,47,0.12)] sm:-right-4 sm:-top-[5.2rem] sm:h-36 sm:w-32" />

      {featuredYoungImage ? (
        <div
          className="relative h-full w-full overflow-hidden rounded-[48%_48%_50%_50%] bg-[#EAE2D6] shadow-[0_18px_36px_-18px_rgba(74,57,47,0.3)]"
          style={
            featheredEdge
              ? {
                  WebkitMaskImage:
                    "radial-gradient(ellipse 92% 94% at 50% 50%, #000 84%, transparent 100%)",
                  maskImage:
                    "radial-gradient(ellipse 92% 94% at 50% 50%, #000 84%, transparent 100%)",
                }
              : undefined
          }
        >
          <Image
            src={featuredYoungImage.src}
            alt={featuredYoungImage.alt}
            width={featuredYoungImage.width}
            height={featuredYoungImage.height}
            priority={priority}
            sizes={sizes}
            style={
              isSundaeCloseup
                ? { transform: "scale(1.88)", transformOrigin: "50% 37%" }
                : undefined
            }
            className={`h-full w-full object-cover ${
              isSundaeCloseup ? "object-center" : "object-top"
            }`}
          />
        </div>
      ) : (
        <YoungPhotoPlaceholderCutout />
      )}
    </div>
  );
}
