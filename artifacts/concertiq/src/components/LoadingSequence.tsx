import { useEffect, useState } from "react";
import { PartnerBadge } from "./PartnerBadge";
import type { ComponentProps } from "react";

const STEPS = [
  { text: "Fetching upcoming shows…", partner: "JamBase" as const },
  { text: "Analyzing recent setlists…", partner: "JamBase" as const },
  { text: "Pulling track data…", partner: "Musixmatch" as const },
  { text: "Running mood analysis…", partner: "Cyanite" as const },
  { text: "Gathering stream intelligence…", partner: "Songstats" as const },
  { text: "Building your concert brief…", partner: "ConcertIQ" as const },
];

export function LoadingSequence() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1000); // 1 second per step
    
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center max-w-md mx-auto w-full p-8 rounded-lg bg-card/50 border border-border mt-8 space-y-6">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <div className="absolute inset-0 border-4 border-primary/20 rounded-full" />
        <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <span className="font-mono text-xs text-primary">{currentStep + 1}/{STEPS.length}</span>
      </div>
      
      <div className="h-12 flex flex-col items-center justify-center text-center space-y-3">
        <p className="font-mono text-sm text-foreground animate-pulse">
          {STEPS[currentStep].text}
        </p>
        <div className="h-6">
          <PartnerBadge partner={STEPS[currentStep].partner} />
        </div>
      </div>
      
      <div className="w-full bg-secondary h-1 rounded-full overflow-hidden">
        <div 
          className="h-full bg-primary transition-all duration-500 ease-out rounded-full" 
          style={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
