import { HugeiconsIcon } from "@hugeicons/react";
import {
  GithubIcon,
  InstagramIcon,
  Linkedin01Icon,
  NewTwitterIcon,
} from "@hugeicons/core-free-icons";
import type { SocialPlatform } from "@workspace/db";

export function SocialPlatformIcon({
  platform,
  className = "size-4",
}: {
  platform: SocialPlatform | string;
  className?: string;
}) {
  switch (platform) {
    case "linkedin":
      return <HugeiconsIcon icon={Linkedin01Icon} strokeWidth={2} className={className} />;
    case "x":
      return <HugeiconsIcon icon={NewTwitterIcon} strokeWidth={2} className={className} />;
    case "github":
      return <HugeiconsIcon icon={GithubIcon} strokeWidth={2} className={className} />;
    case "instagram":
      return <HugeiconsIcon icon={InstagramIcon} strokeWidth={2} className={className} />;
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5h1.6V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.5v3h2.8v8h3.2z" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M21.6 7.2a2.7 2.7 0 00-1.9-1.9C18 4.8 12 4.8 12 4.8s-6 0-7.7.5A2.7 2.7 0 002.4 7.2 28.4 28.4 0 001.9 12a28.4 28.4 0 00.5 4.8 2.7 2.7 0 001.9 1.9c1.7.5 7.7.5 7.7.5s6 0 7.7-.5a2.7 2.7 0 001.9-1.9 28.4 28.4 0 00.5-4.8 28.4 28.4 0 00-.5-4.8zM10 15.1V8.9l5.2 3.1-5.2 3.1z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M16.6 5.8A4.2 4.2 0 0115.6 3h-3.1v12.4a2.6 2.6 0 11-1.9-2.5V9.7a5.8 5.8 0 105 5.7V9.1a7.2 7.2 0 004.2 1.3V7.3a4.2 4.2 0 01-3.2-1.5z" />
        </svg>
      );
    case "whatsapp":
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5.1-1.3A10 10 0 1012 2zm5.4 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1.1.1-1.8-.1a14 14 0 01-6-3.7c-1.1-1.2-1.8-2.6-2-3.4-.2-.8 0-1.5.5-2 .4-.4.9-.5 1.2-.5h.9c.3 0 .6.1.9.7l.7 1.8c.1.3.1.5 0 .8l-.5.7c-.2.2-.4.4-.2.8.2.4 1 1.6 2.1 2.5 1.4 1.2 2.6 1.5 3 1.7.3.1.6.1.8-.1l.8-1c.2-.3.5-.3.8-.2l1.8.8c.3.1.5.3.6.5s.1.8-.1 1.4z" />
        </svg>
      );
  }
}
