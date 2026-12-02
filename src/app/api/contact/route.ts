import { NextResponse } from "next/server";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import {
  sanitizeMultiline,
  sanitizeSingleLine,
  validateOptionalContact,
} from "@/lib/contact-validation";

interface ContactRequestBody {
  name?: unknown;
  contact?: unknown;
  mood?: unknown;
  message?: unknown;
  website?: unknown;
  startedAt?: unknown;
}

const VALID_MOOD_MAP = new Map<string, string>(
  BIRTHDAY_CONFIG.contactSection.moods.map((m) => [m.id, `${m.emoji} ${m.label}`]),
);

const MAX_BODY_BYTES = 8192;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const MAX_TRACKED_IPS = 2000;
const MIN_HUMAN_INTERACTION_MS = 800;

const ipRequests = new Map<string, number[]>();

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

function jsonError(error: string, status: number, extraHeaders?: Record<string, string>) {
  return NextResponse.json(
    { ok: false, error },
    { status, headers: { ...NO_STORE_HEADERS, ...extraHeaders } },
  );
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const first = forwardedFor.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "local";
}

function checkRateLimit(clientIp: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowStart = now - RATE_LIMIT_WINDOW_MS;

  if (ipRequests.size >= MAX_TRACKED_IPS) {
    for (const [key, timestamps] of ipRequests.entries()) {
      const fresh = timestamps.filter((ts) => ts > windowStart);
      if (fresh.length === 0) {
        ipRequests.delete(key);
      } else {
        ipRequests.set(key, fresh);
      }
      if (ipRequests.size < MAX_TRACKED_IPS) break;
    }
    if (ipRequests.size >= MAX_TRACKED_IPS) {
      const oldestKey = ipRequests.keys().next().value;
      if (oldestKey) ipRequests.delete(oldestKey);
    }
  }

  const recent = (ipRequests.get(clientIp) ?? []).filter((ts) => ts > windowStart);
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSec = Math.max(1, Math.ceil((oldestInWindow + RATE_LIMIT_WINDOW_MS - now) / 1000));
    ipRequests.set(clientIp, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipRequests.set(clientIp, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function isSameOriginRequest(request: Request): boolean {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite.toLowerCase() === "cross-site") {
    return false;
  }

  const origin = request.headers.get("origin");
  if (!origin) return true;

  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;

  try {
    const originUrl = new URL(origin);
    return originUrl.host.toLowerCase() === host.split(",")[0]?.trim().toLowerCase();
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return jsonError("Cross-origin requests are not allowed.", 403);
  }

  const contentType = request.headers.get("content-type")?.toLowerCase() ?? "";
  if (!contentType.includes("application/json")) {
    return jsonError("Content-Type must be application/json.", 415);
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonError("Invalid request payload.", 400);
  }

  if (Buffer.byteLength(rawBody, "utf8") > MAX_BODY_BYTES) {
    return jsonError("Message payload is too large.", 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonError("Invalid JSON request payload.", 400);
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return jsonError("Invalid request payload structure.", 400);
  }

  const body = parsed as ContactRequestBody;

  // Silently accept honeypot or instant-submit bot payloads without calling Telegram
  const honeypot = sanitizeSingleLine(body.website);
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  }

  if (typeof body.startedAt === "number" && Number.isFinite(body.startedAt)) {
    const elapsed = Date.now() - body.startedAt;
    if (elapsed >= 0 && elapsed < MIN_HUMAN_INTERACTION_MS) {
      return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
    }
  }

  const clientIp = getClientIp(request);
  const { allowed, retryAfterSec } = checkRateLimit(clientIp);
  if (!allowed) {
    return jsonError(
      "Too many messages sent. Please wait a few minutes before sending another wish.",
      429,
      { "Retry-After": String(retryAfterSec) },
    );
  }

  const name = sanitizeSingleLine(body.name);
  const contact = sanitizeSingleLine(body.contact);
  const moodKey = sanitizeSingleLine(body.mood);
  const message = sanitizeMultiline(body.message);

  if (name.length < 2 || name.length > 80) {
    return jsonError("Please enter your name (2 to 80 characters).", 400);
  }

  const contactError = validateOptionalContact(contact);
  if (contactError) {
    return jsonError(contactError, 400);
  }

  if (message.length < 2 || message.length > 1500) {
    return jsonError("Please write a message between 2 and 1500 characters.", 400);
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    console.error("[contact-api] Guestbook Telegram credentials are not configured.");
    return jsonError(
      "The birthday guestbook is temporarily unavailable. Please try again later.",
      503,
    );
  }

  const moodLabel = moodKey ? VALID_MOOD_MAP.get(moodKey) : undefined;
  const timestamp = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Phnom_Penh",
  });

  const lines = [
    `<b>💌 New Birthday Message for ${escapeHtml(BIRTHDAY_CONFIG.recipientName)}</b>`,
    "",
    `<b>From:</b> ${escapeHtml(name)}`,
    ...(moodLabel ? [`<b>Mood:</b> ${escapeHtml(moodLabel)}`] : []),
    ...(contact ? [`<b>Contact:</b> ${escapeHtml(contact)}`] : []),
    "",
    `<b>Message:</b>`,
    escapeHtml(message),
    "",
    `<i>Sent at ${escapeHtml(timestamp)}</i>`,
  ];

  try {
    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
          parse_mode: "HTML",
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!telegramResponse.ok) {
      console.error("[contact-api] Telegram delivery failed with status:", telegramResponse.status);
      return jsonError(
        "Unable to send your message right now. Please try again in a moment.",
        502,
      );
    }

    return NextResponse.json({ ok: true }, { headers: NO_STORE_HEADERS });
  } catch (err) {
    console.error("[contact-api] Network error reaching Telegram:", err instanceof Error ? err.name : "unknown");
    return jsonError("Could not reach the guestbook service right now. Please try again shortly.", 502);
  }
}
