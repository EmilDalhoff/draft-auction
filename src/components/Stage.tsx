import { Button } from './Button';
import { itemImage, money } from '../lib/format';
import type { Game } from '../lib/types';

export function Stage({ game, onNext }: { game: Game; onNext: () => void }) {
  const { cfg } = game;
  const round = game.round!;
  const item = round.item;
  const leader = round.by >= 0 ? game.players[round.by] : null;
  const opener = game.players[game.opener];

  const say = round.sold
    ? `${leader!.name} vinder for ${money(cfg, round.bid)}`
    : !round.bid
    ? `${opener.name} skal åbne med mindst ${money(cfg, cfg.minBid)}`
    : 'Frit slag — byd over eller pas';

  return (
    <div className="grid min-h-[340px] border border-line bg-panel md:grid-cols-[1.1fr_1fr]">
      <div
        className="grid min-h-[240px] place-items-center bg-[#221e1e] bg-cover bg-center text-[120px]"
        style={itemImage(item)}
      >
        {item.img ? null : item.text ? (
          <p className="max-w-[85%] px-6 text-center font-display text-[clamp(28px,4vw,52px)] uppercase leading-tight">
            {item.text}
          </p>
        ) : item.emoji ? (
          item.emoji
        ) : (
          <span className="px-6 text-center font-display text-[clamp(40px,7vw,96px)] uppercase leading-none text-[#3a3535]">
            {item.name}
          </span>
        )}
      </div>

      <div className="flex flex-col justify-center gap-2.5 px-8 pb-[70px] pt-7">
        <div className="text-xs font-extrabold tracking-[.2em] text-red">
          {round.sold ? 'SOLGT' : 'PÅ BLOKKEN'}
        </div>
        <h2 className="font-display text-[clamp(34px,5vw,58px)] uppercase leading-none">{item.name}</h2>

        <div className="flex items-center gap-4">
          <div className="font-display text-[clamp(54px,8vw,92px)] leading-none text-red">
            {money(cfg, round.bid || cfg.minBid)}
          </div>
          <div>
            <small className="block text-[11px] tracking-[.1em] text-mut">
              {round.bid ? 'HØJESTE BUD' : 'ÅBNINGSPRIS'}
            </small>
            <b className="text-base uppercase">{leader ? leader.name : 'INGEN BUD ENDNU'}</b>
          </div>
        </div>

        <div className="font-extrabold uppercase tracking-[.04em]">{say}</div>

        {round.sold && (
          <div>
            <Button variant="red" onClick={onNext}>
              {game.idx >= game.queue.length ? 'Se resultat' : 'Næste item'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}