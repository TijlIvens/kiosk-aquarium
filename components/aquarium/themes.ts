// Seasonal themes: extra decorations, food colours, hats and effects.
// Sprite rows use the characters from PALETTE in ./sprites.

export type ThemeId =
  | "classic"
  | "christmas"
  | "winter"
  | "sinterklaas"
  | "easter"
  | "halloween";

export type ThemeChoice = "auto" | ThemeId;

export type DecorDef = {
  /** Each variant is a list of animation frames. Placed items cycle through variants. */
  variants: string[][][];
  count: number;
  /** Seconds per animation frame. */
  frameTime?: number;
  /** Palette characters that light up at night (e.g. lamps, carved faces). */
  glow?: string;
};

export type HatDef = {
  rows: string[];
  /** Which fish wear it. */
  who: "all" | "largest";
  /** Horizontal centre of the hat as a fraction of fish width (right-facing). Default: just behind the snout. */
  anchor?: number;
};

export type ThemeDef = {
  id: ThemeId;
  label: string;
  decor: DecorDef[];
  food?: string[];
  hat?: HatDef;
  /** Falling snowflakes. */
  snow?: boolean;
  /** Frozen surface with icicles. */
  ice?: boolean;
  /** White layer on top of the sand. */
  snowySand?: boolean;
  /** Blinking string of lights along the surface. */
  fairyLights?: boolean;
  /** Number of drifting ghosts. */
  ghosts?: number;
  /** Colour multiplied over the scene. */
  tint?: string;
};

const recolor = (rows: string[], map: Record<string, string>) =>
  rows.map((row) => row.replace(/./g, (ch) => map[ch] ?? ch));

// --- Christmas -------------------------------------------------------------

// 1/2/3 are light bulbs, recoloured per frame so the lights twinkle.
const TREE = [
  ".....A.....",
  "....AAA....",
  ".....A.....",
  "....eeE....",
  "...e1eeE...",
  "....e2E....",
  "...ee3eE...",
  "..e2eee1E..",
  "...eeeeE...",
  "..eee1eeE..",
  ".e3eeee2eE.",
  "..eeeeeeE..",
  ".eeee2eeeE.",
  "e1eee3eee2E",
  "....BBB....",
  "....BBB....",
];

const TREE_FRAMES = [
  recolor(TREE, { 1: "r", 2: "y", 3: "H" }),
  recolor(TREE, { 1: "y", 2: "H", 3: "r" }),
  recolor(TREE, { 1: "H", 2: "r", 3: "y" }),
];

const PRESENT = [
  "..A.A..",
  "...A...",
  "rrrArrR",
  "rrrArrR",
  "AAAAAAA",
  "rrrArrR",
  "RRRARRR",
];

const PRESENTS = [
  [PRESENT],
  [recolor(PRESENT, { r: "H", R: "d" })],
  [recolor(PRESENT, { r: "e", R: "E", A: "w" })],
];

// Hat flops backwards; drawn for a right-facing fish and mirrored automatically.
const SANTA_HAT = ["w....", ".rr..", ".rrrr", "wwwww"];

// --- Winter ----------------------------------------------------------------

const SNOWMAN = [
  "...kkk...",
  "...kkk...",
  "..kkkkk..",
  "...www...",
  "..wkwkw..",
  "..wwwoo..",
  "...www...",
  "..rrrrr..",
  ".wwwkwwi.",
  ".wwwwwwi.",
  "wwwwkwwii",
  "wwwwwwwii",
  ".wwwwwii.",
];

// --- Sinterklaas -----------------------------------------------------------

const MITRE = ["..r..", ".rYr.", "rrYrr", "rYYYr", "rrYrr", "YYYYY"];

const STAFF = [
  ".AY.",
  "Y..Y",
  "Y..Y",
  ".Y.Y",
  "...Y",
  "...Y",
  "...A",
  "...Y",
  "...Y",
  "...Y",
  "...Y",
  "...A",
  "...Y",
  "...Y",
  "...Y",
  "...N",
];

const SHOE = [
  "......ee.",
  ".......o.",
  "....BBBoB",
  "..BBBBBBB",
  "BBBBBBBBC",
  ".CCCCCCC.",
];

const CHOCOLATE_S = [
  ".BBBB.",
  "BB..BC",
  "BB....",
  ".BBBB.",
  "....BB",
  "CB..BB",
  ".CBBC.",
];

// --- Easter ----------------------------------------------------------------

const EGG = [".11.", "1221", "1111", "2112", ".11."];
const EGGS = [
  ["J", "w"],
  ["Z", "y"],
  ["X", "j"],
  ["y", "J"],
  ["q", "y"],
].map(([a, b]) => [recolor(EGG, { 1: a, 2: b })]);

const CHOCOLATE_BUNNY = [
  "....B.B..",
  "....B.B..",
  "....BBB..",
  "...BBkBB.",
  "...BBBBBw",
  ".BBBBBBB.",
  "BBBBBBBB.",
  "BBBBBBBB.",
  "wBBBBBBB.",
  ".CCCCCCC.",
];

const BUNNY_EARS = ["ww.ww", "Jw.Jw", "Jw.Jw", ".w..w"];

// --- Halloween -------------------------------------------------------------

const PUMPKIN = [
  "....e....",
  ".QoQeQoQ.",
  "QoLoQoLoQ",
  "QoooQoooQ",
  "QoLLLLLoQ",
  "QooLoLooQ",
  ".QQQQQQQ.",
];

const PUMPKIN_FRAMES = [PUMPKIN, recolor(PUMPKIN, { L: "y" })];

export const GHOST_FRAMES = [
  [
    "..www..",
    ".wwwww.",
    "wwkwkww",
    "wwwwwww",
    "wwwkwww",
    "wwwwwww",
    "w.ww.ww",
  ],
  [
    "..www..",
    ".wwwww.",
    "wwkwkww",
    "wwwwwww",
    "wwwkwww",
    "wwwwwww",
    "ww.ww.w",
  ],
];

// ---------------------------------------------------------------------------

export const THEMES: Record<ThemeId, ThemeDef> = {
  classic: { id: "classic", label: "Classic", decor: [] },
  christmas: {
    id: "christmas",
    label: "Christmas",
    decor: [
      { variants: [TREE_FRAMES], count: 1, frameTime: 0.6, glow: "ryHA" },
      { variants: PRESENTS, count: 3 },
    ],
    food: ["#ef4444", "#22c55e", "#f8fafc"],
    hat: { rows: SANTA_HAT, who: "all" },
    snow: true,
    fairyLights: true,
  },
  winter: {
    id: "winter",
    label: "Winter",
    decor: [{ variants: [[SNOWMAN]], count: 1 }],
    snow: true,
    ice: true,
    snowySand: true,
    tint: "#e3eeff",
  },
  sinterklaas: {
    id: "sinterklaas",
    label: "Sinterklaas",
    decor: [
      { variants: [[STAFF]], count: 1 },
      { variants: [[SHOE]], count: 2 },
      { variants: [[CHOCOLATE_S]], count: 1 },
      { variants: [PRESENTS[0]], count: 1 },
    ],
    // Pepernoten.
    food: ["#92400e", "#b45309", "#78350f"],
    hat: { rows: MITRE, who: "largest", anchor: 0.55 },
  },
  easter: {
    id: "easter",
    label: "Easter",
    decor: [
      { variants: EGGS, count: 5 },
      { variants: [[CHOCOLATE_BUNNY]], count: 1 },
    ],
    food: ["#f9a8d4", "#86efac", "#a5b4fc", "#fde047"],
    hat: { rows: BUNNY_EARS, who: "all" },
  },
  halloween: {
    id: "halloween",
    label: "Halloween",
    decor: [{ variants: [PUMPKIN_FRAMES], count: 3, frameTime: 0.2, glow: "Ly" }],
    // Candy corn.
    food: ["#f97316", "#facc15", "#fff7ed"],
    ghosts: 2,
    tint: "#d6c2ee",
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const isThemeChoice = (v: unknown): v is ThemeChoice =>
  v === "auto" || (typeof v === "string" && v in THEMES);

/** Easter Sunday (Gregorian), via the anonymous Gregorian algorithm. */
function easterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** The seasonal theme for a date. */
export function themeForDate(date: Date): ThemeId {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const md = month * 100 + day;

  const easter = easterSunday(date.getFullYear());
  const days = (date.getTime() - easter.getTime()) / 86_400_000;
  if (days >= -14 && days < 8) return "easter";

  if (md >= 1015 && md <= 1031) return "halloween";
  if (md >= 1111 && md <= 1206) return "sinterklaas";
  if (md >= 1207 || md <= 106) return "christmas";
  if (md <= 228) return "winter";
  return "classic";
}

export const resolveTheme = (choice: ThemeChoice, date = new Date()): ThemeId =>
  choice === "auto" ? themeForDate(date) : choice;
