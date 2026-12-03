// Pixel-art sprite data. Each character maps to a colour in PALETTE; "." is transparent.

export const PALETTE: Record<string, string> = {
  k: "#111827",
  w: "#f8fafc",
  o: "#f97316",
  b: "#3b82f6",
  d: "#1e3a8a",
  y: "#facc15",
  a: "#f59e0b",
  p: "#8b5cf6",
  l: "#c4b5fd",
  P: "#4c1d95",
  r: "#ef4444",
  R: "#991b1b",
  c: "#22d3ee",
  g: "#fda4af",
  G: "#e11d48",
  s: "#efdcbf",
  S: "#d9bd94",
  z: "#b8956a",
  D: "#3b2a1a",
  u: "#e9c9a0",
  U: "#a0703c",
  m: "#fb7185",
  M: "#be123c",
  q: "#fb923c",
  Q: "#c2410c",
  v: "#a855f7",
  V: "#6b21a8",
  n: "#d9a066",
  N: "#a16207",
  i: "#cbd5e1",
  I: "#64748b",
  j: "#dbeafe",
  J: "#f9a8d4",
  X: "#a5b4fc",
  x: "#c7d2fe",
  // Theme colours.
  e: "#16a34a",
  E: "#14532d",
  A: "#fde047",
  Y: "#eab308",
  B: "#8b5a2b",
  C: "#5b3a1e",
  H: "#0ea5e9",
  L: "#fde68a",
  Z: "#86efac",
};

export type FishKind =
  | "clown"
  | "tang"
  | "yellow"
  | "tetra"
  | "grouper"
  | "cardinal"
  | "sweeper"
  | "soldier"
  | "puffer";

export type FishDef = {
  /** Number of leftmost columns that make up the tail (animated). */
  tail: number;
  /** Max swim speed in pixels per second. */
  speed: number;
  rows: string[];
};

export const FISH: Record<FishKind, FishDef> = {
  clown: {
    tail: 3,
    speed: 11,
    rows: [
      "....kkk.....",
      "k..owooow...",
      "kk.owooowoo.",
      "kooowooowoko",
      "kk.owooowooo",
      "k..owooow...",
      "....kk......",
    ],
  },
  tang: {
    tail: 3,
    speed: 10,
    rows: [
      "......ddd.....",
      "....ddbbbbd...",
      "yy.dbbbbbbbbd.",
      "yyydbbdddbbbkb",
      "yyydbbbbdddbbb",
      "yy.dbbbbbbbbd.",
      "....ddbbbbd...",
      "......ddd.....",
    ],
  },
  yellow: {
    tail: 2,
    speed: 14,
    rows: ["...yy..", "y.yyyy.", "yyyyyky", "y.ayyy.", "...aa.."],
  },
  tetra: {
    tail: 2,
    speed: 16,
    rows: ["c..cccc.", "ccrrrrkc", "c..rrrr."],
  },
  grouper: {
    tail: 3,
    speed: 5,
    rows: [
      "........PPPP........",
      "......PPppppP.......",
      "P...PPpppppppP......",
      "PP.PpppppppppppP....",
      "PPPppppppppppwkpp...",
      "PPpppplllllllppppp..",
      "PPPpllllllllllllpP..",
      "PP.PllllllllllllP...",
      "P...PPlllllllPP.....",
      "......PPPPPP........",
    ],
  },
  cardinal: {
    tail: 2,
    speed: 12,
    rows: [
      "...q.q...",
      "Q.qqqqqq.",
      "QQqqqqwkq",
      "Q.qqqqqqq",
      "...qqqq..",
    ],
  },
  sweeper: {
    tail: 3,
    speed: 15,
    rows: [
      "....IIIII..",
      "I..IiiiiiI.",
      "IIIiiiiiwki",
      "I..IiiiiiI.",
      "....IIIII..",
    ],
  },
  soldier: {
    tail: 3,
    speed: 7,
    rows: [
      ".....RRRRR...",
      "R...RrrrrrRR.",
      "RR.RrrrrrrkkR",
      "RRRrrrrrrrkwr",
      "RR.RrrrrrrrrR",
      "R...RrrrrrRR.",
      ".....RRRRR...",
    ],
  },
  puffer: {
    tail: 2,
    speed: 6,
    rows: [
      "....nnnn...",
      "N.nnNnnnn..",
      "NNnNnnnwkn.",
      "NNnnnnnnnnn",
      "N.nwwwwwnn.",
      "...nwwwn...",
    ],
  },
};

export const DAY_FISH: [FishKind, number][] = [
  ["clown", 2],
  ["tang", 2],
  ["yellow", 3],
  ["tetra", 4],
  ["grouper", 1],
  ["puffer", 1],
];

export const NIGHT_FISH: [FishKind, number][] = [
  ["cardinal", 4],
  ["sweeper", 5],
  ["soldier", 2],
];

const JELLY_BELL = [
  "....XXX....",
  "..XXjjjXX..",
  ".XjjjjjjjX.",
  ".XjJJjJJjX.",
  "XjjJjjjJjjX",
  "XjjjJjJjjjX",
  "XXXXXXXXXXX",
];

/** Frames: 0 = relaxed, 1 = contracted (pulse), 2 = relaxed with tentacles swayed. */
export const JELLY_FRAMES = [
  [
    ...JELLY_BELL,
    "x.x.jjj.x.x",
    ".x..j.j..x.",
    "x...j.j...x",
    ".x..j.j..x.",
    "....j.j....",
  ],
  [
    "....XXX....",
    "...XjjjX...",
    "..XjjjjjX..",
    "..XjJjJjX..",
    "..XJjjjJX..",
    "..XjJjJjX..",
    "..XXXXXXX..",
    "...x.j.x...",
    "...x.j.x...",
    "..x.j.j.x..",
    "..x.j.j.x..",
    "...x...x...",
  ],
  [
    ...JELLY_BELL,
    "x.x.jjj.x.x",
    "x...j.j...x",
    ".x..j.j..x.",
    "x...j.j...x",
    "...j...j...",
  ],
];

export const CRAB_FRAMES = [
  [
    "....k...k....",
    "rr..r...r..rr",
    "r.rrrrrrrrr.r",
    ".rrrrrrrrrrr.",
    "..rRrrrrrRr..",
    ".r.r.....r.r.",
  ],
  [
    "....k...k....",
    "rr..r...r..rr",
    "r.rrrrrrrrr.r",
    ".rrrrrrrrrrr.",
    "..rRrrrrrRr..",
    "r..r.....r..r",
  ],
];

export const SHRIMP_FRAMES = [
  [
    ".......G..G",
    "...gggg.GG.",
    "..ggGgGggk.",
    ".gGgGgGgggG",
    "gg.G.G.G...",
    "Gg.........",
  ],
  [
    "......G...G",
    "...gggg.GG.",
    "..ggGgGggk.",
    ".gGgGgGgggG",
    "gg..G.G.G..",
    "Gg.........",
  ],
];

const CASTLE_BODY = [
  "........s.s.s.s.s........",
  "........ssssssssS........",
  "........ssssssssS........",
  "........sssszsssS........",
  "........sssszsssS........",
  "s.s.s.s.ssssssssS.s.s.s.s",
  "ssssssS.ssssssssS.ssssssS",
  "ssszssS.ssssssssS.ssszssS",
  "ssszssSsssssssssSsssszssS",
  "ssssssSsssssssssSsssssssS",
  "sSssssSssssSssssSssSsssSS",
  "ssssssSsssssssssSsssssssS",
  "ssssssSssssDDDssSsssssssS",
  "ssssSsSsssDDDDDsSsssSsssS",
  "ssssssSsssDDDDDsSsssssssS",
  "ssssssSsssDDDDDsSsssssssS",
  "zzzzzzzzzzDDDDDzzzzzzzzzz",
];

/** Castle with a flag waving between two frames. */
export const CASTLE_FRAMES = [
  [
    "............krrr.........",
    "............krr..........",
    "............k............",
    ...CASTLE_BODY,
  ],
  [
    "............krr..........",
    "............krrr.........",
    "............k............",
    ...CASTLE_BODY,
  ],
];

/** Column of the castle door centre, relative to the castle's x. */
export const CASTLE_DOOR_X = 12;

const HERMIT = [
  "..uuuu....",
  ".uUUUuu...",
  "uUuuuUu.k.",
  "uUuUuUu.o.",
  "uuUUuUuooo",
  ".uuuuuuoo.",
  "..o.o.o...",
];

/** Frames: 0/1 = walking, 2 = hidden in shell. */
export const HERMIT_FRAMES = [
  HERMIT,
  [...HERMIT.slice(0, -1), "...o.o.o.."],
  HERMIT.map((row) => row.replace(/[ok]/g, ".")),
];

export const CORALS: Record<string, string[]> = {
  branch: [
    ".g.....g...",
    ".m..g..m.g.",
    "mm..m.mm.m.",
    ".m.mm.m..m.",
    ".mmm..m.mm.",
    "..m...mmm..",
    "..mm..m....",
    "...mmmm....",
    "....MM.....",
    "...MMMM....",
  ],
  tube: [
    ".a...a...",
    ".q.a.q.a.",
    ".q.q.q.q.",
    "qq.q.qqq.",
    ".qqq.q.q.",
    "..qqqqqq.",
    "...QQQQ..",
    "..QQQQQQ.",
  ],
  fan: [
    "....v.v.v....",
    "..v.vvvvv.v..",
    ".vvvv.v.vvvv.",
    "v.v.vvvvv.v.v",
    "vvvv.v.v.vvvv",
    ".v.vvvvvvv.v.",
    ".vvv.v.v.vvv.",
    "...vvvvvvv...",
    ".....VVV.....",
    "......V......",
    ".....VVV.....",
  ],
  brain: [
    "...nnnn...",
    ".nnNnnNnn.",
    "nNnnNNnnNn",
    "nnNnnnnNnn",
    "NNNNNNNNNN",
  ],
};

export type Sprite = {
  w: number;
  h: number;
  right: HTMLCanvasElement[];
  left: HTMLCanvasElement[];
};

function renderRows(rows: string[]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = rows[0].length;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      const color = PALETTE[ch];
      if (color) {
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
  return canvas;
}

/** Build right- and left-facing canvases for each animation frame. */
export function buildSprite(frames: string[][]): Sprite {
  return {
    w: frames[0][0].length,
    h: frames[0].length,
    right: frames.map(renderRows),
    left: frames.map((rows) =>
      renderRows(rows.map((row) => [...row].reverse().join(""))),
    ),
  };
}

/** Second swim frame: shift the tail columns up by one row to make it flick. */
export function tailFlickFrame(rows: string[], tail: number): string[] {
  return rows.map(
    (row, i) =>
      (rows[i + 1] ?? ".".repeat(row.length)).slice(0, tail) + row.slice(tail),
  );
}

// --- Interactive props -----------------------------------------------------

/** The pufferfish blown up after being poked. */
export const PUFFER_INFLATED = [
  ".....N.N....",
  "...nnnnnnn..",
  "..nnNnnNnnn.",
  "NnnnnnnnnwkN",
  "NNnnNnnnnnn.",
  "NNnwwwwwwnnN",
  "N.nwwwwwwnn.",
  "..nnwwwwnn..",
  "...nnnnnn...",
  ".....N.N....",
];

/** Crab with its claws raised, when poked. */
export const CRAB_SNAP = [
  "r.r.k...k.r.r",
  ".r..r...r..r.",
  ".rrrrrrrrrrr.",
  "..rrrrrrrrr..",
  "..rRrrrrrRr..",
  ".r.r.....r.r.",
];

export const CHEST_CLOSED = [
  ".CCCCCCCCCC.",
  "CBBBBBBBBBBC",
  "CBBBBBBBBBBC",
  "YYYYYAAYYYYY",
  "CBBBBAABBBBC",
  "CBBBBBBBBBBC",
  "CBBBBBBBBBBC",
  "CCCCCCCCCCCC",
];

export const CHEST_OPEN = [
  ".CCCCCCCCCC.",
  "CBBBBBBBBBBC",
  "CBBBBBBBBBBC",
  "YYYYYYYYYYYY",
  "C.A.AA.A.A.C",
  "YAAYAAAYAAAY",
  "CBBBBAABBBBC",
  "CBBBBBBBBBBC",
  "CBBBBBBBBBBC",
  "CCCCCCCCCCCC",
];

export const CLAM_CLOSED = ["..PXXXP..", ".PXXXXXP.", "PXXXXXXXP", "PPPPPPPPP"];

export const CLAM_OPEN = [
  "PPXXXP...",
  "PXXXXXP..",
  ".PPPPPPP.",
  "..J.w.J..",
  "PJJJJJJJP",
  "PXXXXXXXP",
  "PPPPPPPPP",
];

/** Pearl position inside CLAM_OPEN. */
export const PEARL = { x: 4, y: 3 };
