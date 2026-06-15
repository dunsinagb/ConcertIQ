import { useState, useEffect, useCallback } from "react";
import { Trophy, Send, Loader2 } from "lucide-react";

interface LeaderboardEntry {
  id: string;
  artist: string;
  nickname: string;
  score: number;
  week: string;
  submittedAt: string;
}

interface Props {
  artistName: string;
  currentScore: number;
}

const MEDAL = ["🥇", "🥈", "🥉"];

function scoreColor(s: number) {
  if (s >= 100) return "#39FF14";
  if (s >= 67)  return "#06B6D4";
  if (s >= 34)  return "#F5A623";
  if (s > 0)    return "#FF6B35";
  return "#FF2D78";
}

export function LeaderboardTab({ artistName, currentScore }: Props) {
  const [scores, setScores] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [nickname, setNickname] = useState(() => localStorage.getItem("ciq_nickname") || "");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [myRank, setMyRank] = useState<number | null>(null);

  const baseUrl = import.meta.env.BASE_URL;

  const fetchScores = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${baseUrl}api/leaderboard/${encodeURIComponent(artistName)}`);
      const data = await res.json() as { scores: LeaderboardEntry[] };
      setScores(data.scores || []);
    } catch {
      setScores([]);
    } finally {
      setLoading(false);
    }
  }, [artistName, baseUrl]);

  useEffect(() => { fetchScores(); }, [fetchScores]);

  useEffect(() => {
    const savedNick = localStorage.getItem("ciq_nickname");
    if (savedNick && scores.length > 0) {
      const rank = scores.findIndex(s => s.nickname.toLowerCase() === savedNick.toLowerCase());
      setMyRank(rank >= 0 ? rank + 1 : null);
      if (rank >= 0) setSubmitted(true);
    }
  }, [scores]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nick = nickname.trim().slice(0, 20);
    if (!nick) { setSubmitError("Enter a nickname first"); return; }
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await fetch(`${baseUrl}api/leaderboard`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artist: artistName, nickname: nick, score: currentScore }),
      });
      if (!res.ok) throw new Error("Submit failed");
      localStorage.setItem("ciq_nickname", nick);
      setSubmitted(true);
      await fetchScores();
    } catch {
      setSubmitError("Could not submit — try again");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Trophy className="w-5 h-5" style={{ color: "#F5A623" }} />
          <h2 className="font-display text-2xl">This Week's Top Fans</h2>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground px-2 py-1 rounded-md"
          style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
          {artistName}
        </span>
      </div>

      {/* My rank banner */}
      {myRank !== null && (
        <div className="rounded-xl px-4 py-3 flex items-center gap-3"
          style={{ background: "rgba(245,166,35,0.07)", border: "1px solid rgba(245,166,35,0.2)" }}>
          <span className="text-xl">{myRank <= 3 ? MEDAL[myRank - 1] : "🎖"}</span>
          <div>
            <p className="font-display text-lg" style={{ color: "#F5A623" }}>You're ranked #{myRank}</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              {nickname} · {currentScore} pts this week
            </p>
          </div>
        </div>
      )}

      {/* Submit form */}
      {!submitted ? (
        <form onSubmit={handleSubmit}
          className="rounded-2xl px-5 py-5 space-y-3"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <div>
            <p className="font-display text-xl mb-0.5">Submit to Leaderboard</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              Your current score: <span style={{ color: scoreColor(currentScore) }}>{currentScore}</span> pts
            </p>
          </div>
          <div className="flex gap-2">
            <input
              value={nickname}
              onChange={e => setNickname(e.target.value)}
              maxLength={20}
              placeholder="Your nickname (max 20 chars)"
              className="flex-1 h-10 px-4 rounded-lg font-mono text-sm outline-none"
              style={{
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#fff",
              }}
            />
            <button type="submit" disabled={submitting || currentScore === 0}
              className="h-10 px-4 rounded-lg font-mono text-[11px] uppercase tracking-wider flex items-center gap-2 transition-all hover:opacity-90 disabled:opacity-40"
              style={{ background: "linear-gradient(135deg, #F5A623, #FF6B35)", color: "#08080F", fontWeight: 700 }}>
              {submitting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
              Submit
            </button>
          </div>
          {submitError && (
            <p className="font-mono text-[10px]" style={{ color: "#EF4444" }}>{submitError}</p>
          )}
          {currentScore === 0 && (
            <p className="font-mono text-[10px] text-muted-foreground/60">Prep some songs first to get a score</p>
          )}
        </form>
      ) : (
        <div className="rounded-2xl px-5 py-4 flex items-center gap-4"
          style={{ background: "rgba(57,255,20,0.04)", border: "1px solid rgba(57,255,20,0.15)" }}>
          <span className="text-2xl">✅</span>
          <div>
            <p className="font-display text-lg" style={{ color: "#39FF14" }}>Score Submitted!</p>
            <p className="font-mono text-[10px] text-muted-foreground">
              Playing as <span className="text-white">{nickname}</span> · {currentScore} pts
            </p>
          </div>
          <button onClick={() => setSubmitted(false)}
            className="ml-auto font-mono text-[9px] uppercase tracking-widest text-muted-foreground/40 hover:text-muted-foreground transition-colors">
            Update
          </button>
        </div>
      )}

      {/* Top 10 list */}
      <div className="space-y-2">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        ) : scores.length === 0 ? (
          <div className="rounded-2xl p-8 text-center"
            style={{ background: "rgba(255,255,255,0.02)", border: "1px dashed rgba(255,255,255,0.1)" }}>
            <div className="text-4xl mb-3">🏆</div>
            <p className="font-display text-xl text-white mb-1">No Scores Yet This Week</p>
            <p className="font-mono text-[11px] text-muted-foreground">
              Be the first to submit your prep score for {artistName}
            </p>
          </div>
        ) : (
          scores.map((entry, i) => {
            const isMe = entry.nickname.toLowerCase() === nickname.toLowerCase();
            const c = scoreColor(entry.score);
            return (
              <div key={entry.id}
                className="flex items-center gap-4 rounded-xl px-5 py-3 transition-all"
                style={{
                  background: isMe ? `${c}08` : i === 0 ? "rgba(245,166,35,0.05)" : "rgba(255,255,255,0.02)",
                  border: isMe ? `1px solid ${c}30` : i === 0 ? "1px solid rgba(245,166,35,0.15)" : "1px solid rgba(255,255,255,0.06)",
                }}>
                {/* Rank */}
                <div className="w-8 text-center shrink-0">
                  {i < 3
                    ? <span className="text-lg">{MEDAL[i]}</span>
                    : <span className="font-mono text-sm text-muted-foreground">#{i + 1}</span>
                  }
                </div>
                {/* Nickname */}
                <div className="flex-1 min-w-0">
                  <span className="font-display text-lg truncate block" style={{ color: isMe ? c : "rgba(255,255,255,0.85)" }}>
                    {entry.nickname}
                    {isMe && <span className="font-mono text-[9px] uppercase tracking-widest ml-2 opacity-60">you</span>}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground/50">
                    {new Date(entry.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                </div>
                {/* Score */}
                <div className="shrink-0 text-right">
                  <div className="font-display text-2xl" style={{ color: c }}>{entry.score}</div>
                  <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">pts</div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
