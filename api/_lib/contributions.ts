export interface ContributionDay {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  count: number;
  /** GitHub's own intensity bucket, 0–4. */
  level: number;
}

export interface ContributionCalendar {
  total: number;
  days: ContributionDay[];
}

function attribute(tag: string, name: string): string | undefined {
  return tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
}

/** Parses the public calendar fragment GitHub renders on profile pages. */
export function parseContributions(html: string): ContributionCalendar {
  const counts = new Map<string, number>();
  for (const [, tag, text] of html.matchAll(
    /(<tool-tip[^>]*>)\s*([^<]*)/g,
  )) {
    const cellId = attribute(tag, "for");
    const count = text.match(/^([\d,]+) contribution/)?.[1];
    if (cellId) counts.set(cellId, Number(count?.replace(/,/g, "") ?? 0));
  }

  const days: ContributionDay[] = [];
  for (const [tag] of html.matchAll(/<td[^>]*>/g)) {
    const date = attribute(tag, "data-date");
    if (!date) continue;
    days.push({
      date,
      count: counts.get(attribute(tag, "id") ?? "") ?? 0,
      level: Number(attribute(tag, "data-level") ?? 0),
    });
  }
  if (days.length === 0) {
    throw new Error("GitHub contribution calendar markup not recognized");
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  return { total: days.reduce((sum, day) => sum + day.count, 0), days };
}

/** No token needed: the calendar is public, but GitHub sends no CORS headers. */
export async function fetchContributions(
  username: string,
): Promise<ContributionCalendar> {
  const response = await fetch(
    `https://github.com/users/${encodeURIComponent(username)}/contributions`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) {
    throw new Error(`GitHub responded with ${response.status}`);
  }
  return parseContributions(await response.text());
}
