import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { todayKey } from './lib/date';

export type TabName = 'home' | 'closet' | 'outfits' | 'calendar' | 'drobey';
export type OutfitsMode = 'saved' | 'generate';

export type Route =
  | { name: 'tabs' }
  | { name: 'item-detail'; itemId: string }
  | { name: 'add-item' }
  | { name: 'edit-item'; itemId: string }
  | { name: 'outfit-detail'; outfitId: string }
  | { name: 'outfit-builder'; outfitId?: string };

interface NavigateTabOptions {
  outfitsMode?: OutfitsMode;
  calendarKey?: string;
}

interface NavigationValue {
  stack: Route[];
  route: Route;
  tab: TabName;
  outfitsMode: OutfitsMode;
  calendarKey: string;
  navigateTab: (tab: TabName, options?: NavigateTabOptions) => void;
  push: (route: Route) => void;
  back: () => void;
  openOutfit: (outfitId: string) => void;
  setOutfitsMode: (mode: OutfitsMode) => void;
  setCalendarKey: (key: string) => void;
}

const NavigationContext = createContext<NavigationValue | null>(null);

export function NavigationProvider({ children }: { children: ReactNode }) {
  const [stack, setStack] = useState<Route[]>([{ name: 'tabs' }]);
  const [tab, setTab] = useState<TabName>('home');
  const [outfitsMode, setOutfitsMode] = useState<OutfitsMode>('saved');
  const [calendarKey, setCalendarKey] = useState<string>(todayKey());

  const navigateTab = useCallback((nextTab: TabName, options?: NavigateTabOptions) => {
    setTab(nextTab);
    setStack([{ name: 'tabs' }]);
    if (options?.outfitsMode) setOutfitsMode(options.outfitsMode);
    if (options?.calendarKey) setCalendarKey(options.calendarKey);
  }, []);

  const push = useCallback((route: Route) => {
    setStack((prev) => [...prev, route]);
  }, []);

  const back = useCallback(() => {
    setStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const openOutfit = useCallback((outfitId: string) => {
    setTab('outfits');
    setOutfitsMode('saved');
    setStack([{ name: 'tabs' }, { name: 'outfit-detail', outfitId }]);
  }, []);

  const value = useMemo<NavigationValue>(
    () => ({
      stack,
      route: stack[stack.length - 1],
      tab,
      outfitsMode,
      calendarKey,
      navigateTab,
      push,
      back,
      openOutfit,
      setOutfitsMode,
      setCalendarKey,
    }),
    [stack, tab, outfitsMode, calendarKey, navigateTab, push, back, openOutfit],
  );

  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationValue {
  const ctx = useContext(NavigationContext);
  if (!ctx) throw new Error('useNavigation must be used inside NavigationProvider');
  return ctx;
}
