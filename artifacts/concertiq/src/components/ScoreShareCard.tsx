import { useRef, useState } from "react";
import html2canvas from "html2canvas";

interface ScoreShareCardProps {
  artistName: string;
  score: number;
  prepped: number;
  total: number;
  onClose: () => void;
}

function scoreLabel(s: number) {
  if (s >= 100) return "SUPERFAN 🎸";
  if (s >= 80)  return "CONCERT READY";
  if (s >= 50)  return "IN PREP MODE";
  if (s >= 20)  return "GETTING STARTED";
  return "JUST STARTED";
}

function scoreColor(s: number) {
  if (s >= 100) return "#39FF14";
  if (s >= 67)  return "#06B6D4";
  if (s >= 34)  return "#F5A623";
  if (s > 0)    return "#FF6B35";
  return "#FF2D78";
}

export function ScoreShareCard({ artistName, score, prepped, total, onClose }: ScoreShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);
  const color = scoreColor(score);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#08080F",
        scale: 2,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `concertiq-${artistName.toLowerCase().replace(/\s+/g, "-")}-${score}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (err) {
      console.error("Share card capture failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(8px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      <div className="max-w-sm w-full space-y-4">
        {/* The shareable card */}
        <div ref={cardRef}
          style={{
            background: "linear-gradient(135deg, #08080F 0%, #110818 50%, #080d18 100%)",
            border: `2px solid ${color}40`,
            borderRadius: 20,
            padding: "32px 28px",
            position: "relative",
            overflow: "hidden",
            fontFamily: "Inter, sans-serif",
          }}>

          {/* Top noise texture overlay (via box-shadow) */}
          <div style={{
            position: "absolute", inset: 0, borderRadius: 18,
            background: `radial-gradient(ellipse at 70% 20%, ${color}14 0%, transparent 60%)`,
            pointerEvents: "none",
          }} />

          {/* Ticket perforation line */}
          <div style={{
            position: "absolute", left: 24, right: 24, top: 80,
            borderTop: "1px dashed rgba(255,255,255,0.1)",
          }} />

          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, position: "relative" }}>
            <div>
              <div style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.35)", marginBottom: 4 }}>
                Concert IQ · Score Card
              </div>
              <div style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(255,255,255,0.2)", letterSpacing: "0.15em" }}>
                {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }).toUpperCase()}
              </div>
            </div>
            <div style={{
              fontFamily: "'Bebas Neue', monospace", fontSize: 22, letterSpacing: 2,
              background: "linear-gradient(135deg, #F5A623, #FF2D78)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}>
              CONCERTIQ
            </div>
          </div>

          {/* Artist name */}
          <div style={{ marginBottom: 24, position: "relative" }}>
            <div style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: 6 }}>
              Prepared For
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: "#fff", lineHeight: 1.1, letterSpacing: -0.5 }}>
              {artistName}
            </div>
          </div>

          {/* Score + label */}
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24, position: "relative" }}>
            <div style={{
              width: 80, height: 80, borderRadius: 999,
              border: `3px solid ${color}`,
              display: "flex", flexDirection: "column",
              alignItems: "center", justifyContent: "center",
              boxShadow: `0 0 24px ${color}44`,
              flexShrink: 0,
            }}>
              <div style={{ fontSize: 30, fontWeight: 900, color, lineHeight: 1, fontFamily: "monospace" }}>{score}</div>
              <div style={{ fontSize: 8, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.4)", marginTop: 2 }}>IQ</div>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color, letterSpacing: 1, textTransform: "uppercase", fontFamily: "monospace" }}>
                {scoreLabel(score)}
              </div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 4, fontFamily: "monospace" }}>
                {prepped} of {total} songs prepped
              </div>
            </div>
          </div>

          {/* Progress bar */}
          <div style={{ height: 4, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden", marginBottom: 20, position: "relative" }}>
            <div style={{ height: "100%", width: `${score}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, borderRadius: 99 }} />
          </div>

          {/* Footer */}
          <div style={{
            display: "flex", justifyContent: "space-between",
            paddingTop: 16, borderTop: "1px dashed rgba(255,255,255,0.08)",
            position: "relative",
          }}>
            <div style={{ fontFamily: "monospace", fontSize: 8, color: "rgba(255,255,255,0.2)", letterSpacing: "0.2em", textTransform: "uppercase" }}>
              ADMIT ONE · SUPERFAN SECTION
            </div>
            <div style={{ fontFamily: "monospace", fontSize: 8, color: "rgba(255,255,255,0.2)", letterSpacing: "0.1em" }}>
              concertiq.app
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex-1 font-mono text-[11px] uppercase tracking-wider py-3 rounded-xl transition-all hover:opacity-90 disabled:opacity-50"
            style={{ background: "linear-gradient(135deg, #F5A623, #FF6B35)", color: "#08080F", fontWeight: 700 }}>
            {downloading ? "Capturing..." : "⬇ Download PNG"}
          </button>
          <button
            onClick={onClose}
            className="font-mono text-[11px] uppercase tracking-wider py-3 px-5 rounded-xl transition-all hover:opacity-80"
            style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.6)" }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
