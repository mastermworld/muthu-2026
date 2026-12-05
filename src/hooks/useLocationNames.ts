import { useEffect, useState } from 'react';
import { useLanguage } from '../components/layout/Navbar';
import { locationService, LocationLevel, LocationNames, LocationSlugs } from '../services/locationService';

const LEVELS: LocationLevel[] = ['country', 'state', 'district', 'taluk', 'village'];

/** "ayan-athur" → "Ayan Athur"; used until (or if) the API lookup resolves. */
export const prettifySlug = (s?: string | null): string =>
  (s || '').replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).trim();

/**
 * Display names for a stored location in the selected language.
 * Tamil falls back to English per level when no translation exists.
 */
export function useLocationNames(loc: LocationSlugs): Record<LocationLevel, string> {
  const { language } = useLanguage();
  const [names, setNames] = useState<LocationNames | null>(null);
  const { country, state, district, taluk, village } = loc;

  useEffect(() => {
    let alive = true;
    setNames(null);
    if (!country) return;
    locationService
      .translateLocation({ country, state, district, taluk, village })
      .then(n => alive && setNames(n))
      .catch(() => { /* keep prettified slugs */ });
    return () => { alive = false; };
  }, [country, state, district, taluk, village]);

  return Object.fromEntries(
    LEVELS.map(k => {
      const n = names?.[k];
      const en = n?.en || prettifySlug(loc[k]);
      return [k, language === 'tamil' ? n?.ta || en : en];
    })
  ) as Record<LocationLevel, string>;
}
