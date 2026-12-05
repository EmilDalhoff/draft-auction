import { Avatar } from './Avatar';
import { itemImage, money, PLAYER_COLORS } from '../lib/format';
import type { Game } from '../lib/types';

/** Ét spillerkort på slutskærmen: restbudget, alle køb med billede og pris, avatar nederst. */
export function ResultCard({ game, index }: { game: Game; index: number }) {
  const { cfg } = game;
  const player = game.players[index];
  const color = PLAYER_COLORS[index % PLAYER_COLORS.length];

  return (
    <div
      style={{ '--c': color } as React.CSSProperties}
      className="flex flex-col border border-line border-t-[3px] border-t-[var(--c)] bg-panel p-3.5"
    >
      <div className="flex items-baseline justify-between font-display text-2xl uppercase">
        <span>{player.name}</span>
        <span>{money(cfg, player.budget)}</span>
      </div>

      <div className="mb-3.5 mt-2.5 flex justify-between text-[11px] font-extrabold uppercase tracking-[.08em] text-mut">
        <span>Resterende budget</span>
        <span>{player.picks.length} / {game.per} picks</span>
      </div>

      <div className="space-y-2">
        {player.picks.map((pick, k) => (
          <div key={k} className="flex items-center gap-3 border border-line bg-bg p-1.5 text-xs uppercase">
            {(pick.item.img || pick.item.emoji) && (
              <div
                className="grid h-[58px] w-[82px] flex-none place-items-center bg-[#221e1e] bg-cover bg-center text-3xl"
                style={itemImage(pick.item)}
              >
                {pick.item.img ? null : pick.item.emoji}
              </div>
            )}
            <span className="font-semibold">{pick.item.name}</span>
            <span className="ml-auto pr-1 font-extrabold">{money(cfg, pick.price)}</span>
          </div>
        ))}
      </div>

      <Avatar
        name={player.name}
        src={player.avatar}
        className="mx-auto mt-6 h-[150px] w-[150px] border-4 border-black text-6xl shadow-[0_0_0_2px_var(--c)]"
      />
    </div>
  );
}