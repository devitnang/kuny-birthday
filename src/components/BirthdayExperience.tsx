"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, useReducedMotion } from "framer-motion";
import type { GalleryImage } from "@/lib/gallery";
import type { MusicTrack } from "@/lib/music";
import { EnvelopeIntro } from "@/components/EnvelopeIntro";
import { HeroSection } from "@/components/HeroSection";
import { BirthdayCalendarSection } from "@/components/BirthdayCalendarSection";
import { ScrollingBirthdayPortrait } from "@/components/ScrollingBirthdayPortrait";
import { MusicMixtapeSection } from "@/components/MusicMixtapeSection";
import { NowGallerySection } from "@/components/NowGallerySection";
import { YoungGallerySection } from "@/components/YoungGallerySection";
import { ContactTelegramSection } from "@/components/ContactTelegramSection";
import {
  ScreenRecordWelcomeModal,
  useFirstVisitScreenRecordBanner,
} from "@/components/ScreenRecordWelcomeModal";

interface BirthdayExperienceProps {
  nowImages: GalleryImage[];
  youngImages: GalleryImage[];
  musicTracks: MusicTrack[];
}

export function BirthdayExperience({
  nowImages,
  youngImages,
  musicTracks,
}: BirthdayExperienceProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showEnvelope, setShowEnvelope] = useState(true);
  const [hasEnteredSite, setHasEnteredSite] = useState(false);
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const [layoutVersion, setLayoutVersion] = useState(0);

  const { isBannerOpen, dismissBanner } = useFirstVisitScreenRecordBanner(showEnvelope);

  const mainRef = useRef<HTMLElement | null>(null);
  const heroSlotRef = useRef<HTMLDivElement | null>(null);
  const dobAnchorRef = useRef<HTMLDivElement | null>(null);
  const calendarSectionRef = useRef<HTMLElement | null>(null);

  const handleLayoutSettled = useCallback(() => {
    setLayoutVersion((v) => v + 1);
  }, []);

  const showScrollPortrait = hasEnteredSite && !prefersReducedMotion;

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevHtmlOverscroll = html.style.overscrollBehavior;
    const prevBodyOverscroll = body.style.overscrollBehavior;

    if (showEnvelope || isBannerOpen) {
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      html.style.overscrollBehavior = "none";
      body.style.overscrollBehavior = "none";
    }

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      html.style.overscrollBehavior = prevHtmlOverscroll;
      body.style.overscrollBehavior = prevBodyOverscroll;
    };
  }, [showEnvelope, isBannerOpen]);

  const handleEnterSite = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    setHasEnteredSite(true);
    setShowEnvelope(false);
  }, []);

  const handleReplayEnvelope = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
    setEnvelopeKey((k) => k + 1);
    setShowEnvelope(true);
  }, []);

  return (
    <>
      <ScreenRecordWelcomeModal isOpen={isBannerOpen} onDismiss={dismissBanner} />

      <AnimatePresence>
        {showEnvelope && (
          <EnvelopeIntro
            key={envelopeKey}
            onEnterSite={handleEnterSite}
            disableEscapeShortcut={isBannerOpen}
          />
        )}
      </AnimatePresence>

      {/* No NavBar — Mail intro opens first, then Page 1 Home, Calendar, Music Mixtape, and photo/contact pages */}
      <main
        ref={mainRef}
        aria-hidden={showEnvelope || isBannerOpen}
        className="relative flex flex-col"
      >
        {/* Scroll-driven continuous birthday portrait traveling from Hero -> January 19 */}
        {showScrollPortrait && (
          <ScrollingBirthdayPortrait
            youngImages={youngImages}
            isVisible={!showEnvelope}
            prefersReducedMotion={prefersReducedMotion}
            mainRef={mainRef}
            heroSlotRef={heroSlotRef}
            dobAnchorRef={dobAnchorRef}
            calendarSectionRef={calendarSectionRef}
            layoutVersion={layoutVersion}
          />
        )}

        {/* Page 1: Minimalist Home ("HAPPY / BIRTHDAY / KUNY" + Party-Hat Photo) */}
        <HeroSection
          youngImages={youngImages}
          isVisible={!showEnvelope}
          heroSlotRef={heroSlotRef}
          hideNativePortrait={showScrollPortrait}
        />

        {hasEnteredSite && (
          <>
            {/* Cute Birthday Calendar directly under Hero (19-Jan Date of Birth) */}
            <BirthdayCalendarSection
              youngImages={youngImages}
              sectionRef={calendarSectionRef}
              dobAnchorRef={dobAnchorRef}
              hasScrollPortrait={showScrollPortrait}
              onLayoutSettled={handleLayoutSettled}
            />

            {/* Music Page ("For the soft days" pinned scroll-to-dock mixtape) */}
            <MusicMixtapeSection tracks={musicTracks} />

            {/* Page 2: Kuny Right Now (Frosted Folder Lookbook) */}
            <NowGallerySection images={nowImages} />

            {/* Page 3: When Kuny Was Young (Picnic Keepsake Tin) */}
            <YoungGallerySection images={youngImages} />

            {/* Page 4: Contact (Telegram Bot Feedback & Birthday Wishes) */}
            <ContactTelegramSection onReplayEnvelope={handleReplayEnvelope} />
          </>
        )}
      </main>
    </>
  );
}
