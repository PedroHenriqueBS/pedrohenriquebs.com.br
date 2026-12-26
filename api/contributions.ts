import type { VercelRequest, VercelResponse } from "@vercel/node";
import { fetchContributions } from "./_lib/contributions.js";

const GITHUB_USERNAME = "PedroHenriqueBS";

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const calendar = await fetchContributions(GITHUB_USERNAME);
    // Served from Vercel's edge cache; GitHub sees about one request an hour.
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=3600, stale-while-revalidate=86400",
    );
    res.status(200).json(calendar);
  } catch (error) {
    console.error("[contributions] failed to load calendar:", error);
    res.status(502).json({ error: "GitHub request failed" });
  }
}
