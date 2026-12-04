"use client";

import React, { useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowDown, CalendarHeart, Music2 } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { GalleryImage } from "@/lib/gallery";
import {
  HeroPortraitCutout,
  pickFeaturedYoungPortrait,
} from "@/components/HeroPortraitVisual";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const CALENDAR_YEAR = 2027;

interface CalendarCell {
  key: string;
  day: number;
  inMonth: boolean;
  row: number;
  col: number;
}

const BURST_PARTICLES = [
  { id: "p1", dx: -42, dy: -46, rotate: -22, color: "#D87A93", kind: "heart" as const },
  { id: "p2", dx: 44, dy: -44, rotate: 24, color: "#E8B75D", kind: "star" as const },
  { id: "p3", dx: -56, dy: -8, rotate: -14, color: "#8F2345", kind: "star" as const },
  { id: "p4", dx: 56, dy: -10, rotate: 18, color: "#8EA187", kind: "dot" as const },
  { id: "p5", dx: -24, dy: -62, rotate: -8, color: "#F2A6B8", kind: "dot" as const },
  { id: "p6", dx: 24, dy: -60, rotate: 15, color: "#D87A93", kind: "heart" as const },
] as const;

function buildJanuaryGrid(year: number): CalendarCell[] {
  const firstWeekday = new Date(year, 0, 1).getDay();
  const daysInJanuary = 31;
  const daysInPrevDecember = 31;
  const totalCells = Math.ceil((firstWeekday + daysInJanuary) / 7) * 7;

  const cells: CalendarCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const row = Math.floor(i / 7);
    const col = i % 7;

    if (i < firstWeekday) {
      const day = daysInPrevDecember - firstWeekday + 1 + i;
      cells.push({ key: `${year}-prev-${day}`, day, inMonth: false, row, col });
    } else if (i < firstWeekday + daysInJanuary) {
      const day = i - firstWeekday + 1;
      cells.push({ key: `${year}-jan-${day}`, day, inMonth: true, row, col });
    } else {
      const day = i - (firstWeekday + daysInJanuary) + 1;
      cells.push({ key: `${year}-next-${day}`, day, inMonth: false, row, col });
    }
  }
  return cells;
}

function BurstParticleIcon({
  kind,
  color,
}: {
  kind: "heart" | "star" | "dot";
  color: string;
}) {
  if (kind === "heart") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill={color}>
        <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
      </svg>
    );
  }
  if (kind === "star") {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill={color}>
        <path d="M12 1L14.4 9.6L23 12L14.4 14.4L12 23L9.6 14.4L1 12L9.6 9.6L12 1Z" />
      </svg>
    );
  }
  return <span className="block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />;
}

interface BirthdayCalendarSectionProps {
  youngImages?: GalleryImage[];
  sectionRef?: React.RefObject<HTMLElement | null>;
  dobAnchorRef?: React.RefObject<HTMLDivElement | null>;
  hasScrollPortrait?: boolean;
  onLayoutSettled?: () => void;
}

export function BirthdayCalendarSection({
  youngImages = [],
  sectionRef,
  dobAnchorRef,
  hasScrollPortrait = false,
  onLayoutSettled,
}: BirthdayCalendarSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const localSectionRef = useRef<HTMLElement | null>(null);
  const isCalendarInView = useInView(localSectionRef, { margin: "160px 0px" });
  const shouldAnimateLoop = isCalendarInView && !prefersReducedMotion;
  const { calendarSection } = BIRTHDAY_CONFIG;
  const { featuredYoungImage, isSundaeCloseup } = pickFeaturedYoungPortrait(youngImages);

  const [selectedDay, setSelectedDay] = useState<number>(calendarSection.birthDay);
  const [gridBurstKey, setGridBurstKey] = useState(0);

  const calendarCells = useMemo(() => buildJanuaryGrid(CALENDAR_YEAR), []);

  const handleSelectDay = (day: number) => {
    setSelectedDay(day);
    if (day === calendarSection.birthDay) {
      setGridBurstKey((k) => k + 1);
    }
  };

  const handleScrollToMixtape = () => {
    const nextSection = document.getElementById("music-mixtape");
    nextSection?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  return (
    <section
      ref={(node) => {
        localSectionRef.current = node;
        if (sectionRef) {
          sectionRef.current = node;
        }
      }}
      id="birthday-calendar"
      aria-label="Birthday calendar for January 19"
      className="relative overflow-x-clip border-t border-[#E9DAC5]/75 bg-[#FAF5EE] py-14 sm:py-24"
    >
      {/* Soft pastel ambient lighting orbs (radial gradients avoid large blur-3xl GPU textures) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -left-24 top-10 h-96 w-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(245,198,212,0.34) 0%, transparent 68%)" }}
        />
        <div
          className="absolute -right-20 bottom-12 h-[420px] w-[420px] rounded-full"
          style={{ background: "radial-gradient(circle, rgba(252,240,201,0.62) 0%, transparent 68%)" }}
        />
        <div
          className="absolute left-1/2 top-1/3 h-80 w-[480px] -translate-x-1/2 rounded-full"
          style={{ background: "radial-gradient(ellipse at center, rgba(221,233,223,0.38) 0%, transparent 68%)" }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-8">
        {/* Eyebrow Pill */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.72, ease: EASE_SMOOTH }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E5C9D1] bg-[#FFFDF9]/90 px-4 py-1.5 font-sans text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8F2345] shadow-xs">
            <CalendarHeart className="h-3.5 w-3.5" />
            {calendarSection.eyebrow}
          </span>
        </motion.div>

        {/* Centered Interactive January Calendar Card */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          onAnimationComplete={() => onLayoutSettled?.()}
          transition={{ duration: 0.72, delay: 0.08, ease: EASE_SMOOTH }}
          className="mx-auto mt-7 w-full max-w-xl sm:mt-8"
        >
            <div className="paper-grain relative rounded-[24px] border border-[#E4D1BC] bg-[#FFFDF9]/95 p-3.5 shadow-[0_28px_70px_-24px_rgba(74,57,47,0.2)] min-[375px]:p-5 sm:rounded-[30px] sm:p-7">
              {/* Calendar Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFE3D2] pb-4">
                <div>
                  <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8F2345]">
                    {BIRTHDAY_CONFIG.recipientName}&apos;s Birthday Month
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-semibold tracking-tight text-[#3F3027] min-[375px]:text-3xl sm:text-4xl">
                    {calendarSection.monthName}{" "}
                    <span className="font-normal italic text-[#6E594B]">{CALENDAR_YEAR}</span>
                  </h3>
                </div>

                {/* Single Year Pill Badge */}
                <span className="inline-flex items-center rounded-full bg-[#8F2345] px-4 py-1.5 font-sans text-xs font-semibold text-[#FFFDF8] shadow-xs">
                  {CALENDAR_YEAR}
                </span>
              </div>

              {/* Weekday Labels */}
              <div className="mt-4 grid grid-cols-7 gap-1 text-center min-[375px]:gap-1.5 sm:mt-5 sm:gap-2">
                {WEEKDAYS.map((weekday) => (
                  <div
                    key={weekday}
                    className="py-1 font-sans text-[9px] font-semibold uppercase tracking-[0.06em] text-[#6E594A] min-[375px]:text-[10px] min-[375px]:tracking-[0.14em] sm:text-[11px] sm:tracking-[0.18em]"
                  >
                    {weekday}
                  </div>
                ))}
              </div>

              {/* Smooth Animated Monthly Day Grid */}
              <div className="mt-2 grid grid-cols-7 gap-1 min-[375px]:gap-1.5 sm:gap-2.5">
                {calendarCells.map((cell) => {
                  if (!cell.inMonth) {
                    return (
                      <div
                        key={cell.key}
                        aria-hidden="true"
                        className="flex aspect-square items-center justify-center rounded-xl font-sans text-xs font-medium text-[#9B8574]/85 sm:rounded-2xl sm:text-sm"
                      >
                        {cell.day}
                      </div>
                    );
                  }

                  const isBirthday = cell.day === calendarSection.birthDay;
                  const isSelected = cell.day === selectedDay;

                  return (
                    <motion.button
                      key={cell.key}
                      type="button"
                      onClick={() => handleSelectDay(cell.day)}
                      aria-pressed={isSelected}
                      aria-label={
                        isBirthday
                          ? `January ${cell.day} — ${BIRTHDAY_CONFIG.recipientName}'s Date of Birth`
                          : `January ${cell.day}, ${CALENDAR_YEAR}`
                      }
                      initial={
                        prefersReducedMotion
                          ? false
                          : isBirthday
                            ? { opacity: 0.4 }
                            : { opacity: 0, scale: 0.86, y: 8 }
                      }
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.15 }}
                      onAnimationComplete={isBirthday ? () => onLayoutSettled?.() : undefined}
                      transition={{
                        duration: 0.38,
                        delay: prefersReducedMotion
                          ? 0
                          : cell.row * 0.032 + cell.col * 0.016,
                        ease: EASE_SMOOTH,
                      }}
                      whileHover={
                        prefersReducedMotion ? undefined : { scale: isBirthday ? 1.07 : 1.05, y: -2 }
                      }
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.94 }}
                      className={`relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-2xl font-sans transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] ${
                        isBirthday
                          ? "bg-gradient-to-br from-[#A12C50] via-[#8F2345] to-[#6E1832] text-[#FFFDF8] shadow-[0_14px_26px_-10px_rgba(143,35,69,0.58)]"
                          : isSelected
                            ? "bg-[#FDF0F3] text-[#8F2345]"
                            : "bg-[#FAF4EB]/65 text-[#4A382D] hover:bg-[#F5EAE1]"
                      }`}
                    >
                      {/* Pulsing soft glow halo on 19-Jan Date of Birth */}
                      {isBirthday && shouldAnimateLoop && (
                        <motion.span
                          aria-hidden="true"
                          animate={{ scale: [1, 1.18, 1], opacity: [0.5, 0, 0.5] }}
                          transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                          className="pointer-events-none absolute -inset-1 rounded-[18px] border-2 border-[#D87A93]"
                        />
                      )}

                      {/* Smooth shared selection outline when user browses non-DOB days */}
                      {isSelected && !isBirthday && (
                        <motion.span
                          layoutId="selectedDayRing"
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-[#C76D7E]"
                        />
                      )}

                      {/* Sparkle burst on click of Day 19 */}
                      {isBirthday && !prefersReducedMotion && gridBurstKey > 0 && (
                        <span aria-hidden="true" className="pointer-events-none absolute inset-0">
                          {BURST_PARTICLES.slice(0, 4).map((p) => (
                            <motion.span
                              key={`grid-${gridBurstKey}-${p.id}`}
                              initial={{ opacity: 0, x: 0, y: 0, scale: 0.3 }}
                              animate={{
                                opacity: [0, 1, 0],
                                x: p.dx * 0.65,
                                y: p.dy * 0.65,
                                scale: [0.4, 1, 0.6],
                              }}
                              transition={{ duration: 0.85, ease: EASE_SMOOTH }}
                              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                            >
                              <BurstParticleIcon kind={p.kind} color={p.color} />
                            </motion.span>
                          ))}
                        </span>
                      )}

                      <span
                        className={`relative z-10 text-sm sm:text-base ${
                          isBirthday ? "font-bold" : "font-semibold"
                        }`}
                      >
                        {cell.day}
                      </span>

                      {isBirthday ? (
                        <span className="relative z-10 mt-0.5 flex items-center gap-0.5 font-sans text-[8px] font-bold uppercase tracking-[0.12em] text-[#FADCE4] sm:text-[9px]">
                          <span>DOB</span>
                        </span>
                      ) : null}

                      {/* Arrival anchor perched cleanly on outer top-right corner of January 19 */}
                      {isBirthday && (
                        <div
                          ref={dobAnchorRef}
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-2.5 -top-4 z-20 h-[30px] w-[26px] sm:-right-3.5 sm:-top-5 sm:h-[40px] sm:w-[34px]"
                        >
                          {prefersReducedMotion && featuredYoungImage ? (
                            <div className="relative h-full w-full rounded-[48%_48%_50%_50%] border-2 border-[#FFFDF8] shadow-sm">
                              <HeroPortraitCutout
                                featuredYoungImage={featuredYoungImage}
                                isSundaeCloseup={isSundaeCloseup}
                                sizes="34px"
                                featheredEdge={false}
                              />
                            </div>
                          ) : !hasScrollPortrait ? (
                            <span className="absolute right-0.5 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#FCF0C9] text-[9px] shadow-xs sm:h-5 sm:w-5">
                              🎂
                            </span>
                          ) : null}
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
        </motion.div>

        {/* Minimal Text & Animated Icons Scroll Cue to Mixtape Section Below */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, delay: 0.18, ease: EASE_SMOOTH }}
          className="mt-10 flex justify-center"
        >
          <button
            type="button"
            onClick={handleScrollToMixtape}
            className="group inline-flex cursor-pointer items-center gap-2.5 bg-transparent px-2 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E594A] transition-colors duration-200 hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F2345]"
          >
            <motion.span
              aria-hidden="true"
              animate={
                shouldAnimateLoop
                  ? { y: [0, -2.5, 0], rotate: [-7, 7, -7] }
                  : { y: 0, rotate: 0 }
              }
              transition={
                shouldAnimateLoop
                  ? { duration: 2.4, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
              className="inline-flex text-[#8F2345]"
            >
              <Music2 className="h-3.5 w-3.5" />
            </motion.span>
            <span className="underline-offset-4 group-hover:underline">
              {calendarSection.nextSectionCta}
            </span>
            <motion.span
              aria-hidden="true"
              animate={
                shouldAnimateLoop
                  ? { y: [0, 4, 0] }
                  : { y: 0 }
              }
              transition={
                shouldAnimateLoop
                  ? { duration: 1.6, repeat: Infinity, ease: "easeInOut" }
                  : { duration: 0.2 }
              }
              className="inline-flex text-[#8F2345]"
            >
              <ArrowDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-y-0.5" />
            </motion.span>
          </button>
        </motion.div>
      </div>
    </section>
  );
}
