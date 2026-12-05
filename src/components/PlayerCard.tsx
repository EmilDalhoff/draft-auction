import { useState } from 'react';
import { Avatar } from './Avatar';
import { bgImage, money, pad2, PLAYER_COLORS } from '../lib/format';
import { bidOptions, canAct, need } from '../lib/game';
import type { Game } from '../lib/types';

interface Props {
  game: Game;
  index: number;
  onBid: (amount: number) => void;
  onPass: () => void;
}

export function PlayerCard({ game, index, onBid, onPass }: Props) {
  const { cfg, round } = game;
  const player = game.players[index];
  const color = PLAYER_COLORS[index % PLAYER_COLORS.length];
  const active = canAct(game, index);
  const options = bidOptions(game, index);

  // Valgt bud i dropdown; falder tilbage til laveste lovlige bud
  const [picked, setPicked] = useState<number>();
  const amount = picked !== undefined && options.includes(picked) ? picked : options[0];

  const status =
    need(game, player) < 1 ? 'Fuld'
    : !round || round.sold ? 'Venter'
    : !round.bid && index === game.opener ? 'Åbner buddet'
    : round.by === index ? 'Fører'
    : round.passed.includes(index) ? 'Pas'
    : active ? 'Kan byde'
    : 'Venter';

  return (
    <div style={{ '--c': color } as React.CSSProperties} className="relative">
      {/* Avatar ligger uden for kortet, så den aldrig bliver dæmpet eller skjult af det */}
      <Avatar
        name={player.name}
        src={player.avatar}
        className="absolute left-1/2 top-[-56px] z-10 h-[128px] w-[128px] -translate-x-1/2 border-4 border-black text-5xl shadow-[0_0_0_3px_var(--c)]"
      />

      <div
        className={`border border-t-[3px] border-t-[var(--c)] px-3.5 pb-3.5 pt-[84px] transition-opacity ${
          active
            ? 'border-[var(--c)] bg-[#241c10] opacity-100 shadow-[0_0_0_1px_var(--c)]'
            : 'border-line bg-[rgba(22,20,20,.96)] opacity-70'
        }`}
      >
        <div className="mb-0.5 flex items-baseline justify-between font-display text-[22px] uppercase">
          <span>{player.name}</span>
          <span>{money(cfg, player.budget)}</span>
        </div>

        <div className="mb-2.5 flex justify-between text-[11px] uppercase tracking-[.08em] text-mut">
          <span>{status}</span>
          <span>{player.picks.length} / {game.per} picks</span>
        </div>

        {Array.from({ length: game.per }, (_, k) => {
          const pick = player.picks[k];
          return (
            <div
              key={k}
              className={`mb-1.5 flex min-h-[30px] items-center gap-2 border border-line bg-bg px-2 py-1.5 text-[11px] tracking-[.06em] ${
                pick ? 'font-extrabold text-txt' : 'text-[#5d5752]'
              }`}
            >
              {pick ? (
                <>
                  {pick.item.img
                    ? <i className="h-[18px] w-6 flex-none bg-[#333] bg-cover bg-center" style={bgImage(pick.item.img)} />
                    : pick.item.emoji}
                  {pick.item.name}
                  <span className="ml-auto">{money(cfg, pick.price)}</span>
                </>
              ) : `${pad2(k + 1)} — tom pick`}
            </div>
          );
        })}

        {!game.done && (
          <div className="mt-2.5 flex gap-1.5">
            <select
              disabled={!options.length}
              value={amount ?? ''}
              onChange={e => setPicked(Number(e.target.value))}
              className="w-[92px] border border-line bg-bg px-1.5 py-2.5 text-base font-extrabold disabled:opacity-30"
            >
              {options.length
                ? options.map(v => <option key={v} value={v}>{money(cfg, v)}</option>)
                : <option>–</option>}
            </select>
            <button
              disabled={!options.length}
              onClick={() => onBid(amount)}
              className="flex-1 bg-[var(--c)] py-2.5 text-xs font-extrabold tracking-[.08em] text-[#111] disabled:opacity-30"
            >
              BYD
            </button>
            <button
              disabled={!options.length || !round?.bid}
              onClick={onPass}
              className="flex-1 py-2.5 text-xs font-extrabold tracking-[.08em] text-mut disabled:opacity-30"
            >
              PAS
            </button>
          </div>
        )}
      </div>
    </div>
  );
}