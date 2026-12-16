import { format, isValid, parseISO } from "date-fns";
import type {
  JournalEntryWithRelations,
  JournalStatsSummary,
  TimelineYearGroup,
  TravelPhotoItem,
} from "@/types/journal";

export type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; text: string }
  | { type: "italic"; text: string }
  | { type: "link"; text: string; href: string };

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3; tokens: InlineToken[] }
  | { type: "paragraph"; tokens: InlineToken[] }
  | { type: "ul"; items: InlineToken[][] }
  | { type: "ol"; items: InlineToken[][] };

export function sanitizeLinkHref(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function tokenizeInlineMarkdown(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", text: text.slice(lastIndex, match.index) });
    }

    const segment = match[0];
    if (segment.startsWith("**") && segment.endsWith("**")) {
      tokens.push({ type: "bold", text: segment.slice(2, -2) });
    } else if (segment.startsWith("*") && segment.endsWith("*")) {
      tokens.push({ type: "italic", text: segment.slice(1, -1) });
    } else if (segment.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(segment);
      if (linkMatch) {
        const safeHref = sanitizeLinkHref(linkMatch[2]);
        if (safeHref) {
          tokens.push({ type: "link", text: linkMatch[1], href: safeHref });
        } else {
          tokens.push({ type: "text", text: linkMatch[1] });
        }
      }
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: "text", text: text.slice(lastIndex) });
  }

  return tokens;
}

/**
 * Parses a safe subset of Markdown into structured AST blocks rendered as React JSX
 * (never executes raw HTML or `dangerouslySetInnerHTML`).
 */
export function parseSafeMarkdownBlocks(content: string): MarkdownBlock[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      blocks.push({
        type: "heading",
        level: 3,
        tokens: tokenizeInlineMarkdown(trimmed.slice(4)),
      });
      i += 1;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push({
        type: "heading",
        level: 2,
        tokens: tokenizeInlineMarkdown(trimmed.slice(3)),
      });
      i += 1;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push({
        type: "heading",
        level: 1,
        tokens: tokenizeInlineMarkdown(trimmed.slice(2)),
      });
      i += 1;
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(
          tokenizeInlineMarkdown(lines[i].trim().replace(/^[-*]\s+/, ""))
        );
        i += 1;
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineToken[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(
          tokenizeInlineMarkdown(lines[i].trim().replace(/^\d+\.\s+/, ""))
        );
        i += 1;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !lines[i].trim().startsWith("#") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i]);
      i += 1;
    }
    blocks.push({
      type: "paragraph",
      tokens: tokenizeInlineMarkdown(paragraphLines.join("\n")),
    });
  }

  return blocks;
}

export function countWordsAndChars(text: string): {
  words: number;
  characters: number;
} {
  const trimmed = text.trim();
  return {
    words: trimmed ? trimmed.split(/\s+/).length : 0,
    characters: text.length,
  };
}

export function calculateJournalStats(
  entries: JournalEntryWithRelations[],
  photos: TravelPhotoItem[],
  currentUserId?: string
): JournalStatsSummary {
  const ownEntries = currentUserId
    ? entries.filter((e) => e.user_id === currentUserId)
    : entries;

  const tripIds = new Set<string>();
  const destinationIds = new Set<string>();

  for (const entry of ownEntries) {
    if (entry.trip_id) tripIds.add(entry.trip_id);
    if (entry.destination_id) destinationIds.add(entry.destination_id);
  }
  for (const photo of photos) {
    if (photo.trip_id && (!currentUserId || photo.user_id === currentUserId)) {
      tripIds.add(photo.trip_id);
    }
  }

  return {
    totalEntries: ownEntries.length,
    totalPhotos: currentUserId
      ? photos.filter((p) => p.user_id === currentUserId).length
      : photos.length,
    tripsDocumented: tripIds.size,
    destinationsDocumented: destinationIds.size,
  };
}

export function groupEntriesByYearAndMonth(
  entries: JournalEntryWithRelations[]
): TimelineYearGroup[] {
  const sorted = [...entries].sort((a, b) =>
    b.entry_date.localeCompare(a.entry_date)
  );

  const yearsMap = new Map<string, Map<string, JournalEntryWithRelations[]>>();

  for (const entry of sorted) {
    const parsed = parseISO(entry.entry_date);
    const year = isValid(parsed) ? format(parsed, "yyyy") : "Unknown";
    const monthKey = isValid(parsed) ? format(parsed, "yyyy-MM") : "Unknown";

    let monthsMap = yearsMap.get(year);
    if (!monthsMap) {
      monthsMap = new Map();
      yearsMap.set(year, monthsMap);
    }

    const bucket = monthsMap.get(monthKey) ?? [];
    bucket.push(entry);
    monthsMap.set(monthKey, bucket);
  }

  return Array.from(yearsMap.entries()).map(([year, monthsMap]) => ({
    year,
    months: Array.from(monthsMap.entries()).map(([monthKey, monthEntries]) => {
      const sample = parseISO(monthEntries[0].entry_date);
      return {
        monthKey,
        monthLabel: isValid(sample) ? format(sample, "MMMM") : monthKey,
        entries: monthEntries,
      };
    }),
  }));
}

