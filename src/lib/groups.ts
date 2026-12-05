import type { Config, Group } from './types';

export const uid = () => Math.random().toString(36).slice(2, 9);

/** Gamle gemte opsætninger uden grupper får deres items samlet i én gruppe. */
export function getGroups(cfg: Config): Group[] {
  return cfg.groups ?? [{ id: 'standard', name: 'Standard', active: true, items: cfg.items }];
}

export const activeItems = (groups: Group[]) => groups.filter(g => g.active).flatMap(g => g.items);

/** Gem grupper og hold cfg.items i sync, så resten af appen ikke skal ændres. */
export function setGroups(cfg: Config, groups: Group[]): Config {
  return { ...cfg, groups, items: activeItems(groups) };
}

/** Preset ændrer titel/penge og tilføjer sine items som en gruppe (dine egne grupper beholdes). */
export function applyPreset(cfg: Config, preset: Config): Config {
  const groups = getGroups(cfg).map(g => ({ ...g, active: false }));
  const existing = groups.find(g => g.name === preset.title);
  if (existing) existing.active = true;
  else groups.push({ id: uid(), name: preset.title, active: true, items: structuredClone(preset.items) });
  const { title, currency, budget, minBid } = preset;
  return setGroups({ ...cfg, title, currency, budget, minBid }, groups);
}