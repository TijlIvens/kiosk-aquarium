// Seasonal themes: extra decorations, food colours, hats and effects.
// Sprite rows use the characters from PALETTE in ./sprites.

export type ThemeId =
  | "classic"
  | "newyear"
  | "winter"
  | "valentine"
  | "easter"
  | "summer"
  | "halloween"
  | "sinterklaas"
  | "christmas";

export type ThemeChoice = "auto" | ThemeId;

export type DecorDef = {
  /** Each variant is a list of animation frames. Placed items cycle through variants. */
  variants: string[][][] | (() => string[][][]);
  count: number;
  /** Seconds per animation frame. */
  frameTime?: number;
  /** Palette characters that light up at night (e.g. lamps, carved faces). */
  glow?: string;
  /** Column that releases a stream of bubbles (e.g. a bottle neck). */
  bubbles?: number;
};

export type HatDef = {
  rows: string[];
  /** Which fish wear it. */
  who: "all" | "largest";
  /** Horizontal centre of the hat as a fraction of fish width (right-facing). Default: just behind the snout. */
  anchor?: number;
  /** Instead of sitting on the head, put this [x, y] pixel of the hat on the fish's eye. */
  eye?: [number, number];
};

export type ThemeDef = {
  id: ThemeId;
  label: string;
  decor: DecorDef[];
  food?: string[];
  hat?: HatDef;
  /** Falling snowflakes. */
  snow?: boolean;
  /** Falling confetti in these colours. */
  confetti?: string[];
  /** Frozen surface with icicles. */
  ice?: boolean;
  /** White layer on top of the sand. */
  snowySand?: boolean;
  /** Blinking string of lights along the surface. */
  fairyLights?: boolean;
  /** Number of drifting ghosts. */
  ghosts?: number;
  /** Fireworks bursting in the water. */
  fireworks?: boolean;
  /** Fish blow little hearts. */
  hearts?: boolean;
  /** A beach ball bobbing on the surface. */
  beachBall?: boolean;
  /** Stronger light rays. */
  sunny?: boolean;
  /** Colour multiplied over the scene. */
  tint?: string;
};

const recolor = (rows: string[], map: Record<string, string>) =>
  rows.map((row) => row.replace(/./g, (ch) => map[ch] ?? ch));

const PARTY_COLORS = ["#f472b6", "#facc15", "#38bdf8", "#a3e635", "#f8fafc", "#fb923c"];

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

// Hats are drawn for a right-facing fish and mirrored automatically.
const SANTA_HAT = ["w....", ".rr..", ".rrrr", "wwwww"];

// --- New Year --------------------------------------------------------------

const PARTY_HAT = ["..w..", "..H..", ".yyy.", ".HHH.", "yyyyy"];

const CHAMPAGNE = [
  "..A..",
  ".AAA.",
  "..E..",
  "..E..",
  ".EEE.",
  "EEEEE",
  "EAAAE",
  "EAYAE",
  "EAAAE",
  "EEEEE",
  "EEEEE",
  ".EEE.",
];

const DIGITS: Record<string, string[]> = {
  0: ["AAA", "A.A", "A.A", "A.A", "AAA"],
  1: [".A.", "AA.", ".A.", ".A.", "AAA"],
  2: ["AAA", "..A", "AAA", "A..", "AAA"],
  3: ["AAA", "..A", ".AA", "..A", "AAA"],
  4: ["A.A", "A.A", "AAA", "..A", "..A"],
  5: ["AAA", "A..", "AAA", "..A", "AAA"],
  6: ["AAA", "A..", "AAA", "A.A", "AAA"],
  7: ["AAA", "..A", ".A.", ".A.", ".A."],
  8: ["AAA", "A.A", "AAA", "A.A", "AAA"],
  9: ["AAA", "A.A", "AAA", "..A", "AAA"],
};

/** The (upcoming) year in gold digits, on two little posts. */
function yearSign(): string[][][] {
  const now = new Date();
  const year = String(now.getFullYear() + (now.getMonth() === 11 ? 1 : 0));
  const rows = DIGITS[0].map((_, y) => [...year].map((d) => DIGITS[d][y]).join("."));
  const w = rows[0].length;
  const post = ".".repeat(w).split("");
  post[1] = post[w - 2] = "N";
  return [[[...rows, post.join(""), post.join("")]]];
}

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

// --- Valentine -------------------------------------------------------------

const ROSE = [
  ".rRr.",
  "rRrrR",
  "RrRrr",
  ".RrR.",
  "..e..",
  ".ee..",
  "..e..",
  "..ee.",
  "..e..",
  ".ee..",
  "..e..",
  "..e..",
];

const LOVE_LETTER = [
  "iiiiiiii",
  "wiwwwwiw",
  "wwiwwiww",
  "wwwrrwww",
  "wwwwwwww",
  "iiiiiiii",
];

const HEART_CORAL = [
  ".mm...mm.",
  "mmmm.mmmm",
  "mJmmmmmmm",
  "mmmmmmmmm",
  ".mmmmmmm.",
  "..mmmmm..",
  "...mmm...",
  "....M....",
  "...MMM...",
];

export const HEART_SPRITES = [
  ["m.m", "mmm", ".m."],
  ["rr.rr", "rJrrr", ".rrr.", "..r.."],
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

// --- Summer ----------------------------------------------------------------

const SUNGLASSES = ["kkkk", "..kk"];

export const BEACH_BALL = [
  "..rwH..",
  ".rrwHH.",
  "rrrwHHH",
  "wwwwwww",
  "yyywqqq",
  ".yywqq.",
  "..ywq..",
];

const BUCKET_AND_SPADE = [
  ".kkk.....",
  "k...k..N.",
  "rrrrr..N.",
  "HHHHH..N.",
  ".HHH..III",
  ".HHH..III",
  ".HHH...I.",
];

const STARFISH = [
  "...q...",
  "...q...",
  "qqqqqqq",
  ".qqQqq.",
  ".qq.qq.",
  "qq...qq",
];

const SHELL = [".uuu.", "uUuUu", "uUuUu", ".UuU."];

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

// Listed in calendar order; the menu shows them in this order.
export const THEMES: Record<ThemeId, ThemeDef> = {
  classic: { id: "classic", label: "Classic", decor: [] },
  newyear: {
    id: "newyear",
    label: "New Year",
    decor: [
      { variants: [[CHAMPAGNE]], count: 1, bubbles: 2 },
      { variants: yearSign, count: 1, glow: "A" },
    ],
    food: ["#fde047", "#e5e7eb", "#facc15"],
    hat: { rows: PARTY_HAT, who: "all" },
    confetti: PARTY_COLORS,
    fireworks: true,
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
  valentine: {
    id: "valentine",
    label: "Valentine",
    decor: [
      { variants: [[ROSE]], count: 2 },
      { variants: [[HEART_CORAL]], count: 1 },
      { variants: [[LOVE_LETTER]], count: 1 },
    ],
    food: ["#ef4444", "#fb7185", "#f9a8d4"],
    hearts: true,
    tint: "#ffe9f1",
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
  summer: {
    id: "summer",
    label: "Summer",
    decor: [
      { variants: [[BUCKET_AND_SPADE]], count: 1 },
      { variants: [[STARFISH]], count: 2 },
      { variants: [[SHELL]], count: 2 },
    ],
    hat: { rows: SUNGLASSES, who: "all", eye: [2, 0] },
    beachBall: true,
    sunny: true,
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
  const md = (date.getMonth() + 1) * 100 + date.getDate();

  const easter = easterSunday(date.getFullYear());
  const days = (date.getTime() - easter.getTime()) / 86_400_000;
  if (days >= -14 && days < 8) return "easter";

  if (md >= 1231 || md <= 106) return "newyear";
  if (md >= 207 && md <= 214) return "valentine";
  if (md < 301) return "winter";
  if (md >= 621 && md <= 831) return "summer";
  if (md >= 1015 && md <= 1031) return "halloween";
  if (md >= 1111 && md <= 1206) return "sinterklaas";
  if (md >= 1207) return "christmas";
  return "classic";
}

export const resolveTheme = (choice: ThemeChoice, date = new Date()): ThemeId =>
  choice === "auto" ? themeForDate(date) : choice;
