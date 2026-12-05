import { Button } from '../Button';
import { ItemsEditor } from './ItemsEditor';
import { PlayersEditor } from './PlayersEditor';
import { Card, Field, inputCls } from './ui';
import { PRESETS } from '../../lib/config';
import { applyPreset } from '../../lib/groups';
import { money } from '../../lib/format';
import type { Config } from '../../lib/types';

interface Props { cfg: Config; onChange: (c: Config) => void; onStart: () => void }

export function Setup({ cfg, onChange, onStart }: Props) {
  const n = cfg.players.length;
  const per = Math.floor(cfg.items.length / n);
  const tooFewItems = per < 1;
  const tooLowBudget = !tooFewItems && cfg.budget < per * cfg.minBid;
  const valid = n >= 2 && !tooFewItems && !tooLowBudget;
  const num = (v: string) => Math.max(1, Number(v) || 1);

  return (
    <>
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl uppercase">Draft Auktion</h1>
        <div className="flex flex-wrap gap-2">
          {Object.entries(PRESETS).map(([key, p]) => (
            // Preset tilføjes som en gruppe; dine egne grupper og spillere beholdes
            <Button key={key} onClick={() => onChange(applyPreset(cfg, p))}>
              {p.title}
            </Button>
          ))}
        </div>
      </div>

      <Card title="Spil">
        <div className="flex flex-wrap items-end gap-2.5">
          <Field label="Titel">
            <input className={inputCls} value={cfg.title} onChange={e => onChange({ ...cfg, title: e.target.value })} />
          </Field>
          <Field label="Valuta">
            <input className={`${inputCls} w-20`} value={cfg.currency} onChange={e => onChange({ ...cfg, currency: e.target.value })} />
          </Field>
          <Field label="Budget pr. spiller">
            <input type="number" min={1} className={inputCls} value={cfg.budget} onChange={e => onChange({ ...cfg, budget: num(e.target.value) })} />
          </Field>
          <Field label="Mindste bud">
            <input type="number" min={1} className={inputCls} value={cfg.minBid} onChange={e => onChange({ ...cfg, minBid: num(e.target.value) })} />
          </Field>
        </div>
      </Card>

      <PlayersEditor cfg={cfg} onChange={onChange} />
      <ItemsEditor cfg={cfg} onChange={onChange} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        {tooFewItems ? (
          <span className="text-[#ff8a80]">Du skal have mindst lige så mange items som spillere.</span>
        ) : tooLowBudget ? (
          <span className="text-[#ff8a80]">Budgettet er for lavt til {per} picks á minimum {money(cfg, cfg.minBid)}.</span>
        ) : (
          <span className="text-[#9fe0a8]">
            {cfg.items.length} items · {n} spillere → {per} picks hver
            {cfg.items.length % n ? ` (${cfg.items.length - n * per} item(s) bruges ikke)` : ''}
          </span>
        )}
        <Button variant="red" disabled={!valid} onClick={onStart}>Start draft</Button>
      </div>
    </>
  );
}