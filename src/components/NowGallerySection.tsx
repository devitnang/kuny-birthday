"use client";

import React, { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Camera } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import type { GalleryImage } from "@/lib/gallery";
import {
  FrostedFolderLookbook,
  type FolderSheet,
} from "@/components/ui/frosted-folder-lookbook";

interface NowGallerySectionProps {
  images: GalleryImage[];
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function NowGallerySection({ images }: NowGallerySectionProps) {
  const prefersReducedMotion = useReducedMotion();

  // Highlight up to 4 varied shots inside the frosted folder spread
  const featuredImages = useMemo(() => {
    const ordered =
      images.length >= 5
        ? [images[4], images[0], images[3], images[2], images[1], ...images.slice(5)]
        : images;
    return ordered.slice(0, 4);
  }, [images]);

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
          <p className="mt-4 font-serif text-xl italic leading-relaxed text-[#7B6656]">
            {BIRTHDAY_CONFIG.nowSection.subtitle}
          </p>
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
            openLabel="Open lookbook"
            closeLabel="Close lookbook"
            tint="#D48495"
            paper="#FFFDF8"
            background="transparent"
            deep="#4A1525"
            accent="#8F2345"
            height="clamp(510px, 76svh, 710px)"
          />
        </motion.div>
      </div>
    </section>
  );
}
