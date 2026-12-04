"use client";

import React, { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Camera, Images } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { GalleryImage } from "@/lib/gallery";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";
import type { DrumItem } from "@/components/ui/word-drum";
import { PhotoDetailsModal } from "@/components/PhotoDetailsModal";

interface NowGallerySectionProps {
  images: GalleryImage[];
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NowGallerySection({ images }: NowGallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [detailIndex, setDetailIndex] = useState<number | null>(null);

  const orderedImages = useMemo(() => {
    return images.length >= 5
      ? [images[4], images[0], images[3], images[2], images[1], ...images.slice(5)]
      : images;
  }, [images]);

  // Highlight up to 4 varied shots inside the frosted folder spread
  const featuredImages = useMemo(() => orderedImages.slice(0, 4), [orderedImages]);

  const folderSheets: FolderSheet[] = useMemo(
    () =>
      featuredImages.map((img, i) => ({
        image: img.src,
        alt: img.alt,
        code: `0${i + 1}`,
        title: img.title,
        detail: img.dateLabel,
      })),
    [featuredImages],
  );

  const drumItems: DrumItem[] = useMemo(
    () =>
      orderedImages.map((img) => ({
        src: img.src,
        alt: img.alt,
        title: img.title,
        caption: img.dateLabel ? `${img.dateLabel} — ${img.caption}` : img.caption,
      })),
    [orderedImages],
  );


  return (
    <section
      id="now-gallery"
      className="relative overflow-hidden bg-[#FAF4EB] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: EASE_SMOOTH }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8F2345]">
            <Camera className="h-3.5 w-3.5" />
            {BIRTHDAY_CONFIG.nowSection.chapter}
          </span>
          <h2 className="mt-3 font-serif text-4xl font-semibold tracking-tight text-[#3F3027] sm:text-5xl">
            {BIRTHDAY_CONFIG.nowSection.title}
          </h2>
        </motion.div>

        {/* Interactive Frosted Folder Lookbook synced to website palette */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE_SMOOTH }}
          className="mt-6"
        >
          <FrostedFolderLookbook
            title="File 02"
            subtitle="Kuny Right Now"
            line="Present Days · 2026"
            footer="Handle with love"
            wordmark="Kuny"
            sheets={folderSheets}
            onSheetClick={(_sheet, index) => setDetailIndex(index)}
            openLabel="Open lookbook"
            closeLabel="Close lookbook"
            tint="#D48495"
            paper="#FFFDF8"
            background="transparent"
            deep="#4A1525"
            accent="#8F2345"
            height="clamp(510px, 76svh, 710px)"
          />

          {drumItems.length > 0 && (
            <div className="mt-4 flex flex-col items-center gap-2 text-center">
              <p className="font-serif text-sm italic text-[#6E5849]">
                Open the folder and click any photo card for details
              </p>
              <button
                type="button"
                onClick={() => setDetailIndex(0)}
                className="inline-flex min-h-[44px] cursor-pointer touch-manipulation items-center gap-2 rounded-full border border-[#8F2345]/25 bg-[#FFFDF8]/95 px-5 py-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8F2345] shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8F2345]/45 hover:bg-[#8F2345] hover:text-[#FFFDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
              >
                <Images className="h-3.5 w-3.5" aria-hidden="true" />
                <span>View Photo Details</span>
              </button>
            </div>
          )}
        </motion.div>
      </div>

      <PhotoDetailsModal
        isOpen={detailIndex !== null}
        items={drumItems}
        initialIndex={detailIndex ?? 0}
        sectionTitle={BIRTHDAY_CONFIG.nowSection.title}
        onClose={() => setDetailIndex(null)}
      />
    </section>
  );
}
