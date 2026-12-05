import type { Config } from './types';

const names = ['Tobi', 'Vikk', 'Simon', 'Harry'].map(name => ({ name }));

// Egne billeder: læg dem i public/items/ og skriv img: '/items/navn.jpg'
export const PRESETS: Record<string, Config> = {
  hus: {
    title: 'Dream House Draft', currency: '$', budget: 20, minBid: 1, players: names,
    items: [['Spillerum', '🎱'], ['Køkken', '🍳'], ['Pool', '🏊'], ['Biograf', '🎬'],
            ['Vinkælder', '🍷'], ['Have', '🌳'], ['Supercar', '🏎️'], ['Spa', '🧖']]
      .map(([name, emoji]) => ({ name, emoji })),
  },
  drink: {
    title: 'Julefrokost Drink Draft', currency: 'kr', budget: 100, minBid: 5, players: names,
    items: [['Vodka', '🍸'], ['Gin', '🌿'], ['Rom', '🥃'], ['Tonic', '🫧'],
            ['Cola', '🥤'], ['Appelsinjuice', '🍊'], ['Lime', '🍋'], ['Isterninger', '🧊']]
      .map(([name, emoji]) => ({ name, emoji })),
  },
};
