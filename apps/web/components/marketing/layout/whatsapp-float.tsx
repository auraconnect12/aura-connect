"use client";

import type { SiteSettingsPayload } from "@workspace/db";

export function WhatsAppFloat({
  whatsapp,
}: {
  whatsapp?: SiteSettingsPayload["whatsapp"];
}) {
  if (!whatsapp?.enabled || !whatsapp.phoneNumber?.trim()) {
    return null;
  }

  const digits = whatsapp.phoneNumber.replace(/[^\d]/g, "");
  if (!digits) return null;

  const text = whatsapp.prefillMessage?.trim()
    ? `?text=${encodeURIComponent(whatsapp.prefillMessage.trim())}`
    : "";
  const href = `https://wa.me/${digits}${text}`;
  const isLeft = whatsapp.position === "left";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={whatsapp.tooltipLabel || "Chat on WhatsApp"}
      title={whatsapp.tooltipLabel || "Chat on WhatsApp"}
      className={`fixed bottom-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] text-white px-4 py-3 shadow-lg hover:bg-[#1FB858] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 ${
        isLeft ? "left-5" : "right-5"
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5 shrink-0"
        aria-hidden="true"
      >
        <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5.1-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1.1.1-1.8-.1a14 14 0 01-6-3.7c-1.1-1.2-1.8-2.6-2-3.4-.2-.8 0-1.5.5-2 .4-.4.9-.5 1.2-.5h.9c.3 0 .6.1.9.7l.7 1.8c.1.3.1.5 0 .8l-.5.7c-.2.2-.4.4-.2.8.2.4 1 1.6 2.1 2.5 1.4 1.2 2.6 1.5 3 1.7.3.1.6.1.8-.1l.8-1c.2-.3.5-.3.8-.2l1.8.8c.3.1.5.3.6.5s.1.8-.1 1.4z" />
      </svg>
      <span className="hidden sm:inline text-xs font-semibold tracking-wide">
        {whatsapp.tooltipLabel || "WhatsApp"}
      </span>
    </a>
  );
}
