import { useState } from 'react';
import { Avatar } from '../Avatar';
import { ImageCropper } from '../ImageCropper';
import { Button } from '../Button';
import { Card, inputCls } from './ui';
import type { Config } from '../../lib/types';

interface Props { cfg: Config; onChange: (c: Config) => void }

export function PlayersEditor({ cfg, onChange }: Props) {
  // Filen der er ved at blive beskåret, og hvilken spiller den hører til
  const [crop, setCrop] = useState<{ file: File; index: number }>();

  const setPlayer = (i: number, patch: Partial<Config['players'][number]>) =>
    onChange({ ...cfg, players: cfg.players.map((p, k) => (k === i ? { ...p, ...patch } : p)) });

  return (
    <Card title="Spillere">
      {cfg.players.map((p, i) => (
        <div key={i} className="mb-2 flex items-center gap-2">
          <label className="cursor-pointer">
            <Avatar name={p.name} src={p.avatar} className="h-10 w-10 flex-none border-2 border-line" />
            <input
              type="file" accept="image/*" hidden
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) setCrop({ file, index: i });
                e.target.value = ''; // så samme fil kan vælges igen
              }}
            />
          </label>
          <input className={`${inputCls} flex-1`} value={p.name} onChange={e => setPlayer(i, { name: e.target.value })} />
          {p.avatar && <Button onClick={() => setPlayer(i, { avatar: undefined })}>Fjern foto</Button>}
          <Button onClick={() => onChange({ ...cfg, players: cfg.players.filter((_, k) => k !== i) })}>Fjern</Button>
        </div>
      ))}
      {cfg.players.length < 6 && (
        <Button onClick={() => onChange({ ...cfg, players: [...cfg.players, { name: `Spiller ${cfg.players.length + 1}` }] })}>
          + Spiller
        </Button>
      )}
      <p className="mt-3 text-xs uppercase tracking-[.12em] text-mut">
        Klik på cirklen for at vælge et billede og placere ansigtet.
      </p>

      {crop && (
        <ImageCropper
          source={crop.file} round aspect={1} outWidth={320}
          onCancel={() => setCrop(undefined)}
          onDone={url => {
            setPlayer(crop.index, { avatar: url });
            setCrop(undefined);
          }}
        />
      )}
    </Card>
  );
}