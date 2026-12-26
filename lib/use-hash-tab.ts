"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Keeps a page's chosen tab in the address (#body, #settings and so on), so
 * links from the More page and the add button can open the right tab.
 */
export function useHashTab<T extends string>(tabs: readonly T[], fallback: T) {
  const [tab, setTabState] = useState<T>(fallback);

  useEffect(() => {
    const read = () => {
      const h = window.location.hash.slice(1) as T;
      setTabState(tabs.includes(h) ? h : fallback);
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
    // The tab list is a constant for each page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallback]);

  const setTab = useCallback((t: T) => {
    setTabState(t);
    history.replaceState(null, "", t === fallback ? window.location.pathname : `#${t}`);
  }, [fallback]);

  return [tab, setTab] as const;
}
