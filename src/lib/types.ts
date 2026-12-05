export interface Item {
  name: string;
  emoji?: string;
  /** Tekst der vises stort i stedet for et billede (valgfri) */
  text?: string;
  img?: string;
  /** Hvordan billedet beskæres: top (ansigter), center eller hele billedet */
  focus?: 'top' | 'center' | 'contain';
}
export interface PlayerSetup { name: string; avatar?: string }

/** En "mappe" med items. Kun aktive grupper kommer med i draften. */
export interface Group { id: string; name: string; active: boolean; items: Item[] }

export interface Config {
  title: string;
  currency: string;
  budget: number;   // penge pr. spiller
  minBid: number;   // mindste bud og mindste hop
  players: PlayerSetup[];
  items: Item[];    // = items fra aktive grupper (holdes i sync via lib/groups.ts)
  groups?: Group[];
}
export interface Pick { item: Item; price: number }
export interface Player extends PlayerSetup { budget: number; picks: Pick[] }
export interface Round { item: Item; bid: number; by: number; passed: number[]; sold: boolean }
export interface Game {
  cfg: Config;
  per: number;          // picks pr. spiller
  queue: Item[];
  idx: number;
  opener: number;
  players: Player[];
  round: Round | null;
  done: boolean;
}