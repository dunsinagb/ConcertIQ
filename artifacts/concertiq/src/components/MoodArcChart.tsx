import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ReferenceLine } from "recharts";
import type { MoodPoint } from "@workspace/api-client-react";
import { PartnerBadge } from "./PartnerBadge";

interface MoodArcChartProps {
  data: MoodPoint[];
}

function energyToColor(energy: number) {
  if (energy >= 75) return "#EF4444";
  if (energy >= 45) return "#F5A623";
  return "#3B82F6";
}

export function MoodArcChart({ data }: MoodArcChartProps) {
  if (!data || data.length === 0) return null;

  const peak = [...data].sort((a, b) => b.energy - a.energy)[0];
  const valley = [...data].sort((a, b) => a.energy - b.energy)[0];

  return (
    <div className="w-full space-y-5">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-display text-2xl text-foreground">Show Energy Arc</h3>
          {peak && (
            <p className="text-sm text-muted-foreground mt-1">
              Peak at song <span className="text-primary font-mono">#{peak.position}</span> — <span className="text-foreground">{peak.label}</span>
            </p>
          )}
        </div>
        <PartnerBadge partner="Cyanite" />
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 font-mono text-[10px] uppercase tracking-widest">
        {[
          { label: "High energy (75+)", color: "#EF4444" },
          { label: "Mid energy (45–74)", color: "#F5A623" },
          { label: "Low energy (<45)", color: "#3B82F6" },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
            <span className="text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 10 }}>
            <defs>
              <linearGradient id="arcGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#F5A623" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#F5A623" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            {/* Threshold reference lines */}
            <ReferenceLine y={75} stroke="rgba(239,68,68,0.2)" strokeDasharray="4 4" />
            <ReferenceLine y={45} stroke="rgba(59,130,246,0.2)" strokeDasharray="4 4" />

            <XAxis
              dataKey="position"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "rgba(255,255,255,0.3)", fontFamily: "DM Mono" }}
              tickMargin={10}
              label={{ value: "Song #", position: "insideBottomRight", fill: "rgba(255,255,255,0.2)", fontSize: 10, fontFamily: "DM Mono" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: "rgba(255,255,255,0.3)", fontFamily: "DM Mono" }}
              domain={[0, 100]}
              tickCount={5}
            />

            <Tooltip
              cursor={{ stroke: "rgba(245,166,35,0.3)", strokeWidth: 1, strokeDasharray: "4 4" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const d = payload[0].payload as MoodPoint;
                const c = energyToColor(d.energy);
                return (
                  <div className="rounded-xl p-3 shadow-2xl"
                    style={{ background: "#0e0e1a", border: `1px solid ${c}44`, minWidth: 160 }}>
                    <p className="font-display text-base text-white mb-2 truncate max-w-[160px]">{d.label}</p>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-6 font-mono text-[10px] uppercase">
                        <span className="text-muted-foreground">Energy</span>
                        <span style={{ color: c }}>{d.energy}/100</span>
                      </div>
                      {d.mood && (
                        <div className="flex items-center justify-between gap-6 font-mono text-[10px] uppercase">
                          <span className="text-muted-foreground">Mood</span>
                          <span className="text-white">{d.mood}</span>
                        </div>
                      )}
                      <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.08)" }}>
                        <div className="h-full rounded-full transition-all" style={{ width: `${d.energy}%`, background: c }} />
                      </div>
                    </div>
                  </div>
                );
              }}
            />

            <Area
              type="monotone"
              dataKey="energy"
              stroke="#F5A623"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#arcGrad)"
              dot={(props: any) => {
                const { cx, cy, payload } = props;
                const c = energyToColor(payload.energy);
                const isPeak = payload.position === peak?.position;
                return (
                  <g key={`dot-${payload.position}`}>
                    {isPeak && <circle cx={cx} cy={cy} r={10} fill={`${c}22`} stroke={`${c}55`} strokeWidth={1} />}
                    <circle cx={cx} cy={cy} r={isPeak ? 5 : 3} fill={c} stroke="#0e0e1a" strokeWidth={2} />
                  </g>
                );
              }}
              activeDot={{ r: 6, stroke: "#F5A623", strokeWidth: 2, fill: "#0e0e1a" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Song mood labels below chart */}
      {valley && peak && valley.position !== peak.position && (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg px-3 py-2.5" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
            <p className="font-mono text-[9px] uppercase tracking-widest text-red-400 mb-1">🔥 Peak Moment</p>
            <p className="font-display text-sm text-white">{peak.label}</p>
            <p className="font-mono text-[10px] text-muted-foreground">Song #{peak.position} · Energy {peak.energy}</p>
          </div>
          <div className="rounded-lg px-3 py-2.5" style={{ background: "rgba(59,130,246,0.08)", border: "1px solid rgba(59,130,246,0.2)" }}>
            <p className="font-mono text-[9px] uppercase tracking-widest text-blue-400 mb-1">🌊 Breather Moment</p>
            <p className="font-display text-sm text-white">{valley.label}</p>
            <p className="font-mono text-[10px] text-muted-foreground">Song #{valley.position} · Energy {valley.energy}</p>
          </div>
        </div>
      )}
    </div>
  );
}
