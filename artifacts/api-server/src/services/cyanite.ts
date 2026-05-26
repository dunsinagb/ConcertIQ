const ENDPOINT = "https://api.cyanite.app/graphql";
const TOKEN = process.env.CYANITE_API_KEY;

const MOOD_PRIORITY = ["Euphoric", "Energetic", "Defiant", "Melancholic", "Dreamy", "Dark", "Haunting", "Uplifting"];

function mapLevel(level: string): number {
  const map: Record<string, number> = { LOW: 25, MEDIUM: 55, HIGH: 80, VERY_HIGH: 95 };
  return map[level] || 60;
}

function pickMood(tags: string[] | undefined): string {
  return MOOD_PRIORITY.find(m =>
    tags?.some(t => t.toLowerCase().includes(m.toLowerCase()))
  ) || "Expressive";
}

export async function analyzeTrack(spotifyTrackId: string) {
  if (!TOKEN || !spotifyTrackId) {
    return generateMockAnalysis();
  }
  try {
    const query = `
      query TrackAnalysis($id: ID!) {
        spotifyTrack(id: $id) {
          ... on SpotifyTrack {
            audioAnalysisV6 {
              ... on AudioAnalysisV6Finished {
                result {
                  genreTags
                  moodTags
                  energyLevel
                  valenceLevel
                }
              }
            }
          }
        }
      }
    `;
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${TOKEN}`,
      },
      body: JSON.stringify({ query, variables: { id: spotifyTrackId } }),
    });
    const data = await res.json() as any;
    const result = data?.data?.spotifyTrack?.audioAnalysisV6?.result;
    if (!result) return generateMockAnalysis();
    return {
      energy: mapLevel(result.energyLevel),
      valence: mapLevel(result.valenceLevel),
      mood: pickMood(result.moodTags),
      genre: result.genreTags?.[0] || "Pop",
    };
  } catch {
    return generateMockAnalysis();
  }
}

function generateMockAnalysis() {
  const moods = ["Euphoric", "Energetic", "Defiant", "Melancholic", "Dreamy", "Dark", "Uplifting", "Expressive"];
  const energy = Math.floor(Math.random() * 50) + 45;
  return {
    energy,
    valence: Math.floor(Math.random() * 60) + 30,
    mood: moods[Math.floor(Math.random() * moods.length)],
    genre: "Pop",
  };
}
