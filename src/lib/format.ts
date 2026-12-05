import type React from 'react';
import type { Config, Item } from './types';

/** "$5" for korte valutaer, "5 kr" for længere. */
export const money = (cfg: Config, n: number) =>
  cfg.currency.length > 1 ? `${n} ${cfg.currency}` : `${cfg.currency}${n}`;

export const pad2 = (n: number) => String(n).padStart(2, '0');

/** Billede fra url-streng. Beskæres mod toppen, så ansigter holdes i frame. */
export const bgImage = (url?: string): React.CSSProperties | undefined =>
  url
    ? { backgroundImage: `url("${url}")`, backgroundSize: 'cover', backgroundPosition: 'center 15%' }
    : undefined;

/** Billede for et item – respekterer item.focus (top / center / contain). */
export function itemImage(item: Item): React.CSSProperties | undefined {
  if (!item.img) return undefined;
  const base = { backgroundImage: `url("${item.img}")`, backgroundRepeat: 'no-repeat' } as const;
  if (item.focus === 'contain') return { ...base, backgroundSize: 'contain', backgroundPosition: 'center' };
  return {
    ...base,
    backgroundSize: 'cover',
    backgroundPosition: item.focus === 'center' ? 'center' : 'center 15%',
  };
}

/** Farve pr. spiller (bruges som CSS-variablen --c). */
export const PLAYER_COLORS = ['#ffb35c', '#6aa8ff', '#8fd19e', '#e98bd6', '#f2e06b', '#ff7a6b'];