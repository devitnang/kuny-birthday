import React from "react";

interface BotanicalClusterProps {
  className?: string;
  flip?: boolean;
}

/**
 * Hand-crafted muted pink, lavender, and sage green floral botanical SVG
 * embellishing the romantic envelope and letter card.
 */
export function BotanicalCluster({ className = "", flip = false }: BotanicalClusterProps) {
  return (
    <svg
      viewBox="0 0 180 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
    >
      {/* Sage green foliage stems */}
      <path
        d="M20 132 C42 108, 66 84, 96 42"
        stroke="#7F9478"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M24 134 C54 118, 92 104, 138 78"
        stroke="#8FA189"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M28 128 C34 94, 44 62, 60 24"
        stroke="#92A38C"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Sage leaves */}
      <path
        d="M46 105 C33 96, 30 82, 42 78 C51 86, 52 97, 46 105 Z"
        fill="#9EB096"
        opacity="0.88"
      />
      <path
        d="M65 89 C76 78, 91 81, 90 93 C80 99, 69 96, 65 89 Z"
        fill="#889C80"
        opacity="0.85"
      />
      <path
        d="M95 103 C109 96, 121 102, 118 113 C106 116, 98 110, 95 103 Z"
        fill="#A4B69D"
        opacity="0.85"
      />
      <path
        d="M36 74 C24 66, 25 53, 35 50 C43 58, 42 68, 36 74 Z"
        fill="#8FA189"
        opacity="0.8"
      />

      {/* Lavender sprig buds along upper stem */}
      <g fill="#A898BA">
        <ellipse cx="60" cy="22" rx="4.2" ry="6.2" transform="rotate(-10 60 22)" />
        <ellipse cx="51" cy="34" rx="4" ry="5.5" transform="rotate(-26 51 34)" fill="#B6A7C7" />
        <ellipse cx="64" cy="37" rx="4" ry="5.6" transform="rotate(14 64 37)" />
        <ellipse cx="46" cy="48" rx="4.2" ry="5.8" transform="rotate(-22 46 48)" fill="#9E8CB2" />
        <ellipse cx="59" cy="51" rx="4.1" ry="5.6" transform="rotate(18 59 51)" fill="#BFB2CF" />
        <ellipse cx="43" cy="63" rx="3.9" ry="5.3" transform="rotate(-18 43 63)" />
        <ellipse cx="54" cy="67" rx="3.8" ry="5.2" transform="rotate(14 54 67)" fill="#B6A7C7" />
      </g>

      {/* Secondary lavender stem toward right */}
      <g fill="#B3A3C4" opacity="0.95">
        <ellipse cx="141" cy="76" rx="4" ry="5.6" transform="rotate(52 141 76)" />
        <ellipse cx="129" cy="75" rx="3.8" ry="5.2" transform="rotate(24 129 75)" fill="#9E8CB2" />
        <ellipse cx="131" cy="88" rx="3.8" ry="5.2" transform="rotate(75 131 88)" />
        <ellipse cx="118" cy="85" rx="4" ry="5.5" transform="rotate(32 118 85)" fill="#C3B6D2" />
      </g>

      {/* Main muted pink blossom */}
      <g transform="translate(92 48)">
        <ellipse cx="0" cy="-12" rx="9" ry="12" fill="#E3B4BD" />
        <ellipse cx="11" cy="-3" rx="9" ry="11.5" transform="rotate(68 11 -3)" fill="#D99FA9" />
        <ellipse cx="7" cy="10" rx="9" ry="11.5" transform="rotate(140 7 10)" fill="#E4B7C0" />
        <ellipse cx="-7" cy="10" rx="9" ry="11.5" transform="rotate(-140 -7 10)" fill="#D799A4" />
        <ellipse cx="-11" cy="-3" rx="9" ry="11.5" transform="rotate(-68 -11 -3)" fill="#E2B1BB" />
        <circle cx="0" cy="0" r="6" fill="#E8C98F" />
        <circle cx="-1.5" cy="-1.5" r="1.4" fill="#B68646" />
        <circle cx="2" cy="1" r="1.2" fill="#B68646" />
        <circle cx="0" cy="2.2" r="1.1" fill="#B68646" />
      </g>

      {/* Smaller companion rose blossom */}
      <g transform="translate(72 104) scale(0.72)">
        <ellipse cx="0" cy="-11" rx="8.5" ry="11" fill="#DFABB5" />
        <ellipse cx="10" cy="-3" rx="8.5" ry="11" transform="rotate(72 10 -3)" fill="#D3929E" />
        <ellipse cx="6" cy="9" rx="8.5" ry="11" transform="rotate(144 6 9)" fill="#E5BBC3" />
        <ellipse cx="-6" cy="9" rx="8.5" ry="11" transform="rotate(-144 -6 9)" fill="#D799A4" />
        <ellipse cx="-10" cy="-3" rx="8.5" ry="11" transform="rotate(-72 -10 -3)" fill="#DFABB5" />
        <circle cx="0" cy="0" r="5" fill="#E6C78A" />
      </g>

      {/* Tiny cream wildflowers */}
      <circle cx="115" cy="60" r="3.4" fill="#FAF2E4" stroke="#D89BA7" strokeWidth="1" />
      <circle cx="53" cy="86" r="2.8" fill="#FAF2E4" stroke="#A798B8" strokeWidth="0.9" />
    </svg>
  );
}

export function WaxSeal({
  className = "",
  isHovered = false,
}: {
  className?: string;
  isHovered?: boolean;
}) {
  return (
    <div
      className={`relative flex items-center justify-center transition-transform duration-300 ${
        isHovered ? "scale-105" : ""
      } ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        className="h-full w-full drop-shadow-[0_6px_14px_rgba(92,20,42,0.38)]"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="waxGrad" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#AD3258" />
            <stop offset="55%" stopColor="#8F2345" />
            <stop offset="100%" stopColor="#65132C" />
          </radialGradient>
          <radialGradient id="waxInner" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#801D3C" />
            <stop offset="100%" stopColor="#9C294D" />
          </radialGradient>
        </defs>
        {/* Organic scalloped outer wax rim */}
        <path
          d="M50 4 C58 3, 64 7, 71 9 C79 11, 85 16, 89 24 C94 31, 96 39, 95 48 C96 57, 94 65, 89 73 C84 81, 77 86, 69 90 C61 94, 53 96, 44 94 C36 94, 28 90, 21 84 C14 78, 9 70, 7 61 C4 53, 5 44, 8 36 C10 27, 15 19, 23 13 C31 8, 41 4, 50 4 Z"
          fill="url(#waxGrad)"
        />
        {/* Recessed embossed ring */}
        <circle
          cx="50"
          cy="50"
          r="33"
          fill="url(#waxInner)"
          stroke="#B84B6E"
          strokeOpacity="0.45"
          strokeWidth="1.8"
        />
        <circle
          cx="50"
          cy="50"
          r="29"
          fill="none"
          stroke="#4F0E22"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        {/* Specular highlight */}
        <ellipse
          cx="36"
          cy="30"
          rx="11"
          ry="5"
          transform="rotate(-25 36 30)"
          fill="#FFFFFF"
          opacity="0.16"
        />
        {/* Embossed Heart icon */}
        <path
          d="M50 67 C50 67 32 55.5 32 43.2 C32 37.5 36.5 33.5 41.8 33.5 C45.4 33.5 48.4 35.4 50 38.2 C51.6 35.4 54.6 33.5 58.2 33.5 C63.5 33.5 68 37.5 68 43.2 C68 55.5 50 67 50 67 Z"
          fill="#BA486A"
          stroke="#571026"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path
          d="M50 65.5 C50 65.5 33.5 54.8 33.5 43.4 C33.5 38.5 37.3 35 41.8 35 C45.2 35 48.2 37 50 39.8 C51.8 37 54.8 35 58.2 35 C62.7 35 66.5 38.5 66.5 43.4 C66.5 54.8 50 65.5 50 65.5 Z"
          fill="#D47491"
          opacity="0.35"
        />
      </svg>
    </div>
  );
}
