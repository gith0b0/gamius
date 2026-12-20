// id совпадает с именем папки в games и остаётся стабильным при переименовании игры.
const games = [
  {
    id: "between-us",
    title: "Между нами",
    genre: "Кооператив · 5 уровней",
    description:
      "Натяните светящуюся нить между героями, зажгите кристаллы и одолейте собственное эхо.",
    controls: ["W A S D + Q", "← ↑ ↓ → + Enter"],
  },
];
if (typeof module !== "undefined") module.exports = games;
