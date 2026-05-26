import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from "recharts";
import type { MoodPoint } from "@workspace/api-client-react";
import { PartnerBadge } from "./PartnerBadge";

interface MoodArcChartProps {
  data: MoodPoint[];
}

export function MoodArcChart({ data }: MoodArcChartProps) {
  if (!data || data.length === 0) return null;
  
  const peak = [...data].sort((a, b) => b.energy - a.energy)[0];

  return (
    <div className="w-full space-y-4">
      <div className="flex justify-between items-end">
        <div>
          <h3 className="font-display text-xl text-foreground">Energy Arc</h3>
          {peak && (
            <p className="text-sm text-muted-foreground mt-1">
              Show peaks at position {peak.position} with <span className="text-foreground font-medium">{peak.label}</span>
            </p>
          )}
        </div>
        <PartnerBadge partner="Cyanite" />
      </div>
      
      <div className="h-[300px] w-full mt-6 bg-card border border-border p-4 rounded-lg">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <defs>
              <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
            <XAxis 
              dataKey="position" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} 
              tickMargin={10}
            />
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}
              domain={[0, 100]}
            />
            <Tooltip 
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="bg-card border border-border p-3 rounded shadow-xl">
                      <p className="font-display text-lg mb-1">{data.label}</p>
                      <div className="flex items-center justify-between gap-4 font-mono text-xs">
                        <span className="text-muted-foreground">ENERGY</span>
                        <span className="text-primary">{data.energy}</span>
                      </div>
                      {data.mood && (
                        <div className="flex items-center justify-between gap-4 font-mono text-xs mt-1">
                          <span className="text-muted-foreground">MOOD</span>
                          <span className="uppercase text-foreground">{data.mood}</span>
                        </div>
                      )}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area 
              type="monotone" 
              dataKey="energy" 
              stroke="hsl(var(--primary))" 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorEnergy)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
