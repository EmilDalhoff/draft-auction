import { Button } from './Button';
import { ResultCard } from './ResultCard';
import type { Game } from '../lib/types';

interface Props {
  game: Game;
  onRestart: () => void;
  onQuit: () => void;
}

export function Results({ game, onRestart, onQuit }: Props) {
  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl uppercase">{game.cfg.title} — Resultat</h1>
        <div className="flex flex-wrap gap-2">
          <Button onClick={onQuit}>Ny auktion</Button>
          <Button variant="red" onClick={onRestart}>Spil igen</Button>
        </div>
      </div>

      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(235px,1fr))]">
        {game.players.map((_, index) => (
          <ResultCard key={index} game={game} index={index} />
        ))}
      </div>
    </>
  );
}
