export type Rarity = "c" | "i" | "m" | "r" | "l" | "v";
export interface Skin {
  id: number;
  weapon: string;
  name: string;
  rarity: Rarity;
  price: number;
  image: string;
} // price в центах
export const RARITY: Record<Rarity, { label: string; color: string }> = {
  c: { label: "Ширпотреб", color: "#b0c3d9" },
  i: { label: "Промышленное", color: "#5e98d9" },
  m: { label: "Армейское", color: "#4b69ff" },
  r: { label: "Запрещённое", color: "#8847ff" },
  l: { label: "Засекреченное", color: "#d32ce6" },
  v: { label: "Тайное", color: "#eb4b4b" },
};
const RAW: [string, string, Rarity, number][] = [
  ["P250", "Sand Dune", "c", 0.5],
  ["MP9", "Storm", "c", 1.2],
  ["SG 553", "Anodized Navy", "i", 3.5],
  ["Glock-18", "Candy Apple", "i", 6],
  ["MAC-10", "Neon Rider", "m", 14],
  ["USP-S", "Cortex", "m", 22],
  ["AK-47", "Redline", "r", 55],
  ["M4A4", "Desert-Strike", "r", 80],
  ["Desert Eagle", "Printstream", "l", 160],
  ["AWP", "Asiimov", "l", 240],
  ["M4A1-S", "Hyper Beast", "l", 310],
  ["AK-47", "Vulcan", "l", 520],
  ["AK-47", "Fire Serpent", "v", 1100],
  ["AWP", "Dragon Lore", "v", 2400],
  ["M4A4", "Howl", "v", 4200],
  ["★ Karambit", "Doppler", "v", 9500],
];
// Картинки лежат в public/skins/, имя файла: оружие-название строчными через дефис
const slug = (w: string, n: string) =>
  `${w} ${n}`.toLowerCase().replace("★", "").trim().replace(/\s+/g, "-");
export const SKINS: Skin[] = RAW.map(([weapon, name, rarity, p], id) => ({
  id,
  weapon,
  name,
  rarity,
  price: Math.round(p * 100),
  image: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/skins/${slug(weapon, name)}.png`,
}));
const RAW_CASES: [string, [number, number][]][] = [
  [
    "Стартовый",
    [
      [0, 30],
      [1, 25],
      [2, 20],
      [3, 15],
      [4, 7],
      [5, 3],
    ],
  ],
  [
    "Классика",
    [
      [4, 30],
      [5, 25],
      [6, 20],
      [7, 13],
      [8, 8],
      [9, 4],
    ],
  ],
  [
    "Элита",
    [
      [8, 35],
      [9, 25],
      [10, 18],
      [11, 12],
      [12, 6],
      [13, 3],
      [14, 1],
    ],
  ],
];
/** Цена кейса = матожидание / 0.92, то есть возврат игроку 92% */
export const CASES = RAW_CASES.map(([name, drops]) => {
  const W = drops.reduce((s, d) => s + d[1], 0),
    ev = drops.reduce((s, [i, w]) => s + w * SKINS[i].price, 0) / W;
  return { name, drops, W, ev, price: Math.round(ev / 0.92) };
});
