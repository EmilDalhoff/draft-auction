import { useState } from 'react';
import { Button } from '../Button';
import { autoCrop, ImageCropper } from '../ImageCropper';
import { Card, inputCls } from './ui';
import { itemImage } from '../../lib/format';
import { getGroups, setGroups, uid } from '../../lib/groups';
import type { Config, Group, Item } from '../../lib/types';

interface Props { cfg: Config; onChange: (c: Config) => void }

// 16:9 matcher auktionsbilledet, så det der gemmes er det der vises
const ASPECT = 16 / 9;
const OUT_WIDTH = 800;
const baseName = (f: File) => f.name.replace(/\.[^.]+$/, '');

export function ItemsEditor({ cfg, onChange }: Props) {
  const groups = getGroups(cfg);
  const [sel, setSel] = useState<string | undefined>(groups[0]?.id); // gruppen du redigerer
  const [combine, setCombine] = useState(groups.filter(g => g.active).length > 1);
  const [queue, setQueue] = useState<File[]>([]);          // upload-kø der skal beskæres
  const [adjust, setAdjust] = useState<number | null>(null); // item der justeres igen
  const group = groups.find(g => g.id === sel) ?? groups[0];
  const active = groups.filter(g => g.active);

  const save = (next: Group[]) => onChange(setGroups(cfg, next));
  const patchGroup = (patch: Partial<Group>) =>
    save(groups.map(g => (g.id === group.id ? { ...g, ...patch } : g)));
  const setItem = (i: number, patch: Partial<Item>) =>
    patchGroup({ items: group.items.map((it, k) => (k === i ? { ...it, ...patch } : it)) });

  // Normalt kan kun én gruppe være med i draften; "Kombinér" tillader flere
  const toggleActive = (id: string, checked: boolean) =>
    save(groups.map(g => (combine ? (g.id === id ? { ...g, active: checked } : g) : { ...g, active: g.id === id })));

  function toggleCombine(on: boolean) {
    setCombine(on);
    if (!on) {
      const first = active[0];
      save(groups.map(g => ({ ...g, active: g === first })));
    }
  }

  function addGroup() {
    const g: Group = { id: uid(), name: `Gruppe ${groups.length + 1}`, active: active.length === 0, items: [] };
    save([...groups, g]);
    setSel(g.id);
  }

  async function autoRest() {
    const added: Item[] = [];
    for (const f of queue) added.push({ name: baseName(f), img: await autoCrop(f, ASPECT, OUT_WIDTH) });
    patchGroup({ items: [...group.items, ...added] });
    setQueue([]);
  }

  return (
    <Card title="Items">
      {/* Grupper: cirklen/hakket = bruges i draften, klik på navnet = rediger */}
      <div className="mb-3 flex flex-wrap gap-2">
        {groups.map(g => (
          <div
            key={g.id}
            className={`flex items-center gap-2 border px-3 py-2 ${g.id === group?.id ? 'border-white' : 'border-line'}`}
          >
            <input
              type={combine ? 'checkbox' : 'radio'} name="draft-group" checked={g.active}
              title="Brug i draften" onChange={e => toggleActive(g.id, e.target.checked)}
            />
            <button onClick={() => setSel(g.id)} className="text-xs font-extrabold uppercase tracking-[.08em]">
              {g.name} ({g.items.length})
            </button>
            {g.active && <span className="text-[10px] font-extrabold tracking-[.15em] text-red">I DRAFT</span>}
          </div>
        ))}
        <Button onClick={addGroup}>+ Ny gruppe</Button>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs uppercase tracking-[.12em] text-mut">
        <span>
          Draften bruger: {active.map(g => g.name).join(' + ') || 'ingen gruppe valgt'} · {cfg.items.length} items
        </span>
        <label className="flex cursor-pointer flex-row items-center gap-2">
          <input type="checkbox" checked={combine} onChange={e => toggleCombine(e.target.checked)} />
          Kombinér flere grupper
        </label>
      </div>

      {group && (
        <>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <input className={`${inputCls} w-56`} value={group.name} onChange={e => patchGroup({ name: e.target.value })} />
            <label className="cursor-pointer border border-white px-3.5 py-2.5 text-xs font-extrabold uppercase tracking-[.08em] hover:bg-white hover:text-black">
              Upload billeder
              <input
                type="file" accept="image/*" multiple hidden
                onChange={e => {
                  setQueue(Array.from(e.target.files ?? []));
                  e.target.value = '';
                }}
              />
            </label>
            <Button onClick={() => patchGroup({ items: [...group.items, { name: 'Nyt item' }] })}>
              + Tekst-item
            </Button>
            <Button
              className="ml-auto"
              onClick={() => {
                if (!confirm(`Slet gruppen "${group.name}" og alle dens items?`)) return;
                save(groups.filter(g => g.id !== group.id));
                setSel(undefined);
              }}
            >
              Slet gruppe
            </Button>
          </div>

          <div className="grid gap-2.5 [grid-template-columns:repeat(auto-fill,minmax(170px,1fr))]">
            {group.items.map((it, i) => (
              <div key={i} className="border border-line bg-bg">
                <div
                  className="grid aspect-video place-items-center bg-[#221e1e] bg-cover bg-center text-[40px]"
                  style={itemImage(it)}
                >
                  {it.img ? null : it.emoji || (
                    <span className="line-clamp-3 px-2 text-center font-display text-lg uppercase leading-tight">
                      {it.text || it.name}
                    </span>
                  )}
                </div>
                <input
                  className={`${inputCls} w-full border-0 border-t`}
                  value={it.name}
                  onChange={e => setItem(i, { name: e.target.value })}
                />
                {!it.img && (
                  <div className="flex border-t border-line">
                    <input
                      className={`${inputCls} w-12 border-0 text-center`} placeholder="😀" title="Emoji (valgfri)"
                      value={it.emoji ?? ''} onChange={e => setItem(i, { emoji: e.target.value })}
                    />
                    <input
                      className={`${inputCls} min-w-0 flex-1 border-0 border-l border-line`} placeholder="Tekst (vises stort)"
                      value={it.text ?? ''} onChange={e => setItem(i, { text: e.target.value })}
                    />
                  </div>
                )}
                <div className="flex">
                  {it.img && (
                    <button className="flex-1 bg-[#221e1e] py-1 text-txt" onClick={() => setAdjust(i)}>Justér</button>
                  )}
                  <button
                    className="flex-1 bg-[#221e1e] py-1 text-mut"
                    onClick={() => patchGroup({ items: group.items.filter((_, k) => k !== i) })}
                  >
                    Fjern
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Beskær uploadede billeder ét ad gangen */}
          {queue.length > 0 && (
            <ImageCropper
              key={queue.length}
              source={queue[0]} aspect={ASPECT} outWidth={OUT_WIDTH}
              title={queue[0].name}
              progress={queue.length > 1 ? `${queue.length} billeder tilbage` : undefined}
              cancelLabel="Spring over"
              onCancel={() => setQueue(q => q.slice(1))}
              onDone={url => {
                patchGroup({ items: [...group.items, { name: baseName(queue[0]), img: url }] });
                setQueue(q => q.slice(1));
              }}
              extra={queue.length > 1 && <Button onClick={autoRest}>Auto-beskær alle ({queue.length})</Button>}
            />
          )}

          {/* Justér et eksisterende billede */}
          {adjust !== null && group.items[adjust]?.img && (
            <ImageCropper
              key={`adj${adjust}`}
              source={group.items[adjust].img!} aspect={ASPECT} outWidth={OUT_WIDTH}
              title={group.items[adjust].name}
              onCancel={() => setAdjust(null)}
              onDone={url => {
                setItem(adjust, { img: url, focus: undefined });
                setAdjust(null);
              }}
            />
          )}
        </>
      )}
    </Card>
  );
}