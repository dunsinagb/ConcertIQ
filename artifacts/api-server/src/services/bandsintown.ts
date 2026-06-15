const BASE   = "https://rest.bandsintown.com/v3.1/artists";
const APP_ID = "concertiq";

export interface BandsintownShow {
  rawDate:   string | null;
  date:      string | null;
  venue:     string | null;
  city:      string | null;
  country:   string | null;
  ticketUrl: string | null;
}

export async function getUpcomingShows(artistName: string, limit = 10): Promise<BandsintownShow[]> {
  try {
    const url = `${BASE}/${encodeURIComponent(artistName)}/events?app_id=${APP_ID}`;
    const res  = await fetch(url, {
      headers: { "Accept": "application/json", "User-Agent": "ConcertIQ/1.0" },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return [];

    const data = await res.json() as any;
    if (!Array.isArray(data)) return [];

    const now = Date.now();

    return data
      .filter((e: any) => {
        if (!e.datetime) return false;
        const d = new Date(e.datetime);
        return !isNaN(d.getTime()) && d.getTime() > now;
      })
      .slice(0, limit)
      .map((e: any): BandsintownShow => {
        const rawDate: string | null = e.datetime ?? null;
        return {
          rawDate,
          date: rawDate
            ? new Date(rawDate).toLocaleDateString("en-US", {
                weekday: "short", month: "short", day: "numeric", year: "numeric",
              })
            : null,
          venue:     e.venue?.name        ?? null,
          city:      e.venue?.city        ?? null,
          country:   e.venue?.country     ?? null,
          ticketUrl: e.offers?.[0]?.url ?? e.url ?? null,
        };
      });
  } catch {
    return [];
  }
}
