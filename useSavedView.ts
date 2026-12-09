import { useLayoutEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { Filters } from './types';

export const emptyFilters = (): Filters => ({ year: [], month: [], person: [], category: [], search: '' });
interface View { filters: Filters; page: number; pageSize: number }
const defaults = (): View => ({ filters: emptyFilters(), page: 1, pageSize: 25 });

function goToStart() {
  // A section anchor from a previous visit must not open the page halfway down.
  if (window.location.hash) {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

// Consultation state belongs only to the current visit, not localStorage.
export function useSavedView(loading: boolean) {
  const [view, setView] = useState(defaults);
  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    goToStart();
    return () => { window.history.scrollRestoration = previous; };
  }, []);
  useLayoutEffect(() => {
    if (!loading) goToStart();
  }, [loading]);
  const setFilters: Dispatch<SetStateAction<Filters>> = change => setView(prev => ({
    ...prev, page: 1, filters: typeof change === 'function' ? change(prev.filters) : change
  }));
  return { view, setFilters,
    setPage: (page: number) => setView(prev => ({ ...prev, page })),
    setPageSize: (pageSize: number) => setView(prev => ({ ...prev, pageSize, page: 1 })),
    reset: () => { setView(defaults()); goToStart(); }
  };
}
