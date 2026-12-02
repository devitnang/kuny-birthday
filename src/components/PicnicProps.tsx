import React from "react";

export function WildflowerBouquet({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 140 170"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Sage stems */}
      <path d="M72 150 C64 115, 52 80, 42 36" stroke="#7A9274" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M74 150 C76 112, 74 75, 76 28" stroke="#6F8969" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M76 150 C88 116, 102 84, 114 48" stroke="#859B7E" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M73 150 C58 126, 36 104, 22 72" stroke="#8BA183" strokeWidth="2" strokeLinecap="round" />

      {/* Leaves */}
      <ellipse cx="48" cy="105" rx="14" ry="5.5" transform="rotate(-36 48 105)" fill="#8DA584" />
      <ellipse cx="96" cy="102" rx="13" ry="5" transform="rotate(34 96 102)" fill="#7E9776" />
      <ellipse cx="64" cy="82" rx="11" ry="4.5" transform="rotate(-24 64 82)" fill="#98AF8F" />

      {/* Lavender sprigs */}
      <g fill="#9E8FB9">
        <ellipse cx="41" cy="34" rx="4.5" ry="6.5" transform="rotate(-14 41 34)" />
        <ellipse cx="34" cy="46" rx="4.2" ry="6" transform="rotate(-28 34 46)" fill="#B1A3C9" />
        <ellipse cx="47" cy="48" rx="4.2" ry="6" transform="rotate(12 47 48)" />
        <ellipse cx="38" cy="60" rx="4.4" ry="6" transform="rotate(-18 38 60)" fill="#8E7EA9" />
        <ellipse cx="22" cy="70" rx="4" ry="5.5" transform="rotate(-35 22 70)" fill="#B3A5CB" />
        <ellipse cx="28" cy="81" rx="4" ry="5.5" transform="rotate(-20 28 81)" />
      </g>

      {/* Sunny buttercup daisies */}
      <g transform="translate(77 38)">
        <ellipse cx="0" cy="-11" rx="6" ry="9" fill="#F6D569" />
        <ellipse cx="10" cy="-3" rx="6" ry="9" transform="rotate(68 10 -3)" fill="#F1C84B" />
        <ellipse cx="6" cy="9" rx="6" ry="9" transform="rotate(142 6 9)" fill="#F7DA78" />
        <ellipse cx="-6" cy="9" rx="6" ry="9" transform="rotate(-142 -6 9)" fill="#EFC546" />
        <ellipse cx="-10" cy="-3" rx="6" ry="9" transform="rotate(-68 -10 -3)" fill="#F5D262" />
        <circle cx="0" cy="0" r="5" fill="#C98336" />
      </g>

      <g transform="translate(111 54) scale(0.82)">
        <ellipse cx="0" cy="-11" rx="6" ry="9" fill="#F5D05E" />
        <ellipse cx="10" cy="-3" rx="6" ry="9" transform="rotate(72 10 -3)" fill="#ECC143" />
        <ellipse cx="6" cy="9" rx="6" ry="9" transform="rotate(144 6 9)" fill="#F7DB7D" />
        <ellipse cx="-6" cy="9" rx="6" ry="9" transform="rotate(-144 -6 9)" fill="#F0C649" />
        <ellipse cx="-10" cy="-3" rx="6" ry="9" transform="rotate(-72 -10 -3)" fill="#F5D05E" />
        <circle cx="0" cy="0" r="5" fill="#C98336" />
      </g>

      {/* Cream twine bow */}
      <path d="M58 118 Q74 125 89 117" stroke="#C8A986" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M74 121 C64 114, 56 122, 66 127 C70 128, 74 124, 74 121 Z" stroke="#B99672" strokeWidth="2.2" fill="#E8D3B7" />
      <path d="M74 121 C84 114, 92 122, 82 127 C78 128, 74 124, 74 121 Z" stroke="#B99672" strokeWidth="2.2" fill="#E8D3B7" />
      <path d="M73 123 L66 143 M75 123 L83 142" stroke="#B99672" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PinkLemonadeJar({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 130 175"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Cute striped straw */}
      <path d="M84 12 L68 118" stroke="#FFF8F4" strokeWidth="7" strokeLinecap="round" />
      <path d="M84 12 L68 118" stroke="#D87D8F" strokeWidth="7" strokeDasharray="6 7" strokeLinecap="round" />

      {/* Jar body */}
      <rect x="26" y="46" width="76" height="110" rx="18" fill="#FFFDFB" fillOpacity="0.68" stroke="#C5D4D0" strokeWidth="2.5" />
      {/* Jar neck */}
      <rect x="34" y="34" width="60" height="14" rx="5" fill="#F8FBFA" stroke="#B9CAC6" strokeWidth="2" />
      <line x1="36" y1="41" x2="92" y2="41" stroke="#CBD8D5" strokeWidth="1.5" />

      {/* Rosy pink lemonade liquid */}
      <path
        d="M30 78 Q64 72 98 78 L98 136 Q98 152 82 152 L46 152 Q30 152 30 136 Z"
        fill="#F4A5B4"
        fillOpacity="0.72"
      />
      {/* Ice cubes */}
      <rect x="39" y="86" width="22" height="20" rx="5" transform="rotate(-12 39 86)" fill="#FFFFFF" fillOpacity="0.58" />
      <rect x="65" y="92" width="22" height="20" rx="5" transform="rotate(14 65 92)" fill="#FFFFFF" fillOpacity="0.5" />
      {/* Lemon slice & strawberry float */}
      <circle cx="54" cy="126" r="14" fill="#FBE588" stroke="#E4C144" strokeWidth="2" />
      <circle cx="54" cy="126" r="9.5" fill="#FCEFA8" />
      <ellipse cx="78" cy="120" rx="8" ry="10" transform="rotate(20 78 120)" fill="#C93E58" />

      {/* Glass shine */}
      <path d="M36 62 L36 138" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function PicnicBasket({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 210 155"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Woven handle */}
      <path d="M55 62 C58 14, 150 14, 153 62" stroke="#9D704A" strokeWidth="10" strokeLinecap="round" />
      <path d="M55 62 C58 14, 150 14, 153 62" stroke="#C5986E" strokeWidth="5" strokeDasharray="6 6" strokeLinecap="round" />

      {/* Checkered red-and-white cloth peeking out */}
      <path d="M36 66 L176 66 L160 95 L134 80 L114 96 L88 78 L58 95 Z" fill="#FFFDF8" stroke="#DECBB4" strokeWidth="1.5" />
      <path d="M52 66 L66 90 L86 78 L72 66 Z" fill="#C44D63" opacity="0.85" />
      <path d="M98 66 L114 94 L132 80 L120 66 Z" fill="#C44D63" opacity="0.85" />
      <path d="M144 66 L158 91 L172 68 Z" fill="#C44D63" opacity="0.85" />

      {/* Wicker basket body */}
      <path
        d="M26 62 L184 62 L166 134 Q164 142 154 142 L56 142 Q46 142 44 134 Z"
        fill="#BA8B5E"
        stroke="#8C623D"
        strokeWidth="2.5"
      />
      {/* Rim */}
      <rect x="20" y="54" width="170" height="14" rx="7" fill="#CE9F73" stroke="#8C623D" strokeWidth="2.2" />
      {/* Weave lines */}
      <g stroke="#8F6540" strokeWidth="2" opacity="0.55">
        <line x1="34" y1="84" x2="176" y2="84" />
        <line x1="39" y1="104" x2="171" y2="104" />
        <line x1="44" y1="124" x2="166" y2="124" />
        <line x1="65" y1="68" x2="72" y2="140" />
        <line x1="105" y1="68" x2="105" y2="140" />
        <line x1="145" y1="68" x2="138" y2="140" />
      </g>

      {/* Red-and-white ribbon bow tied on rim */}
      <g transform="translate(154 58) rotate(10)">
        <path d="M0 0 C-14 -12, -22 -2, -10 6 C-6 8, -2 4, 0 0 Z" fill="#FFFDF9" stroke="#C83E52" strokeWidth="2" />
        <path d="M0 0 C14 -12, 22 -2, 10 6 C6 8, 2 4, 0 0 Z" fill="#C83E52" stroke="#9F2638" strokeWidth="1.6" />
        <path d="M-2 3 L-11 21 M2 3 L12 20" stroke="#C83E52" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M-2 3 L-11 21" stroke="#FFFDF9" strokeWidth="1.2" strokeDasharray="3 3" strokeLinecap="round" />
        <circle cx="0" cy="1" r="3.5" fill="#B52F43" />
      </g>
    </svg>
  );
}

export function CherryPair({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 110 105"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M36 62 Q48 26 70 12" stroke="#6E8764" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M74 68 Q68 38 70 12" stroke="#6E8764" strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="78" cy="18" rx="11" ry="5" transform="rotate(24 78 18)" fill="#7E9B72" />
      <circle cx="33" cy="70" r="19" fill="#9E1E3C" />
      <ellipse cx="26" cy="63" rx="5.5" ry="3.5" transform="rotate(-28 26 63)" fill="#E27C94" opacity="0.7" />
      <circle cx="75" cy="76" r="19" fill="#8F1733" />
      <ellipse cx="68" cy="69" rx="5.5" ry="3.5" transform="rotate(-28 68 69)" fill="#E27C94" opacity="0.65" />
    </svg>
  );
}

export type ScrapbookMotif = "wax" | "flower" | "cherry" | "star";

function ScrapbookMotifIcon({ motif }: { motif: ScrapbookMotif }) {
  if (motif === "wax") {
    return (
      <span
        aria-hidden="true"
        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#8F2345] shadow-xs"
      >
        <span className="h-2.5 w-2.5 rounded-full border border-[#D47491]/60" />
      </span>
    );
  }
  if (motif === "flower") {
    return (
      <svg viewBox="0 0 28 28" className="h-5 w-5 shrink-0" aria-hidden="true">
        <circle cx="14" cy="14" r="3.8" fill="#E8C77B" />
        <circle cx="14" cy="8" r="3.2" fill="#D89BA7" />
        <circle cx="19.5" cy="11.5" r="3.2" fill="#E3B4BD" />
        <circle cx="18" cy="18" r="3.2" fill="#D89BA7" />
        <circle cx="10" cy="18" r="3.2" fill="#E3B4BD" />
        <circle cx="8.5" cy="11.5" r="3.2" fill="#D89BA7" />
      </svg>
    );
  }
  if (motif === "cherry") {
    return (
      <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0" aria-hidden="true">
        <path d="M8 14 Q12 6 16 4 M16 15 Q15 8 16 4" stroke="#6E8764" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <circle cx="7.5" cy="16" r="3.5" fill="#9E1E3C" />
        <circle cx="16" cy="17" r="3.5" fill="#8F1733" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-4.5 w-4.5 shrink-0 text-[#D49746]" fill="currentColor" aria-hidden="true">
      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
    </svg>
  );
}

export function ScrapbookNoteCard({
  label,
  motif,
  isActive = false,
  onClick,
  className = "",
}: {
  label: string;
  motif: ScrapbookMotif;
  isActive?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open birthday card: ${label}`}
      className={`paper-grain group relative flex h-12 w-12 cursor-pointer items-center justify-center rounded-[4px] border transition-all duration-200 hover:-translate-y-1 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] sm:h-14 sm:w-14 ${
        isActive
          ? "border-[#8F2345] bg-[#FFFDF9] ring-2 ring-[#8F2345]/30 shadow-[0_10px_20px_rgba(143,35,69,0.28)]"
          : "border-[#DFCCA9] bg-[#FFFDF7] shadow-[0_6px_14px_rgba(74,57,47,0.22)] hover:border-[#B88B7A]"
      } ${className}`}
    >
      {/* Inner folded letter frame matching storyboard square mini-cards */}
      <span
        aria-hidden="true"
        className="flex h-[82%] w-[82%] items-center justify-center rounded-[2px] border border-[#EADBC2] bg-[#FAF2E4]/70"
      >
        <ScrapbookMotifIcon motif={motif} />
      </span>
    </button>
  );
}

export function RibbonScroll({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 76" fill="none" aria-hidden="true" className={className}>
      {/* Rolled cream parchment */}
      <rect x="14" y="24" width="146" height="32" rx="14" fill="#F9F1E2" stroke="#DFCBB0" strokeWidth="1.8" />
      <ellipse cx="22" cy="40" rx="8" ry="15" fill="#E9D8BE" stroke="#CDB493" strokeWidth="1.5" />
      <ellipse cx="22" cy="40" rx="3.5" ry="7" fill="#C4A882" />
      <path d="M150 24 C160 24, 166 31, 166 40 C166 49, 160 56, 150 56" stroke="#DFCBB0" strokeWidth="1.8" />
      <line x1="34" y1="31" x2="146" y2="31" stroke="#FFFDF9" strokeWidth="2" opacity="0.8" />

      {/* Dusty pink ribbon tie */}
      <rect x="82" y="22" width="12" height="36" rx="2" fill="#D88A9A" />
      <path d="M88 26 C72 10, 62 18, 74 28 C78 31, 86 28, 88 26 Z" fill="#E4A1AF" stroke="#C47485" strokeWidth="1.3" />
      <path d="M88 26 C104 10, 114 18, 102 28 C98 31, 90 28, 88 26 Z" fill="#E4A1AF" stroke="#C47485" strokeWidth="1.3" />
      <path d="M85 32 L72 52 M91 32 L106 50" stroke="#C47485" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
