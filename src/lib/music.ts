import fs from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

export type SynthPreset = "warm-chords" | "birthday-box" | "soft-lofi";

export interface MusicTrack {
  id: string;
  code: string;
  title: string;
  artist: string;
  linerNote: string;
  preset: SynthPreset;
  audioUrl?: string;
}

const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a"]);

function formatTrackTitle(filename: string): string {
  const clean = filename.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim();
  return clean.replace(/(^|\s|\()[a-z]/g, (ch) => ch.toUpperCase());
}

export async function getMusicTracks(): Promise<MusicTrack[]> {
  "use cache";
  cacheLife("minutes");

  const musicDir = path.join(process.cwd(), "public", "assets", "music");
  const defaults = BIRTHDAY_CONFIG.musicSection.tracks;

  try {
    const entries = await fs.readdir(musicDir, { withFileTypes: true });
    const audioFiles = entries
      .filter((entry) => entry.isFile() && AUDIO_EXTENSIONS.has(path.extname(entry.name).toLowerCase()))
      .sort((a, b) => a.name.localeCompare(b.name));

    if (audioFiles.length > 0) {
      return audioFiles.slice(0, 5).map((file, idx) => {
        const fallback = defaults[idx % defaults.length];
        return {
          id: `custom-track-${idx + 1}`,
          code: String(idx + 1).padStart(2, "0"),
          title: formatTrackTitle(file.name),
          artist: fallback.artist,
          linerNote: fallback.linerNote,
          preset: fallback.preset,
          audioUrl: `/assets/music/${encodeURIComponent(file.name)}`,
        };
      });
    }
  } catch {
    // Directory missing or empty; fall back cleanly to built-in synth mixtape
  }

  return defaults.map((t) => ({ ...t }));
}
