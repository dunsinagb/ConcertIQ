import React from "react";
import { cn } from "@/lib/utils";

type PartnerType = "Musixmatch" | "JamBase" | "Cyanite" | "Songstats" | "LALAL" | "ElevenLabs" | "ConcertIQ";

interface PartnerBadgeProps {
  partner: PartnerType;
  className?: string;
}

const colorMap: Record<PartnerType, string> = {
  Musixmatch: "#F5A623",
  JamBase: "#00D4AA",
  Cyanite: "#A855F7",
  Songstats: "#3B82F6",
  LALAL: "#F59E0B",
  ElevenLabs: "#EC4899",
  ConcertIQ: "#F5A623",
};

export function PartnerBadge({ partner, className }: PartnerBadgeProps) {
  const color = colorMap[partner];
  
  return (
    <span 
      className={cn("font-mono uppercase text-[9px] px-[7px] py-[2px] rounded-[20px] inline-flex items-center justify-center whitespace-nowrap", className)}
      style={{
        backgroundColor: `${color}33`, // roughly 20% opacity
        borderColor: `${color}66`, // roughly 40% opacity
        color: color,
        borderWidth: "1px",
        borderStyle: "solid"
      }}
    >
      {partner}
    </span>
  );
}
