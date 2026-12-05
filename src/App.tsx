import { useState } from 'react';
import { GameScreen } from './components/GameScreen';
import { Results } from './components/Results';
import { Setup } from './components/setup/Setup';
import { usePersistedConfig } from './hooks/usePersistedConfig';
import { createGame } from './lib/game';
import type { Game } from './lib/types';

export default function App() {
  const [cfg, setCfg] = usePersistedConfig();
  const [game, setGame] = useState<Game | null>(null);

  const start = () => setGame(createGame(cfg));
  const quit = () => setGame(null);

  return (
    <main className="mx-auto max-w-[1200px] p-[18px]">
      {!game ? (
        <Setup cfg={cfg} onChange={setCfg} onStart={start} />
      ) : game.done ? (
        <Results game={game} onRestart={start} onQuit={quit} />
      ) : (
        <GameScreen game={game} setGame={setGame} onQuit={quit} />
      )}
    </main>
  );
}
