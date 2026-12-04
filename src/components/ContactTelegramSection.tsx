"use client";

import React, { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import { BIRTHDAY_CONFIG } from "@/config/birthday";
import { BotanicalCluster, WaxSeal } from "@/components/BotanicalAccent";
import {
  sanitizeMultiline,
  sanitizeSingleLine,
  validateContactFields,
  type ContactFieldErrors,
} from "@/lib/contact-validation";

interface ContactTelegramSectionProps {
  onReplayEnvelope: () => void;
}

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function ContactTelegramSection({ onReplayEnvelope }: ContactTelegramSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [fieldErrors, setFieldErrors] = useState<ContactFieldErrors>({});
  const [hasSubmittedOnce, setHasSubmittedOnce] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const isSubmittingRef = useRef(false);
  const loadedAtRef = useRef<number | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const contactInputRef = useRef<HTMLInputElement | null>(null);
  const messageInputRef = useRef<HTMLTextAreaElement | null>(null);

  const ensureInteractionTimestamp = () => {
    if (loadedAtRef.current === null) {
      loadedAtRef.current = Date.now();
    }
  };

  const syncLiveValidation = (nextName: string, nextContact: string, nextMessage: string) => {
    if (!hasSubmittedOnce) return;
    setFieldErrors(validateContactFields(nextName, nextContact, nextMessage));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmittingRef.current || status === "submitting") return;

    setHasSubmittedOnce(true);
    setErrorMessage("");

    const errors = validateContactFields(name, contact, message);
    setFieldErrors(errors);

    if (errors.name || errors.contact || errors.message) {
      if (errors.name) {
        nameInputRef.current?.focus();
      } else if (errors.contact) {
        contactInputRef.current?.focus();
      } else {
        messageInputRef.current?.focus();
      }
      return;
    }

    isSubmittingRef.current = true;
    setStatus("submitting");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: sanitizeSingleLine(name),
          contact: sanitizeSingleLine(contact),
          message: sanitizeMultiline(message),
          website: honeypot,
          startedAt: loadedAtRef.current ?? Date.now() - 2000,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !payload?.ok) {
        setStatus("error");
        setErrorMessage(
          payload?.error ?? "Unable to send your message right now. Please try again.",
        );
        return;
      }

      setStatus("success");
      setName("");
      setContact("");
      setMessage("");
      setFieldErrors({});
      setHasSubmittedOnce(false);
      loadedAtRef.current = Date.now();
    } catch {
      setStatus("error");
      setErrorMessage("Network error while sending your note. Please check your connection and try again.");
    } finally {
      isSubmittingRef.current = false;
    }
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-dotted-cream pb-32 pt-20 sm:pb-32 sm:pt-32"
    >
      <div className="relative mx-auto max-w-3xl px-4 sm:px-8">
        {/* Soft ambient glows behind the form so the frosted glass blur shows depth */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 top-28 h-56 w-56 rounded-full bg-[#F2C9D2]/38 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 bottom-24 h-64 w-64 rounded-full bg-[#E6D4B8]/42 blur-2xl"
        />

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.75, ease: EASE_SMOOTH }}
          className="text-center"
        >
          <span className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8F2345]">
            <Send className="h-3.5 w-3.5" />
            {BIRTHDAY_CONFIG.contactSection.chapter}
          </span>
          <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#3F3027] sm:text-5xl">
            {BIRTHDAY_CONFIG.contactSection.title}
          </h2>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, delay: 0.1, ease: EASE_SMOOTH }}
          className="relative mt-10 overflow-hidden rounded-3xl border border-[#FFFDF9]/75 bg-[#FFFDF8]/50 p-5 shadow-[0_26px_64px_-22px_rgba(74,57,47,0.22)] ring-1 ring-[#DFC6AF]/55 backdrop-blur-xl backdrop-saturate-150 sm:mt-12 sm:p-10"
        >
          <BotanicalCluster className="pointer-events-none absolute -bottom-7 -right-7 h-36 w-40 opacity-35" />

          {status === "success" ? (
            <div
              role="status"
              aria-live="polite"
              className="relative z-10 flex flex-col items-center py-8 text-center"
            >
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#8EA187]/20 text-[#5B7253]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-5 font-serif text-3xl font-semibold text-[#3F3027]">
                Sent Straight to Telegram
              </h3>
              <p className="mt-2 max-w-md font-serif text-lg italic text-[#6E5A4C]">
                Thank you for sharing your birthday wish and feedback for{" "}
                {BIRTHDAY_CONFIG.recipientName}.
              </p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-7 min-h-[44px] cursor-pointer rounded-full border border-[#8F2345]/30 bg-[#FAF4EB] px-6 py-2.5 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-[#8F2345] transition hover:bg-[#8F2345] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345]"
              >
                Write Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="relative z-10 space-y-5 sm:space-y-6" noValidate>
              {/* Off-screen honeypot anti-spam field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="website-field">Website</label>
                <input
                  id="website-field"
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="sender-name"
                    className="block font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#6E594B]"
                  >
                    Your Name <span className="text-[#8F2345]">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id="sender-name"
                    name="name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    autoComplete="name"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? "sender-name-error" : undefined}
                    value={name}
                    onFocus={ensureInteractionTimestamp}
                    onChange={(e) => {
                      ensureInteractionTimestamp();
                      const next = e.target.value;
                      setName(next);
                      syncLiveValidation(next, contact, message);
                    }}
                    placeholder="e.g., Sokha, Bestie..."
                    className="mt-2 min-h-[44px] w-full scroll-mt-24 rounded-xl border border-[#DFCBB0]/85 bg-[#FFFDF9]/55 px-4 py-3 font-sans text-base text-[#3F3027] backdrop-blur-sm placeholder:text-[#7D6656] focus:border-[#8F2345] focus:bg-[#FFFDF9]/90 focus:outline-none focus:ring-2 focus:ring-[#8F2345]/20 aria-[invalid=true]:border-[#8F2345] sm:text-sm"
                  />
                  {fieldErrors.name && (
                    <p id="sender-name-error" role="alert" className="mt-1.5 font-sans text-xs text-[#8F2345]">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="sender-contact"
                    className="block font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#6E594B]"
                  >
                    Instagram / Contact (Optional)
                  </label>
                  <input
                    ref={contactInputRef}
                    id="sender-contact"
                    name="contact"
                    type="text"
                    maxLength={100}
                    autoCapitalize="none"
                    autoCorrect="off"
                    aria-invalid={Boolean(fieldErrors.contact)}
                    aria-describedby={fieldErrors.contact ? "sender-contact-error" : undefined}
                    value={contact}
                    onFocus={ensureInteractionTimestamp}
                    onChange={(e) => {
                      ensureInteractionTimestamp();
                      const next = e.target.value;
                      setContact(next);
                      syncLiveValidation(name, next, message);
                    }}
                    placeholder="@username or email"
                    className="mt-2 min-h-[44px] w-full scroll-mt-24 rounded-xl border border-[#DFCBB0]/85 bg-[#FFFDF9]/55 px-4 py-3 font-sans text-base text-[#3F3027] backdrop-blur-sm placeholder:text-[#7D6656] focus:border-[#8F2345] focus:bg-[#FFFDF9]/90 focus:outline-none focus:ring-2 focus:ring-[#8F2345]/20 aria-[invalid=true]:border-[#8F2345] sm:text-sm"
                  />
                  {fieldErrors.contact && (
                    <p id="sender-contact-error" role="alert" className="mt-1.5 font-sans text-xs text-[#8F2345]">
                      {fieldErrors.contact}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="sender-message"
                  className="block font-sans text-xs font-semibold uppercase tracking-[0.18em] text-[#6E594B]"
                >
                  Birthday Wish or Feedback <span className="text-[#8F2345]">*</span>
                </label>
                <textarea
                  ref={messageInputRef}
                  id="sender-message"
                  name="message"
                  required
                  rows={4}
                  minLength={2}
                  maxLength={1500}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={fieldErrors.message ? "sender-message-error" : undefined}
                  value={message}
                  onFocus={ensureInteractionTimestamp}
                  onChange={(e) => {
                    ensureInteractionTimestamp();
                    const next = e.target.value;
                    setMessage(next);
                    syncLiveValidation(name, contact, next);
                  }}
                  placeholder="Write something sweet for Kuny's birthday or share your feedback..."
                  className="mt-2 w-full scroll-mt-24 resize-y rounded-xl border border-[#DFCBB0]/85 bg-[#FFFDF9]/55 px-4 py-3 font-sans text-base leading-relaxed text-[#3F3027] backdrop-blur-sm placeholder:text-[#7D6656] focus:border-[#8F2345] focus:bg-[#FFFDF9]/90 focus:outline-none focus:ring-2 focus:ring-[#8F2345]/20 aria-[invalid=true]:border-[#8F2345] sm:text-sm"
                />
                {fieldErrors.message && (
                  <p id="sender-message-error" role="alert" className="mt-1.5 font-sans text-xs text-[#8F2345]">
                    {fieldErrors.message}
                  </p>
                )}
              </div>

              {status === "error" && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#8F2345]/30 bg-[#8F2345]/10 px-4 py-3 font-sans text-sm text-[#751A37]"
                >
                  {errorMessage}
                </p>
              )}

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#8F2345] px-9 py-3 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-[0_14px_30px_-10px_rgba(143,35,69,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#751A37] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8F2345] disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>{status === "submitting" ? "Sending..." : "SEND"}</span>
                </button>
              </div>
            </form>
          )}
        </motion.div>

        {/* Minimal warm footer — no navbar */}
        <footer className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#E4D2B9] pt-8 text-center sm:mt-16 sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="h-7 w-7">
              <WaxSeal className="h-full w-full" />
            </span>
            <a
              href="https://github.com/devitnang"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Made by devitnang on GitHub"
              className="group inline-flex min-h-[44px] items-center gap-2 font-serif text-lg italic text-[#6E594B] transition-colors hover:text-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F2345]"
            >
              <span>Made by devitnang</span>
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110"
              >
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
            </a>
          </div>

          <button
            type="button"
            onClick={onReplayEnvelope}
            className="inline-flex min-h-[44px] cursor-pointer items-center bg-transparent px-1 font-serif text-lg italic text-[#6E594B] underline decoration-[#8B7563]/45 underline-offset-4 transition-colors hover:text-[#8F2345] hover:decoration-[#8F2345] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8F2345]"
          >
            Reopen
          </button>
        </footer>
      </div>
    </section>
  );
}
