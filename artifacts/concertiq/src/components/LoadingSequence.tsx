import { useEffect, useState } from "react";
import { PartnerBadge } from "./PartnerBadge";

const STEPS = [
  { text: "Fetching upcoming shows…",        partner: "JamBase" as const,    emoji: "📍" },
  { text: "Analyzing recent setlists…",      partner: "JamBase" as const,    emoji: "🎵" },
  { text: "Matching tracks & metadata…",     partner: "Musixmatch" as const, emoji: "🎤" },
  { text: "Running mood & energy analysis…", partner: "Cyanite" as const,    emoji: "🧠" },
  { text: "Gathering stream intelligence…",  partner: "Songstats" as const,  emoji: "📊" },
  { text: "Building your concert brief…",    partner: "ConcertIQ" as const,  emoji: "🎟" },
];

export function LoadingSequence() {
  const [step, setStep] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setStep((prev) => Math.min(prev + 1, STEPS.length - 1));
        setVisible(true);
      }, 200);
    }, 1100);
    return () => clearInterval(timer);
  }, []);

  const progress = ((step + 1) / STEPS.length) * 100;
  const current = STEPS[step];

  return (
    <div className="w-full max-w-md mx-auto mt-6">
      <div className="rounded-2xl p-8 space-y-6"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>

        {/* Spinner with step counter */}
        <div className="flex items-center justify-center">
          <div className="relative w-20 h-20">
            {/* Outer ring */}
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="4" />
              <circle
                cx="40" cy="40" r="34" fill="none"
                stroke="#F5A623" strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                style={{ transition: "stroke-dashoffset 0.5s ease" }}
              />
            </svg>
            {/* Emoji */}
            <div className="absolute inset-0 flex items-center justify-center text-2xl"
              style={{ opacity: visible ? 1 : 0, transition: "opacity 0.2s ease" }}>
              {current.emoji}
            </div>
          </div>
        </div>

        {/* Step text */}
        <div className="text-center space-y-3"
          style={{ opacity: visible ? 1 : 0, transition: "opacity 0.2s ease" }}>
          <p className="font-mono text-sm text-foreground tracking-wide">
            {current.text}
          </p>
          <PartnerBadge partner={current.partner} />
        </div>

        {/* Step dots */}
        <div className="flex justify-center gap-1.5">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === step ? 16 : 6,
                height: 6,
                background: i <= step ? "#F5A623" : "rgba(255,255,255,0.12)",
              }}
            />
          ))}
        </div>

        {/* Progress text */}
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Step {step + 1} of {STEPS.length}
        </p>
      </div>
    </div>
  );
}
