"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { Pause, Play } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { MusicTrack } from "@/lib/music";
import { GentleMixtapeSynth } from "@/lib/audio-synth";
import { RetroCassette, type CassetteReelMode } from "@/components/RetroCassette";

interface MusicMixtapeSectionProps {
  tracks: MusicTrack[];
}

const SYNTH_LOOP_SECONDS = 36;
const MIXTAPE_PIN_TRIGGER_ID = "music-mixtape-pin";

/**
 * Persistent bottom-right mini cassette player badge that receives the
 * scaled-down pink cassette and stays fixed across all pages below.
 */
function MiniCornerCassetteDock({
  tapeLabel,
  trackTitle,
  isPlaying,
  reelMode,
  progress,
  onTogglePlay,
  dockRef,
  cassetteSlotRef,
}: {
  tapeLabel: string;
  trackTitle: string;
  isPlaying: boolean;
  reelMode: CassetteReelMode;
  progress: number;
  onTogglePlay: () => void;
  dockRef: React.RefObject<HTMLDivElement | null>;
  cassetteSlotRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={dockRef}
      style={{ opacity: 0, visibility: "hidden" }}
      className="pointer-events-auto fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-40 max-w-[calc(100vw-1.5rem)] sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))] sm:right-[max(1.5rem,env(safe-area-inset-right))]"
    >
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#FFFDF9]/75 bg-[#FFFDF8]/50 p-2 pr-3 shadow-[0_16px_36px_-12px_rgba(74,44,48,0.24)] ring-1 ring-[#DFC6AF]/55 backdrop-blur-xl backdrop-saturate-150 sm:gap-3 sm:p-2.5 sm:pr-3.5">
        {/* Exact scaled-down "For the soft days" RetroCassette miniature (destination target for MotionPath) */}
        <div
          ref={cassetteSlotRef}
          aria-hidden="true"
          className="pointer-events-none relative h-[36px] w-16 shrink-0 select-none sm:h-[45px]"
        >
          <div className="absolute left-0 top-0 w-[330px] origin-top-left [transform:scale(0.193939)] sm:w-[450px] sm:[transform:scale(0.142222)]">
            <RetroCassette
              labelTitle={tapeLabel}
              isPlaying={isPlaying}
              reelMode={reelMode}
              progress={progress}
              hideShadow
            />
          </div>
        </div>

        <div className="min-w-0 max-w-[130px] sm:max-w-[165px]">
          <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.2em] text-[#8F2345]">
            {isPlaying ? "Now Playing" : "Mixtape Paused"}
          </p>
          <p className="truncate font-serif text-sm font-semibold text-[#3F3027]">
            {trackTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? `Pause ${trackTitle}` : `Play ${trackTitle}`}
          className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#6C2C2E] text-[#FFFDF8] shadow-xs transition-transform hover:scale-105 hover:bg-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
        >
          {isPlaying ? (
            <Pause className="h-3.5 w-3.5 fill-current" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          )}
        </button>
      </div>
    </div>
  );
}

export function MusicMixtapeSection({ tracks }: MusicMixtapeSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTrackIndex, setActiveTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPausedOnce, setHasPausedOnce] = useState(false);
  const [progress, setProgress] = useState(0.18);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const synthRef = useRef<GentleMixtapeSynth | null>(null);
  const progressTimerRef = useRef<number | null>(null);

  // GSAP Pin + MotionPath Refs
  const expectingAudioPauseRef = useRef(false);
  const isPlayingRef = useRef(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const cassetteSlotRef = useRef<HTMLDivElement | null>(null);
  const cassetteMoveRef = useRef<HTMLDivElement | null>(null);
  const miniDockRef = useRef<HTMLDivElement | null>(null);
  const miniCassetteSlotRef = useRef<HTMLDivElement | null>(null);

  const currentTrack = tracks[activeTrackIndex] ?? tracks[0];

  const stopAllPlayback = useCallback(() => {
    isPlayingRef.current = false;
    if (audioRef.current) {
      if (!audioRef.current.paused) {
        expectingAudioPauseRef.current = true;
      }
      audioRef.current.pause();
    }
    if (synthRef.current) {
      synthRef.current.stop();
    }
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopAllPlayback();
    };
  }, [stopAllPlayback]);

  const startPlayback = useCallback(
    (track: MusicTrack) => {
      stopAllPlayback();

      if (track.audioUrl && audioRef.current) {
        const el = audioRef.current;
        const targetHref = new URL(track.audioUrl, window.location.origin).href;
        if (el.getAttribute("src") !== track.audioUrl && el.src !== targetHref) {
          el.setAttribute("src", track.audioUrl);
        }
        expectingAudioPauseRef.current = false;
        void el.play().catch(() => {
          if (!synthRef.current) synthRef.current = new GentleMixtapeSynth();
          synthRef.current.start(track.preset);
        });
      } else {
        if (!synthRef.current) {
          synthRef.current = new GentleMixtapeSynth();
        }
        synthRef.current.start(track.preset);
        progressTimerRef.current = window.setInterval(() => {
          setProgress((prev) => {
            const next = prev + 0.25 / SYNTH_LOOP_SECONDS;
            return next >= 1 ? 0 : next;
          });
        }, 250);
      }

      isPlayingRef.current = true;
      setIsPlaying(true);
    },
    [stopAllPlayback],
  );

  const handleTogglePlay = () => {
    if (!currentTrack) return;
    if (isPlaying) {
      stopAllPlayback();
      setIsPlaying(false);
      setHasPausedOnce(true);
    } else {
      setHasPausedOnce(false);
      startPlayback(currentTrack);
    }
  };

  const reelMode: CassetteReelMode = isPlaying
    ? "playing"
    : hasPausedOnce
      ? "paused"
      : "ambient";

  const handleSelectTrack = (index: number) => {
    const nextTrack = tracks[index];
    if (!nextTrack) return;
    if (index === activeTrackIndex) {
      handleTogglePlay();
      return;
    }
    setHasPausedOnce(false);
    setActiveTrackIndex(index);
    setProgress(0.08);
    startPlayback(nextTrack);
  };

  const handleFinishMixtape = () => {
    const nextSection = document.getElementById("now-gallery");
    nextSection?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  // GSAP ScrollTrigger: pin on top, curve & scale cassette down into bottom-right dock,
  // then unpin cleanly while the dock stays fixed across all pages below.
  useEffect(() => {
    if (prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);
    ScrollTrigger.config({ ignoreMobileResize: true });

    let disposed = false;
    let ctx: gsap.Context | null = null;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let lastSig = "";

    const measureFlightVectors = () => {
      const pinEl = sectionRef.current;
      const slotEl = cassetteSlotRef.current;
      const dockCassetteEl = miniCassetteSlotRef.current;
      if (!pinEl || !slotEl || !dockCassetteEl) return null;

      const pinRect = pinEl.getBoundingClientRect();
      const slotRect = slotEl.getBoundingClientRect();
      const targetRect = dockCassetteEl.getBoundingClientRect();

      const startX = slotRect.left - pinRect.left + slotRect.width / 2;
      const startY = slotRect.top - pinRect.top + slotRect.height / 2;
      const endX = targetRect.left + targetRect.width / 2;
      const endY = targetRect.top + targetRect.height / 2;
      const dx = endX - startX;
      const dy = endY - startY;
      const targetScale = Math.max(
        0.12,
        Math.min(0.28, targetRect.width / Math.max(1, slotRect.width)),
      );

      return {
        dx,
        dy,
        targetScale,
        signature: `${Math.round(dx)}:${Math.round(dy)}:${targetScale.toFixed(3)}`,
      };
    };

    const buildAnimation = () => {
      if (disposed) return;

      // Always clear any orphaned trigger on #music-mixtape (e.g. Strict Mode / HMR) before recreating
      ScrollTrigger.getById(MIXTAPE_PIN_TRIGGER_ID)?.kill(true);
      ctx?.revert();
      ctx = null;

      ctx = gsap.context(() => {
        const pinEl = sectionRef.current;
        const slotEl = cassetteSlotRef.current;
        const cassetteEl = cassetteMoveRef.current;
        const dockEl = miniDockRef.current;
        const dockCassetteEl = miniCassetteSlotRef.current;
        if (!pinEl || !slotEl || !cassetteEl || !dockEl || !dockCassetteEl) return;

        let dockShown = false;

        const showDock = (instant = false) => {
          if (dockShown && !instant) return;
          dockShown = true;
          if (instant) {
            gsap.set(dockEl, { autoAlpha: 1, overwrite: true });
            return;
          }
          gsap.to(dockEl, {
            autoAlpha: 1,
            duration: 0.18,
            ease: "power2.out",
            overwrite: true,
          });
        };

        const hideDock = (instant = false) => {
          if (!dockShown && !instant) return;
          dockShown = false;
          if (instant) {
            gsap.set(dockEl, { autoAlpha: 0, overwrite: true });
            return;
          }
          gsap.to(dockEl, {
            autoAlpha: 0,
            duration: 0.16,
            ease: "power2.in",
            overwrite: true,
          });
        };

        // Ensure dock & cassette rest at natural unpinned geometry before measuring vectors
        gsap.set(dockEl, { autoAlpha: 0, clearProps: "scale,x,y" });
        gsap.set(cassetteEl, { clearProps: "transform,opacity,pointerEvents" });

        const vectors = measureFlightVectors();
        if (!vectors) return;
        lastSig = vectors.signature;
        const { dx, dy, targetScale } = vectors;

        // Sweep right into the gutter first, then curve downward toward the bottom-right corner dock
        const p1x = dx >= 40 ? Math.round(dx * 0.78) : Math.round(Math.min(96, dx + 84));
        const p2x = dx >= 40 ? Math.round(dx) : Math.round(dx + 28);
        const flightPoints = [
          { x: p1x, y: Math.round(dy * 0.04) },
          { x: p2x, y: Math.round(dy * 0.44) },
          { x: dx, y: dy },
        ];

        const getPinDuration = () => Math.max(460, Math.round(window.innerHeight * 0.9));

        const syncDockToProgress = (progress: number) => {
          cassetteEl.style.pointerEvents = progress > 0.04 ? "none" : "auto";
          if (progress >= 0.85) {
            showDock(true);
          } else {
            hideDock(true);
          }
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            id: MIXTAPE_PIN_TRIGGER_ID,
            trigger: pinEl,
            pin: true,
            pinSpacing: true,
            scrub: 0.55,
            start: "top top",
            end: () => `+=${getPinDuration()}`,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              cassetteEl.style.pointerEvents = self.progress > 0.04 ? "none" : "auto";
              if (self.progress >= 0.85) {
                showDock();
              } else {
                hideDock();
              }
            },
            onRefresh: (self) => {
              syncDockToProgress(self.progress);
            },
            onLeave: () => showDock(),
            onLeaveBack: () => hideDock(),
          },
        });

        // Phase 1 (0 -> 0.85): Curved flight along right edge; scale shrinks early so lower controls stay clear
        tl.to(
          cassetteEl,
          {
            motionPath: {
              path: flightPoints,
              curviness: 1.25,
              autoRotate: false,
            },
            duration: 0.85,
            ease: "power1.inOut",
          },
          0,
        )
          .to(cassetteEl, { scale: targetScale, duration: 0.72, ease: "power2.out" }, 0)
          .to(cassetteEl, { rotate: 6, duration: 0.36, ease: "sine.inOut" }, 0)
          .to(cassetteEl, { rotate: 0, duration: 0.44, ease: "sine.out" }, 0.36)
          // Phase 2 (0.88 -> 1.0): Seamless fade-out once mini dock has faded cleanly in beneath it
          .to(cassetteEl, { opacity: 0, duration: 0.12, ease: "power1.in" }, 0.88);

        syncDockToProgress(tl.scrollTrigger?.progress ?? 0);
      }, sectionRef);
    };

    buildAnimation();

    let rafId = 0;
    const scheduleRefresh = () => {
      if (disposed) return;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        if (disposed) return;
        ScrollTrigger.refresh();
      });
    };

    const scheduleRebuildIfVectorsChanged = () => {
      if (disposed) return;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        if (disposed) return;
        const vectors = measureFlightVectors();
        if (vectors && vectors.signature !== lastSig) {
          buildAnimation();
        } else {
          ScrollTrigger.refresh();
        }
      });
    };

    const handleViewportChange = () => {
      if (disposed) return;
      const nextW = window.innerWidth;
      const nextH = window.innerHeight;
      if (nextW === lastW) {
        // Ignore iOS Safari / mobile browser address-bar expand/collapse deltas
        // while scrolling so #music-mixtape stays smoothly pinned without jumping.
        if (Math.abs(nextH - lastH) < 160) {
          return;
        }
        lastH = nextH;
        window.cancelAnimationFrame(rafId);
        rafId = window.requestAnimationFrame(() => {
          if (!disposed) buildAnimation();
        });
        return;
      }
      lastW = nextW;
      lastH = nextH;
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(() => {
        if (!disposed) buildAnimation();
      });
    };

    // Watch upper sections so lazy images or layout changes above #music-mixtape never leave stale ScrollTrigger offsets
    const heroEl = document.getElementById("hero");
    const calendarEl = document.getElementById("birthday-calendar");
    let lastHeroH = heroEl?.offsetHeight ?? 0;
    let lastCalendarH = calendarEl?.offsetHeight ?? 0;

    const layoutObserver = new ResizeObserver(() => {
      if (disposed) return;
      const nextHeroH = heroEl?.offsetHeight ?? 0;
      const nextCalH = calendarEl?.offsetHeight ?? 0;
      if (nextHeroH !== lastHeroH || nextCalH !== lastCalendarH) {
        lastHeroH = nextHeroH;
        lastCalendarH = nextCalH;
        scheduleRefresh();
      }
    });

    if (heroEl) layoutObserver.observe(heroEl);
    if (calendarEl) layoutObserver.observe(calendarEl);

    window.addEventListener("resize", handleViewportChange, { passive: true });
    window.addEventListener("load", scheduleRebuildIfVectorsChanged);
    const settleTimer = window.setTimeout(scheduleRebuildIfVectorsChanged, 320);
    void document.fonts?.ready?.then(() => {
      if (!disposed) scheduleRebuildIfVectorsChanged();
    });

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(settleTimer);
      layoutObserver.disconnect();
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("load", scheduleRebuildIfVectorsChanged);
      ScrollTrigger.getById(MIXTAPE_PIN_TRIGGER_ID)?.kill(true);
      ctx?.revert();
    };
  }, [prefersReducedMotion]);

  return (
    <>
      <section
        ref={sectionRef}
        id="music-mixtape"
        aria-label="Birthday mixtape cassette player"
        className="paper-grain relative w-full overflow-x-clip border-y border-[#E9DAC5]/70 bg-[#FAF4EB]"
      >
        <div className="flex min-h-[100svh] w-full items-center">
          <audio
            ref={audioRef}
            loop
            preload="metadata"
            onPlay={() => {
              expectingAudioPauseRef.current = false;
              isPlayingRef.current = true;
              setIsPlaying(true);
              setHasPausedOnce(false);
            }}
            onPause={() => {
              if (expectingAudioPauseRef.current) {
                expectingAudioPauseRef.current = false;
                return;
              }
              isPlayingRef.current = false;
              setIsPlaying(false);
              setHasPausedOnce(true);
            }}
            onEnded={() => {
              isPlayingRef.current = false;
              setIsPlaying(false);
              setHasPausedOnce(true);
            }}
            onError={() => {
              if (!isPlayingRef.current || !currentTrack || synthRef.current) return;
              synthRef.current = new GentleMixtapeSynth();
              synthRef.current.start(currentTrack.preset);
            }}
            onTimeUpdate={(e) => {
              const el = e.currentTarget;
              if (el.duration && Number.isFinite(el.duration)) {
                setProgress(el.currentTime / el.duration);
              }
            }}
            className="hidden"
          />

          <div className="mx-auto w-full max-w-3xl px-4 py-2.5 min-[375px]:px-5 min-[375px]:py-3 sm:px-8 sm:py-6 lg:py-8 [@media(max-height:700px)]:py-2">
          {/* Top Editorial Heading */}
          <div className="text-left">
            <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em] text-[#6E594B] sm:text-[11px]">
              {BIRTHDAY_CONFIG.musicSection.eyebrow}
            </p>
            <h2 className="mt-0.5 font-serif text-2xl font-semibold tracking-tight text-[#3F3027] min-[375px]:text-[26px] sm:mt-1 sm:text-5xl [@media(max-height:700px)]:text-[22px]">
              {BIRTHDAY_CONFIG.musicSection.title}
            </h2>
          </div>

          {/* Static Layout Slot Holding the Traveling Pink Retro Cassette */}
          <div
            ref={cassetteSlotRef}
            className="relative z-20 mx-auto mt-2 w-full max-w-[300px] min-[375px]:max-w-[328px] sm:mt-5 sm:max-w-[390px] lg:mt-6 lg:max-w-[450px] [@media(max-height:820px)]:sm:max-w-[340px] [@media(max-height:700px)]:mt-1.5 [@media(max-height:700px)]:max-w-[292px]"
          >
            <div ref={cassetteMoveRef} className="origin-center will-change-transform">
              <RetroCassette
                labelTitle={BIRTHDAY_CONFIG.musicSection.tapeLabel}
                isPlaying={isPlaying}
                reelMode={reelMode}
                progress={progress}
                onTogglePlay={handleTogglePlay}
              />
            </div>
          </div>

          {/* Bottom 2-Column Split: Tracklist (Left) & Taped Liner Note + Finish Mixtape (Right) */}
          <div className="mt-2 grid grid-cols-1 items-start gap-2.5 min-[375px]:mt-2.5 min-[375px]:gap-2.5 sm:mt-6 sm:grid-cols-12 sm:gap-7 lg:mt-8 [@media(max-height:700px)]:mt-1.5 [@media(max-height:700px)]:gap-2">
            <div className="sm:col-span-6">
              <div className="divide-y divide-[#DFCBB0] border-y border-[#DFCBB0]">
                {tracks.map((track, idx) => {
                  const isSelected = idx === activeTrackIndex;
                  const trackIsPlaying = isSelected && isPlaying;

                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between gap-3 py-1.5 transition-colors sm:py-2.5 ${
                        isSelected ? "bg-[#F4E9D8]/45 -mx-2 rounded-lg px-2" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSelectTrack(idx)}
                        className="flex min-h-[38px] min-w-0 flex-1 cursor-pointer items-baseline gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                      >
                        <span className="shrink-0 font-serif text-base italic text-[#6E594B]">
                          {track.code}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-sans text-sm font-semibold text-[#3F3027]">
                            {track.title}
                          </span>
                          <span className="block truncate font-sans text-xs text-[#6E594B]">
                            {track.artist}
                          </span>
                        </span>
                      </button>

                      {isSelected && (
                        <button
                          type="button"
                          onClick={handleTogglePlay}
                          aria-label={trackIsPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                          className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#6C2C2E] text-[#FFFDF8] shadow-sm transition-transform duration-200 hover:scale-105 hover:bg-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
                        >
                          {trackIsPlaying ? (
                            <Pause className="h-4 w-4 fill-current" />
                          ) : (
                            <Play className="ml-0.5 h-4 w-4 fill-current" />
                          )}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {currentTrack && (
                <div className="mt-1.5 sm:mt-3">
                  <p className="truncate font-sans text-xs text-[#6E594B]">
                    {isPlaying ? (
                      <>
                        <span className="font-medium text-[#8F2345]">Playing:</span>{" "}
                        {currentTrack.title}
                      </>
                    ) : (
                      <span>Click ▶ to listen to {currentTrack.title}</span>
                    )}
                  </p>
                  <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-[#E6D6C1] sm:mt-1.5">
                    <div
                      className="h-full rounded-full bg-[#8F2345] transition-all duration-300"
                      style={{ width: `${Math.round(progress * 100)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="mt-1.5 flex flex-col items-start sm:col-span-6 sm:mt-0">
              <div className="relative w-full rounded-sm border border-[#EADBB2] bg-[#FCF0C9] p-2.5 shadow-[0_12px_26px_-14px_rgba(92,70,46,0.28)] min-[375px]:p-3 sm:p-5">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 border border-[#E7DEC8]/70 bg-[#FAF5EA]/75 shadow-xs backdrop-blur-[1px]"
                />
                <p className="font-sans text-[9px] font-semibold uppercase tracking-[0.26em] text-[#6E594B]">
                  {BIRTHDAY_CONFIG.musicSection.linerNoteLabel}
                </p>
                <p className="mt-0.5 font-serif text-[15px] italic leading-snug text-[#4E3B31] min-[375px]:text-base sm:mt-1.5 sm:text-[21px]">
                  {currentTrack?.linerNote ??
                    "A small soundtrack for the days that feel like home."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleFinishMixtape}
                className="mt-2.5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#6C2C2E] px-6 py-2 font-sans text-[10px] font-semibold uppercase tracking-[0.22em] text-[#FFFDF8] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] sm:mt-4 sm:py-2.5"
              >
                {BIRTHDAY_CONFIG.musicSection.finishLabel}
              </button>
            </div>
          </div>
        </div>
        </div>
      </section>

      {/* Fixed Bottom-Right Mini Cassette Dock: persists from cassette dock-down across all lower pages */}
      {!prefersReducedMotion && currentTrack && (
        <MiniCornerCassetteDock
          dockRef={miniDockRef}
          cassetteSlotRef={miniCassetteSlotRef}
          tapeLabel={BIRTHDAY_CONFIG.musicSection.tapeLabel}
          trackTitle={currentTrack.title}
          isPlaying={isPlaying}
          reelMode={reelMode}
          progress={progress}
          onTogglePlay={handleTogglePlay}
        />
      )}
    </>
  );
}
