import { durationToSave } from "@/utils/animation-duration";

/** One line of a pasted list: a GIF's link with the triggers before it and, after it, how many seconds it stays up. */
export interface AnimationLink {
  url: string;
  triggers: string[];
  /** A length of its own, in seconds. Missing is the Show for option. */
  duration?: number;
}

/**
 * Reads a list of GIF links, one per line: `180, t20_t20_t20 https://….gif 2.6`.
 * The triggers are separated by commas or spaces, and the seconds are optional.
 * Empty lines and lines that start with `#` are skipped; a line without a link
 * comes back in `unread`, by its number from 1. The triggers are as typed: the
 * caller checks them.
 */
export function parseAnimationLinks(text: string): { links: AnimationLink[]; unread: number[] } {
  const links: AnimationLink[] = [];
  const unread: number[] = [];

  text.split(/\r?\n/).forEach((line, index) => {
    const words = line.trim().split(/[\s,]+/).filter(Boolean);
    if (!words.length || words[0].startsWith("#")) return;

    const at = words.findIndex(word => /^https?:\/\/[^/]/i.test(word));
    if (at === -1) {
      unread.push(index + 1);
      return;
    }

    const link: AnimationLink = { url: words[at], triggers: [ ...new Set(words.slice(0, at).map(word => word.toLowerCase())) ] };
    const duration = durationToSave(words[at + 1] ?? "");
    if (duration !== undefined) link.duration = duration;
    links.push(link);
  });

  return { links, unread };
}
