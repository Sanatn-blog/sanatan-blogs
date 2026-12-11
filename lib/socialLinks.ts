export interface SocialLink {
  field: string;
  name: string;
  /** Links to anywhere else are refused; null allows any site. */
  host: RegExp | null;
  example: string;
}

export const SOCIAL_LINKS: SocialLink[] = [
  { field: "website", name: "Website", host: null, example: "example.com" },
  {
    field: "youtube",
    name: "YouTube",
    host: /(^|\.)(youtube\.com|youtu\.be)$/,
    example: "youtube.com/@name",
  },
  {
    field: "instagram",
    name: "Instagram",
    host: /(^|\.)instagram\.com$/,
    example: "instagram.com/name",
  },
  {
    field: "facebook",
    name: "Facebook",
    host: /(^|\.)(facebook\.com|fb\.com)$/,
    example: "facebook.com/name",
  },
  {
    field: "twitter",
    name: "X",
    host: /(^|\.)(twitter\.com|x\.com)$/,
    example: "x.com/name",
  },
  {
    field: "telegram",
    name: "Telegram",
    host: /(^|\.)(t\.me|telegram\.me)$/,
    example: "t.me/name",
  },
  {
    field: "linkedin",
    name: "LinkedIn",
    host: /(^|\.)linkedin\.com$/,
    example: "linkedin.com/in/name",
  },
  {
    field: "github",
    name: "GitHub",
    host: /(^|\.)github\.com$/,
    example: "github.com/name",
  },
];

/** The full address, or null if it is not a link to the right site. */
export function socialUrl(link: SocialLink, value: string): string | null {
  const text = value.trim();
  const address = /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
  if (!text || !URL.canParse(address)) return null;
  const { protocol, hostname, href } = new URL(address);
  if (!/^https?:$/.test(protocol) || !hostname.includes(".")) return null;
  return !link.host || link.host.test(hostname) ? href : null;
}
