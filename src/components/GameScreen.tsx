import { useEffect, useState } from 'react';
import { Button } from './Button';
import { PlayerCard } from './PlayerCard';
import { Stage } from './Stage';
import { pad2 } from '../lib/format';
import { nextRound, pass, placeBid, skip } from '../lib/game';
import type { Game } from '../lib/types';

interface Props {
  game: Game;
  setGame: (g: Game) => void;
  onQuit: () => void;
}

export function GameScreen({ game, setGame, onQuit }: Props) {
  const [toast, setToast] = useState('');
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  /** game.ts muterer, så vi klonér først og sætter state bagefter. */
  const act = (fn: (g: Game) => string | null | void) => {
    const next = structuredClone(game);
    const err = fn(next);
    if (err) return setToast(err);
    setGame(next);
  };

  const round = game.round!;
  const current = Math.min(game.idx + (round.sold ? 0 : 1), game.queue.length);

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl uppercase">{game.cfg.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs uppercase tracking-[.12em] text-mut">
            Item {pad2(current)} af {game.queue.length} · Næste pick er et mysterium
          </span>
          {!round.bid && game.queue.length - game.idx > 1 && (
            <Button onClick={() => act(skip)}>Spring over</Button>
          )}
          <Button onClick={() => confirm('Stop spillet?') && onQuit()}>Afslut</Button>
        </div>
      </div>

      <Stage game={game} onNext={() => act(nextRound)} />

      <div className="relative mt-10 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(235px,1fr))] md:mt-14">
        {game.players.map((_, i) => (
          <PlayerCard
            key={i}
            game={game}
            index={i}
            onBid={amount => act(g => placeBid(g, i, amount))}
            onPass={() => act(g => pass(g, i))}
          />
        ))}
      </div>

      {toast && (
        <div className="fixed bottom-5 left-1/2 z-10 -translate-x-1/2 bg-white px-4 py-2.5 font-extrabold text-black">
          {toast}
        </div>
      )}
    </>
  );
}
