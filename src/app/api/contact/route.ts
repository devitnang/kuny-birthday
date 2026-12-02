import { NextResponse } from "next/server";
import { BIRTHDAY_CONFIG } from "@/config/birthday";

interface ContactRequestBody {
  name?: unknown;
  contact?: unknown;
  mood?: unknown;
  message?: unknown;
  website?: unknown;
}

const VALID_MOOD_MAP = new Map<string, string>(
  BIRTHDAY_CONFIG.contactSection.moods.map((m) => [m.id, `${m.emoji} ${m.label}`]),
);

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function normalizeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  let body: ContactRequestBody;
  try {
    body = (await request.json()) as ContactRequestBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  // Silently accept honeypot submissions without hitting Telegram
  const honeypot = normalizeString(body.website);
  if (honeypot.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const name = normalizeString(body.name);
  const contact = normalizeString(body.contact);
  const moodKey = normalizeString(body.mood);
  const message = normalizeString(body.message);

  if (name.length < 1 || name.length > 80) {
    return NextResponse.json(
      { ok: false, error: "Please enter your name (1 to 80 characters)." },
      { status: 400 },
    );
  }

  if (message.length < 2 || message.length > 1500) {
    return NextResponse.json(
      { ok: false, error: "Please write a message between 2 and 1500 characters." },
      { status: 400 },
    );
  }

  if (contact.length > 100) {
    return NextResponse.json(
      { ok: false, error: "Contact handle must be 100 characters or fewer." },
      { status: 400 },
    );
  }

  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Telegram bot is not configured yet. Please set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env.local.",
      },
      { status: 503 },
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
      const errJson = (await telegramResponse.json().catch(() => null)) as {
        description?: string;
      } | null;
      return NextResponse.json(
        {
          ok: false,
          error:
            errJson?.description ??
            "Telegram rejected the message. Check your bot token and chat ID.",
        },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "Could not reach Telegram right now. Please try again in a moment.",
      },
      { status: 502 },
    );
  }
}
