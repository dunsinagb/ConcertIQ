export async function getItunesPreviewUrl(artist: string, title: string): Promise<string | null> {
  try {
    const q = encodeURIComponent(`${artist} ${title}`);
    const res = await fetch(`https://itunes.apple.com/search?term=${q}&media=music&entity=song&limit=5`);
    const data = await res.json() as any;
    const results: any[] = data?.results || [];
    // Match by title similarity first
    const tl = title.toLowerCase();
    const al = artist.toLowerCase();
    const match =
      results.find(r =>
        r.previewUrl &&
        r.trackName?.toLowerCase().includes(tl) &&
        r.artistName?.toLowerCase().includes(al)
      ) ||
      results.find(r => r.previewUrl && r.trackName?.toLowerCase().includes(tl)) ||
      results.find(r => r.previewUrl);
    return match?.previewUrl || null;
  } catch {
    return null;
  }
}
