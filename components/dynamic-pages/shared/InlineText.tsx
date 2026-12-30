import Link from "next/link";

import type { ReactNode } from "react";

/**
 * Renders lightweight inline formatting inside JSON page copy:
 *
 * - [anchor words](https://example.com/path) → link
 * - **bold words** → <strong>
 *
 * Links to the site's own domains stay in the same tab; anything else
 * opens in a new tab.
 */

const OWN_HOSTS = [
  "clickmastersartificialintelligencecompany.com",
  "clickmastersartificialintelligencecompany.co.uk",
];

const INLINE_PATTERN =
  /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

export function isOwnSiteHref(href: string): boolean {
  if (!/^https?:\/\//.test(href)) {
    return true;
  }

  try {
    const host = new URL(href).hostname.replace(
      /^www\./,
      "",
    );

    return OWN_HOSTS.includes(host);
  } catch {
    return false;
  }
}

export function InlineText({
  text,
  linkClassName = "[overflow-wrap:anywhere] font-semibold text-white underline decoration-[var(--neural-primary)] underline-offset-4 transition-colors hover:text-[var(--neural-highlight)]",
}: {
  text: string;
  linkClassName?: string;
}) {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const index = match.index ?? 0;

    if (index > lastIndex) {
      nodes.push(text.slice(lastIndex, index));
    }

    const [, linkLabel, href, boldText] = match;

    if (linkLabel && href) {
      const internal = isOwnSiteHref(href);

      nodes.push(
        <Link
          key={`link-${index}`}
          href={href}
          className={linkClassName}
          target={internal ? undefined : "_blank"}
          rel={internal ? undefined : "noopener noreferrer"}
        >
          {linkLabel}
        </Link>,
      );
    } else if (boldText) {
      nodes.push(
        <strong
          key={`bold-${index}`}
          className="font-semibold text-white/80"
        >
          {boldText}
        </strong>,
      );
    }

    lastIndex = index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return <>{nodes}</>;
}
