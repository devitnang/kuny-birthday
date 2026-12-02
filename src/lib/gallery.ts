import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  title: string;
  caption: string;
  dateLabel: string;
}

export interface GalleryData {
  nowImages: GalleryImage[];
  youngImages: GalleryImage[];
}

const SUPPORTED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);

const FALLBACK_NOW_IMAGES: GalleryImage[] = [
  {
    id: "IMG_8295",
    src: "/assets/images/IMG_8295.jpg",
    alt: "Kuny wearing a pink floral crown outdoors",
    width: 3024,
    height: 4032,
    ...BIRTHDAY_CONFIG.nowSection.captions.IMG_8295,
  },
  {
    id: "IMG_8296",
    src: "/assets/images/IMG_8296.jpg",
    alt: "Kuny smiling sideways with a floral crown in her hair",
    width: 3024,
    height: 4032,
    ...BIRTHDAY_CONFIG.nowSection.captions.IMG_8296,
  },
  {
    id: "IMG_8341",
    src: "/assets/images/IMG_8341.jpg",
    alt: "Kuny walking across a sunlit green field",
    width: 3024,
    height: 4032,
    ...BIRTHDAY_CONFIG.nowSection.captions.IMG_8341,
  },
  {
    id: "IMG_8374",
    src: "/assets/images/IMG_8374.jpg",
    alt: "Kuny standing beneath a rustic wooden garden archway",
    width: 2118,
    height: 2824,
    ...BIRTHDAY_CONFIG.nowSection.captions.IMG_8374,
  },
];

/**
 * Lightweight zero-dependency reader for JPEG/PNG dimensions so newly dropped
 * photos keep exact aspect ratios in Next.js <Image>.
 */
function readImageDimensions(buffer: Buffer, ext: string): { width: number; height: number } {
  if (ext === ".png" && buffer.length >= 24 && buffer.toString("ascii", 1, 4) === "PNG") {
    return {
      width: buffer.readUInt32BE(16),
      height: buffer.readUInt32BE(20),
    };
  }

  if ((ext === ".jpg" || ext === ".jpeg") && buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
    let offset = 2;
    while (offset + 8 < buffer.length) {
      if (buffer[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = buffer[offset + 1];
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        const height = buffer.readUInt16BE(offset + 5);
        const width = buffer.readUInt16BE(offset + 7);
        if (width > 0 && height > 0) {
          return { width, height };
        }
      }
      if (marker === 0xd9 || marker === 0xda) break;
      const segmentLength = buffer.readUInt16BE(offset + 2);
      if (segmentLength < 2) break;
      offset += 2 + segmentLength;
    }
  }

  return { width: 1200, height: 1600 };
}

function formatReadableTitle(baseName: string): string {
  return baseName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

async function scanImageDirectory(
  dirPath: string,
  publicPrefix: string,
  kind: "now" | "young",
): Promise<GalleryImage[]> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    const imageFiles = entries
      .filter((entry) => {
        if (!entry.isFile()) return false;
        const ext = path.extname(entry.name).toLowerCase();
        return SUPPORTED_EXTENSIONS.has(ext);
      })
      .sort((a, b) => a.name.localeCompare(b.name));

    const results: GalleryImage[] = [];

    for (const file of imageFiles) {
      const rawExt = path.extname(file.name);
      const ext = rawExt.toLowerCase();
      const baseName = path.basename(file.name, rawExt);
      const fullPath = path.join(dirPath, file.name);
      let dims = { width: 1200, height: 1600 };

      try {
        const buf = await fs.readFile(fullPath);
        dims = readImageDimensions(buf, ext);
      } catch {
        // Fallback dimensions already set
      }

      const captionsMap = (
        kind === "now"
          ? BIRTHDAY_CONFIG.nowSection.captions
          : BIRTHDAY_CONFIG.youngSection.captions
      ) as Record<
        string,
        { title: string; caption: string; dateLabel: string } | undefined
      >;
      const knownMeta = captionsMap[baseName];

      results.push({
        id: `${kind}-${baseName}`,
        src: `${publicPrefix}/${encodeURIComponent(file.name)}`,
        alt: knownMeta
          ? `${BIRTHDAY_CONFIG.recipientName} — ${knownMeta.title}`
          : `${BIRTHDAY_CONFIG.recipientName} memory (${formatReadableTitle(baseName)})`,
        width: dims.width,
        height: dims.height,
        title: knownMeta?.title ?? formatReadableTitle(baseName),
        caption:
          knownMeta?.caption ??
          (kind === "young"
            ? "A treasured childhood moment kept close to the heart."
            : "A bright moment captured along the way."),
        dateLabel: knownMeta?.dateLabel ?? (kind === "young" ? "Earlier Years" : "Present Day"),
      });
    }

    return results;
  } catch {
    return [];
  }
}

export async function getGalleryData(): Promise<GalleryData> {
  "use cache";
  cacheLife("minutes");

  const imagesRoot = path.join(process.cwd(), "public", "assets", "images");
  const youngRoot = path.join(imagesRoot, "young");

  const [scannedNow, scannedYoung] = await Promise.all([
    scanImageDirectory(imagesRoot, "/assets/images", "now"),
    scanImageDirectory(youngRoot, "/assets/images/young", "young"),
  ]);

  return {
    nowImages: scannedNow.length > 0 ? scannedNow : FALLBACK_NOW_IMAGES,
    youngImages: scannedYoung,
  };
}
