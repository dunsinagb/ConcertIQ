import { createContext, useContext, useState, ReactNode } from "react";
import type { SearchResult } from "@workspace/api-client-react";

interface SearchContextType {
  searchResult: SearchResult | null;
  setSearchResult: (result: SearchResult | null) => void;
}

const SearchContext = createContext<SearchContextType | undefined>(undefined);

export function SearchProvider({ children }: { children: ReactNode }) {
  const [searchResult, setSearchResult] = useState<SearchResult | null>(null);
  return (
    <SearchContext.Provider value={{ searchResult, setSearchResult }}>
      {children}
    </SearchContext.Provider>
  );
}

export function useSearchContext() {
  const context = useContext(SearchContext);
  if (context === undefined) {
    throw new Error("useSearchContext must be used within a SearchProvider");
  }
  return context;
}
