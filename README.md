# Draft Auktion (React + TypeScript + Tailwind)

```bash
npm install
npm run dev
```

```
src/
  App.tsx                  vælger skærm: Setup → GameScreen → Results
  lib/game.ts              ren spillogik (ingen React/DOM) – nem at teste
  lib/config.ts            presets/emner (egne billeder: public/items/ + img: '/items/x.jpg')
  lib/types.ts             alle typer
  components/              Stage, PlayerCard, GameScreen, Results, Button, Avatar
  components/setup/        Setup, PlayersEditor, ItemsEditor
  hooks/                   usePersistedConfig (localStorage)
tailwind.config.js         farver og fonte (bg, panel, line, mut, red)
```
Spillerfarven sættes som CSS-variablen `--c` på PlayerCard.
