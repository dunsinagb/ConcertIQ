import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface PrepContextValue {
  visitedIds: Set<string>;
  preppedIds: Set<string>;
  markVisited: (id: string) => void;
  markPrepped: (id: string) => void;
  concertIQ: (totalSongs: number) => number;
  resetPrep: () => void;
}

const PrepContext = createContext<PrepContextValue>({
  visitedIds: new Set(),
  preppedIds: new Set(),
  markVisited: () => {},
  markPrepped: () => {},
  concertIQ: () => 0,
  resetPrep: () => {},
});

function load(key: string): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(key) || "[]")); }
  catch { return new Set(); }
}

function save(key: string, set: Set<string>) {
  localStorage.setItem(key, JSON.stringify([...set]));
}

export function PrepProvider({ children }: { children: ReactNode }) {
  const [visitedIds, setVisitedIds] = useState<Set<string>>(() => load("ciq_visited"));
  const [preppedIds, setPreppedIds] = useState<Set<string>>(() => load("ciq_prepped"));

  const markVisited = useCallback((id: string) => {
    setVisitedIds(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      save("ciq_visited", next);
      return next;
    });
  }, []);

  const markPrepped = useCallback((id: string) => {
    setPreppedIds(prev => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      save("ciq_prepped", next);
      return next;
    });
    markVisited(id);
  }, [markVisited]);

  // Score: visited = 1pt each, prepped = 2pts each, max = totalSongs * 2
  const concertIQ = useCallback((total: number) => {
    if (total === 0) return 0;
    let pts = 0;
    visitedIds.forEach(id => { pts += preppedIds.has(id) ? 2 : 1; });
    return Math.min(100, Math.round((pts / (total * 2)) * 100));
  }, [visitedIds, preppedIds]);

  const resetPrep = useCallback(() => {
    setVisitedIds(new Set());
    setPreppedIds(new Set());
    localStorage.removeItem("ciq_visited");
    localStorage.removeItem("ciq_prepped");
  }, []);

  return (
    <PrepContext.Provider value={{ visitedIds, preppedIds, markVisited, markPrepped, concertIQ, resetPrep }}>
      {children}
    </PrepContext.Provider>
  );
}

export function usePrep() {
  return useContext(PrepContext);
}
