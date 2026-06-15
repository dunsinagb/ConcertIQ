const BASE = "https://api.musixmatch.com/ws/1.1";
const KEY = process.env.MUSIXMATCH_API_KEY;

const ARTIST_SONGS: Record<string, Array<{ name: string; rating: number }>> = {
  "taylor swift": [
    { name: "Cruel Summer", rating: 98 }, { name: "Anti-Hero", rating: 97 }, { name: "Shake It Off", rating: 95 },
    { name: "Love Story", rating: 93 }, { name: "Blank Space", rating: 92 }, { name: "Style", rating: 90 },
    { name: "All Too Well (Ten Minute Version)", rating: 89 }, { name: "22", rating: 87 },
    { name: "Bad Blood", rating: 85 }, { name: "You Belong With Me", rating: 84 },
  ],
  "billie eilish": [
    { name: "bad guy", rating: 98 }, { name: "Happier Than Ever", rating: 96 }, { name: "Therefore I Am", rating: 94 },
    { name: "Lovely", rating: 93 }, { name: "Ocean Eyes", rating: 91 }, { name: "bury a friend", rating: 90 },
    { name: "When the Party's Over", rating: 88 }, { name: "No Time to Die", rating: 87 },
    { name: "idontwannabeyouanymore", rating: 85 }, { name: "Bellyache", rating: 83 },
  ],
  "the weeknd": [
    { name: "Blinding Lights", rating: 99 }, { name: "Starboy", rating: 97 }, { name: "Save Your Tears", rating: 95 },
    { name: "Earned It", rating: 93 }, { name: "The Hills", rating: 92 }, { name: "Can't Feel My Face", rating: 91 },
    { name: "In Your Eyes", rating: 89 }, { name: "After Hours", rating: 88 },
    { name: "Die For You", rating: 87 }, { name: "Often", rating: 85 },
  ],
  "kendrick lamar": [
    { name: "HUMBLE.", rating: 98 }, { name: "DNA.", rating: 96 }, { name: "Not Like Us", rating: 95 },
    { name: "Alright", rating: 93 }, { name: "Swimming Pools (Drank)", rating: 92 }, { name: "Money Trees", rating: 90 },
    { name: "King Kunta", rating: 89 }, { name: "Backseat Freestyle", rating: 87 },
    { name: "m.A.A.d city", rating: 86 }, { name: "All the Stars", rating: 84 },
  ],
  "coldplay": [
    { name: "Yellow", rating: 98 }, { name: "Fix You", rating: 97 }, { name: "Viva la Vida", rating: 96 },
    { name: "The Scientist", rating: 94 }, { name: "Clocks", rating: 93 }, { name: "A Sky Full of Stars", rating: 91 },
    { name: "Speed of Sound", rating: 90 }, { name: "Paradise", rating: 88 },
    { name: "Adventure of a Lifetime", rating: 86 }, { name: "My Universe", rating: 84 },
  ],
  "arctic monkeys": [
    { name: "Do I Wanna Know?", rating: 98 }, { name: "R U Mine?", rating: 96 }, { name: "505", rating: 95 },
    { name: "Fluorescent Adolescent", rating: 93 }, { name: "I Bet You Look Good on the Dancefloor", rating: 91 },
    { name: "Why'd You Only Call Me When You're High?", rating: 90 }, { name: "Snap Out of It", rating: 88 },
    { name: "Crying Lightning", rating: 87 }, { name: "Brianstorm", rating: 85 }, { name: "When the Sun Goes Down", rating: 83 },
  ],
  "olivia rodrigo": [
    { name: "drivers license", rating: 98 }, { name: "good 4 u", rating: 97 }, { name: "vampire", rating: 96 },
    { name: "brutal", rating: 94 }, { name: "deja vu", rating: 92 }, { name: "favorite crime", rating: 91 },
    { name: "happier", rating: 89 }, { name: "traitor", rating: 88 },
    { name: "bad idea right?", rating: 86 }, { name: "get him back!", rating: 84 },
  ],
  "harry styles": [
    { name: "As It Was", rating: 98 }, { name: "Watermelon Sugar", rating: 96 }, { name: "Adore You", rating: 94 },
    { name: "Sign of the Times", rating: 93 }, { name: "Golden", rating: 91 }, { name: "Falling", rating: 90 },
    { name: "Late Night Talking", rating: 88 }, { name: "Treat People With Kindness", rating: 87 },
    { name: "Daylight", rating: 85 }, { name: "Matilda", rating: 83 },
  ],
  "bad bunny": [
    { name: "Tití Me Preguntó", rating: 98 }, { name: "Me Porto Bonito", rating: 97 }, { name: "Dakiti", rating: 96 },
    { name: "Yonaguni", rating: 94 }, { name: "Moscow Mule", rating: 92 }, { name: "Efecto", rating: 91 },
    { name: "Neverita", rating: 89 }, { name: "El Apagón", rating: 88 },
    { name: "La Noche de Anoche", rating: 86 }, { name: "Un Verano Sin Ti", rating: 84 },
  ],
  "radiohead": [
    { name: "Creep", rating: 98 }, { name: "Karma Police", rating: 96 }, { name: "Fake Plastic Trees", rating: 95 },
    { name: "Paranoid Android", rating: 93 }, { name: "No Surprises", rating: 92 }, { name: "High and Dry", rating: 90 },
    { name: "Idioteque", rating: 89 }, { name: "Pyramid Song", rating: 87 },
    { name: "Just", rating: 85 }, { name: "Everything in Its Right Place", rating: 83 },
  ],
};

const MOCK_LYRICS: Array<Array<{ milliseconds: number; text: string }>> = [
  [
    { milliseconds: 1000, text: "I had the time of my life fighting dragons with you" },
    { milliseconds: 4500, text: "I was right there beside you, remember it all too well" },
    { milliseconds: 8000, text: "And there we are again on that little town street" },
    { milliseconds: 11500, text: "You almost ran the red 'cause you were looking over at me" },
    { milliseconds: 15000, text: "Wind in my hair, I was there, I remember it all too well" },
    { milliseconds: 19000, text: "" },
    { milliseconds: 20000, text: "Photo album on the counter, your cheeks were turning red" },
    { milliseconds: 24000, text: "You used to be a little kid with glasses in a twin-size bed" },
    { milliseconds: 28000, text: "And your mother's telling stories about you on the tee-ball team" },
    { milliseconds: 32000, text: "You taught me 'bout your past, thinking your future was me" },
  ],
  [
    { milliseconds: 500, text: "I'm the bad guy, duh" },
    { milliseconds: 3000, text: "I like it when you take control" },
    { milliseconds: 6000, text: "Even if you know that you don't own me" },
    { milliseconds: 9500, text: "I'll let you play the role" },
    { milliseconds: 12000, text: "I'll be your animal" },
    { milliseconds: 15000, text: "" },
    { milliseconds: 16000, text: "My mommy likes to sing along with me" },
    { milliseconds: 19500, text: "But she won't sing this song" },
    { milliseconds: 22000, text: "If she reads all the lyrics" },
    { milliseconds: 25000, text: "She'll pity the men I know" },
  ],
  [
    { milliseconds: 800, text: "I've been running on empty" },
    { milliseconds: 4200, text: "Can't find the oxygen" },
    { milliseconds: 7600, text: "I've been burning through my body" },
    { milliseconds: 11000, text: "Like it's never gonna end" },
    { milliseconds: 14500, text: "Baby, don't you call my name" },
    { milliseconds: 18000, text: "The lights are blinding me again" },
    { milliseconds: 21500, text: "" },
    { milliseconds: 22500, text: "I can't feel my face when I'm with you" },
    { milliseconds: 26000, text: "But I love it, but I love it" },
    { milliseconds: 29500, text: "I can't feel my face when I'm with you" },
    { milliseconds: 33000, text: "But I love it, but I love it" },
  ],
  [
    { milliseconds: 1200, text: "Look at me, I'm just tryna keep it real" },
    { milliseconds: 4800, text: "Every single day I'm out here on the grind" },
    { milliseconds: 8400, text: "Sit down — be humble" },
    { milliseconds: 12000, text: "Sit down — be humble" },
    { milliseconds: 15600, text: "" },
    { milliseconds: 16800, text: "Nobody pray for me" },
    { milliseconds: 20400, text: "It's been that day for me" },
    { milliseconds: 24000, text: "Way, yeah" },
    { milliseconds: 27600, text: "Always been that way" },
  ],
  [
    { milliseconds: 2000, text: "Look at the stars" },
    { milliseconds: 5000, text: "Look how they shine for you" },
    { milliseconds: 8500, text: "And everything you do" },
    { milliseconds: 12000, text: "Yeah, they were all yellow" },
    { milliseconds: 15500, text: "" },
    { milliseconds: 17000, text: "I came along, I wrote a song for you" },
    { milliseconds: 20500, text: "And all the things you do" },
    { milliseconds: 24000, text: "And it was called Yellow" },
    { milliseconds: 27500, text: "So then I took my turn" },
    { milliseconds: 31000, text: "Oh what a thing to have done" },
    { milliseconds: 34500, text: "And it was all yellow" },
  ],
];

const POPULAR_ARTISTS = [
  "Taylor Swift", "Billie Eilish", "The Weeknd", "Kendrick Lamar", "Coldplay",
  "Arctic Monkeys", "Olivia Rodrigo", "Harry Styles", "Bad Bunny", "Radiohead",
  "Drake", "Beyoncé", "Ariana Grande", "Ed Sheeran", "Post Malone",
  "Dua Lipa", "The Beatles", "Eminem", "Rihanna", "Justin Bieber",
  "Lady Gaga", "Bruno Mars", "Adele", "Kanye West", "SZA",
  "Frank Ocean", "Tyler the Creator", "Lana Del Rey", "Doja Cat", "Sabrina Carpenter",
  "Chappell Roan", "Gracie Abrams", "Paramore", "Tame Impala", "Mac Miller",
];

export async function suggestArtists(query: string, limit = 7): Promise<string[]> {
  const q = query.toLowerCase().trim();
  if (!KEY) {
    return POPULAR_ARTISTS.filter(a => a.toLowerCase().includes(q)).slice(0, limit);
  }
  try {
    const url = `${BASE}/track.search?q_artist=${encodeURIComponent(query)}&page_size=20&s_track_rating=desc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    const tracks: any[] = data?.message?.body?.track_list || [];
    const seen = new Set<string>();
    const starts: string[] = [];
    const contains: string[] = [];
    for (const { track } of tracks) {
      const name: string = track?.artist_name || "";
      // Skip featuring/collab strings
      if (!name || /feat\.|ft\.|&|,/.test(name)) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      if (key.startsWith(q)) starts.push(name);
      else if (key.includes(q)) contains.push(name);
    }
    return [...starts, ...contains].slice(0, limit);
  } catch {
    return POPULAR_ARTISTS.filter(a => a.toLowerCase().includes(q)).slice(0, limit);
  }
}

export async function searchTrack(artist: string, title: string) {
  if (!KEY) return null;
  try {
    const url = `${BASE}/track.search?q_artist=${encodeURIComponent(artist)}&q_track=${encodeURIComponent(title)}&page_size=1&s_track_rating=desc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    return data?.message?.body?.track_list?.[0]?.track || null;
  } catch {
    return null;
  }
}

export async function getArtistTopTracks(artistName: string, limit = 10) {
  if (!KEY) {
    return generateMockTracks(artistName, limit);
  }
  try {
    const url = `${BASE}/track.search?q_artist=${encodeURIComponent(artistName)}&page_size=${limit}&s_track_rating=desc&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    const tracks = data?.message?.body?.track_list?.map((t: any) => t.track) || [];
    if (tracks.length === 0) return generateMockTracks(artistName, limit);
    return tracks;
  } catch {
    return generateMockTracks(artistName, limit);
  }
}

export async function getSyncedLyrics(trackId: string) {
  if (!KEY) {
    return generateMockLyrics(trackId);
  }
  // Try word-level richsync first (most precise)
  try {
    const rsUrl = `${BASE}/track.richsync.get?track_id=${trackId}&apikey=${KEY}`;
    const rsRes = await fetch(rsUrl);
    const rsData = await rsRes.json() as any;
    const rsBody = rsData?.message?.body?.richsync?.richsync_body;
    if (rsBody) {
      const lines = JSON.parse(rsBody) as Array<{ ts: number; te: number; x: string }>;
      if (lines.length > 0) {
        return lines.map(l => ({ milliseconds: Math.round(l.ts * 1000), text: l.x.trim() }));
      }
    }
  } catch { /* fall through to subtitle */ }

  // Fall back to line-level subtitle (LRC format)
  try {
    const subUrl = `${BASE}/track.subtitle.get?track_id=${trackId}&subtitle_format=lrc&apikey=${KEY}`;
    const subRes = await fetch(subUrl);
    const subData = await subRes.json() as any;
    const raw = subData?.message?.body?.subtitle?.subtitle_body;
    if (raw) {
      const lines = raw.split("\n").map((line: string) => {
        const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
        if (!match) return null;
        const ms = (parseInt(match[1]) * 60 + parseFloat(match[2])) * 1000;
        return { milliseconds: Math.round(ms), text: match[3].trim() };
      }).filter(Boolean);
      if (lines.length > 0) return lines;
    }
  } catch { /* fall through to mock */ }

  return generateMockLyrics(trackId);
}

export async function getTrackSnippet(trackId: string) {
  if (!KEY) return "";
  try {
    const url = `${BASE}/track.snippet.get?track_id=${trackId}&apikey=${KEY}`;
    const res = await fetch(url);
    const data = await res.json() as any;
    return data?.message?.body?.snippet?.snippet_body || "";
  } catch {
    return "";
  }
}

function generateMockTracks(artistName: string, count: number) {
  const key = artistName.toLowerCase().trim();
  const songs = ARTIST_SONGS[key] || generateGenericSongs(artistName);
  return songs.slice(0, count).map((song, i) => ({
    track_id: `mock_${artistName.replace(/\s+/g, "_").toLowerCase()}_${i + 1}`,
    track_name: song.name,
    artist_name: artistName,
    track_rating: song.rating,
  }));
}

function generateGenericSongs(artistName: string) {
  const templates = [
    "Midnight Anthem", "Electric Fire", "Golden Hour", "Fade Away",
    "Beautiful Chaos", "Storm Before the Calm", "Lost in the Light",
    "Neon Dreams", "Falling Stars", "Wild Heart",
  ];
  return templates.map((name, i) => ({ name, rating: 90 - i * 5 }));
}

function generateMockLyrics(trackId: string): Array<{ milliseconds: number; text: string }> {
  let hash = 0;
  for (let i = 0; i < trackId.length; i++) {
    hash = (hash * 31 + trackId.charCodeAt(i)) & 0xffffffff;
  }
  const idx = Math.abs(hash) % MOCK_LYRICS.length;
  return MOCK_LYRICS[idx];
}
