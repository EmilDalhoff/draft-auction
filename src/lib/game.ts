import type { Config, Game, Player } from './types';

export const shuffle = <T,>(a: T[]): T[] => {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
};

export function createGame(cfg: Config): Game {
  const n = cfg.players.length;
  const per = Math.floor(cfg.items.length / n);
  const g: Game = {
    cfg, per, idx: 0, opener: -1, round: null, done: false,
    queue: shuffle(cfg.items).slice(0, n * per),
    players: cfg.players.map(p => ({ ...p, budget: cfg.budget, picks: [] })),
  };
  nextRound(g);
  return g;
}

export const need = (g: Game, p: Player) => g.per - p.picks.length;

/** Højeste bud en spiller må give: der skal være råd til de resterende picks. */
export const maxBid = (g: Game, p: Player) =>
  need(g, p) > 0 ? p.budget - (need(g, p) - 1) * g.cfg.minBid : 0;

export const minNext = (g: Game) =>
  g.round && g.round.bid ? g.round.bid + g.cfg.minBid : g.cfg.minBid;

export function canAct(g: Game, i: number): boolean {
  const r = g.round;
  const p = g.players[i];
  if (!r || r.sold || need(g, p) < 1) return false;
  if (!r.bid) return i === g.opener; // kun åbneren må starte
  return !r.passed.includes(i) && i !== r.by && maxBid(g, p) >= minNext(g);
}

export function nextRound(g: Game): void {
  if (g.idx >= g.queue.length) { g.done = true; g.round = null; return; }
  const n = g.players.length;
  let o = g.opener;
  do { o = (o + 1) % n; } while (need(g, g.players[o]) < 1);
  g.opener = o;
  g.round = { item: g.queue[g.idx], bid: 0, by: -1, passed: [], sold: false };
}

/** Returnerer en fejltekst, eller null hvis buddet blev lagt. */
export function placeBid(g: Game, i: number, amount: number): string | null {
  if (!canAct(g, i)) return 'Du kan ikke byde nu';
  if (!(amount >= minNext(g))) return `Minimum bud: ${minNext(g)}`;
  if (amount > maxBid(g, g.players[i])) return `Max ${maxBid(g, g.players[i])} (du skal kunne fylde dine øvrige picks)`;
  g.round!.bid = Math.floor(amount);
  g.round!.by = i;
  settle(g);
  return null;
}

export function pass(g: Game, i: number): void {
  if (!g.round?.bid || !canAct(g, i)) return;
  g.round.passed.push(i);
  settle(g);
}

export function skip(g: Game): void {
  if (g.round?.bid || g.queue.length - g.idx < 2) return;
  g.queue.push(g.queue.splice(g.idx, 1)[0]);
  g.opener--; // samme åbner prøver igen på næste item
  if (g.opener < 0) g.opener = g.players.length - 1;
  nextRound(g);
}

/** Solgt når ingen andre kan eller vil byde højere. */
function settle(g: Game): void {
  const r = g.round!;
  const someoneCanRaise = g.players.some((_, i) => i !== r.by && canAct(g, i));
  if (r.bid && !someoneCanRaise) {
    const w = g.players[r.by];
    w.picks.push({ item: r.item, price: r.bid });
    w.budget -= r.bid;
    r.sold = true;
    g.idx++;
  }
}

/** Gyldige bud til dropdown (maks ~60 valg). */
export function bidOptions(g: Game, i: number): number[] {
  if (!canAct(g, i)) return [];
  const lo = minNext(g), hi = maxBid(g, g.players[i]), m = g.cfg.minBid;
  const step = m * Math.max(1, Math.ceil(((hi - lo) / m + 1) / 60));
  const out: number[] = [];
  for (let v = lo; v <= hi; v += step) out.push(v);
  if (out[out.length - 1] !== hi) out.push(hi);
  return out;
}
