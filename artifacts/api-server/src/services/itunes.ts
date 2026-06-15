/** Strip feat./ft./with... and version tags from a title for looser matching */
function cleanTitle(t: string): string {
  return t
    .replace(/\s*[\(\[].*(feat|ft|with|vs|remix|version|edit|remaster|live|acoustic|radio).*/i, "")
    .replace(/[\.\!\?]+$/, "")
    .trim()
    .toLowerCase();
}

export async function getItunesPreviewUrl(artist: string, title: string): Promise<string | null> {
  const tl = title.toLowerCase();
  const al = artist.toLowerCase();
  const tlClean = cleanTitle(title);

  const attempts = [
    // 1. Artist + full title
    `${artist} ${title}`,
    // 2. Artist + cleaned title (no feat/version suffix)
    ...(tlClean !== tl ? [`${artist} ${tlClean}`] : []),
    // 3. Title only (catches tracks where artist name causes no results)
    title,
  ];

  for (const query of attempts) {
    try {
      const q = encodeURIComponent(query);
      const res = await fetch(
        `https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=25`
      );
      if (!res.ok) continue;
      const data = await res.json() as any;
      const results: any[] = data?.results || [];

      // Priority 1: both artist and title match
      const exactBoth = results.find(
        r => r.previewUrl &&
          r.trackName?.toLowerCase().includes(tlClean) &&
          r.artistName?.toLowerCase().includes(al)
      );
      if (exactBoth) return exactBoth.previewUrl;

      // Priority 2: title match only (for split artist names, features, etc.)
      const titleOnly = results.find(
        r => r.previewUrl && r.trackName?.toLowerCase().includes(tlClean)
      );
      if (titleOnly) return titleOnly.previewUrl;

      // Priority 3: first result with any preview (last-resort for this query)
      // Only use in the first attempt to avoid a totally wrong track
      if (query === attempts[0]) {
        const anyPreview = results.find(r => r.previewUrl);
        if (anyPreview) return anyPreview.previewUrl;
      }
    } catch {
      // Continue to next attempt
    }
  }

  return null;
}
