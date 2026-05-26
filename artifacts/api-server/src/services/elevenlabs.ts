const BASE = "https://api.elevenlabs.io/v1";
const API_KEY = process.env.ELEVENLABS_API_KEY;
const VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "21m00Tcm4TlvDq8ikWAM";

export function buildBriefingScript(params: {
  songTitle: string;
  artist: string;
  mood: string;
  energy: number;
  nextSong?: string | null;
}): string {
  const { songTitle, artist, mood, energy, nextSong } = params;

  const intensity =
    energy > 85 ? "one of the biggest crowd moments tonight — every word counts" :
    energy > 60 ? "a high-energy anchor in the middle of the show" :
    "an intimate moment where the whole crowd breathes together";

  const tip =
    energy > 80 ? "Hands up early — the drop hits fast." :
    energy > 50 ? "Sing loud — the artist feeds off this section." :
    "Phone lights out for this one. Just feel it.";

  return `Next up: ${songTitle} by ${artist}. This ${mood.toLowerCase()} track is ${intensity}. ${tip}${nextSong ? ` After this, they go straight into ${nextSong}.` : ""}`;
}

export async function generateSpeech(text: string): Promise<Buffer> {
  if (!API_KEY) throw new Error("ElevenLabs API key not configured");

  const res = await fetch(`${BASE}/text-to-speech/${VOICE_ID}`, {
    method: "POST",
    headers: {
      "xi-api-key": API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: "eleven_multilingual_v2",
      voice_settings: { stability: 0.5, similarity_boost: 0.75, style: 0.3 },
    }),
  });

  if (!res.ok) throw new Error(`ElevenLabs error: ${res.status}`);
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}
