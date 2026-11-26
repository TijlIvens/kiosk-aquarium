import {
  CASTLE_DOOR_X,
  CASTLE_FRAMES,
  CORALS,
  CRAB_FRAMES,
  DAY_FISH,
  FISH,
  HERMIT_FRAMES,
  JELLY_FRAMES,
  NIGHT_FISH,
  SHRIMP_FRAMES,
  buildSprite,
  tailFlickFrame,
  type FishKind,
  type Sprite,
} from "./sprites";
import { GHOST_FRAMES, THEMES, type ThemeDef, type ThemeId } from "./themes";

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const GLOW = "#5eead4";
const WATER = ["#2a8bc4", "#2379b0", "#1c679b", "#165686", "#114570", "#0d365c"];
const SAND = ["#e8d4b8", "#dcbf9f"];
const SAND_LINE = "#f5e6d0";
const SAND_SPECK = "#c9a77f";
const GRASS_COLORS = ["#65a30d", "#4d7c0f", "#84cc16", "#3f6212"];
const FOOD_COLORS = ["#b45309", "#d97706"];
const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];
const TOP = 4;
const MAX_FOOD = 40;

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type Dir = 1 | -1;

type Food = {
  x: number;
  y: number;
  vy: number;
  phase: number;
  eaten: boolean;
  age: number;
  landed: boolean;
};

type Bubble = { x: number; y: number; vy: number; phase: number; size: 1 | 2 };

type Fish = {
  kind: FishKind;
  sprite: Sprite;
  x: number;
  y: number;
  vx: number;
  vy: number;
  maxSpeed: number;
  cruise: number;
  heading: Dir;
  depth: number;
  phase: number;
  facing: Dir;
  frame: number;
  tailTimer: number;
  target: Food | null;
};

type Plant = {
  x: number;
  height: number;
  phase: number;
  amp: number;
  dark: string;
  light: string;
};

type Rock = { x: number; rx: number; ry: number };
type Coral = { sprite: Sprite; x: number; y: number };
type Grass = { x: number; height: number; phase: number; color: string };
type Spawner = { x: number; y: number; timer: number };

type Walker = {
  sprite: Sprite;
  x: number;
  dir: Dir;
  walking: boolean;
  timer: number;
  frame: number;
  frameTimer: number;
};

type Shrimp = Walker & {
  dartVx: number;
  hop: number;
  hopV: number;
  target: Food | null;
};

type Hermit = Walker & {
  state: "home" | "emerging" | "out" | "returning" | "entering";
  stepTimer: number;
  peeking: boolean;
  peekTimer: number;
};

type Castle = { sprite: Sprite; x: number; y: number; frame: number; frameTimer: number };

type Jelly = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  frame: number;
  pulseTimer: number;
  phase: number;
};

type Decor = {
  sprite: Sprite;
  /** Just the self-lit pixels, drawn on top at night. */
  glow: Sprite | null;
  x: number;
  y: number;
  frameTime: number;
  phase: number;
};
type Flake = { x: number; y: number; vy: number; phase: number; size: 1 | 2 };
type Ghost = { x: number; y: number; vx: number; phase: number };
type Icicle = { x: number; len: number };

type BuiltTheme = {
  decor: { sprites: Sprite[]; glow: Sprite[] | null; count: number; frameTime: number }[];
  hat: {
    sprite: Sprite;
    who: "all" | "largest";
    anchor?: number;
    headTop: Map<FishKind, number>;
  } | null;
};

type Plankton = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  flash: number;
};

export type AquariumState = {
  night: boolean;
  /** Logical (pixel-art) width and height. */
  W: number;
  H: number;
  /** Screen pixels per logical pixel. */
  scale: number;
  t: number;
  sandTop: number;
  surface: number[];
  background: HTMLCanvasElement;
  fishSprites: Record<FishKind, Sprite>;
  fish: Fish[];
  bubbles: Bubble[];
  food: Food[];
  plants: Plant[];
  rocks: Rock[];
  coralSprites: Record<string, Sprite>;
  corals: Coral[];
  grass: Grass[];
  spawners: Spawner[];
  crab: Walker;
  shrimp: Shrimp;
  castle: Castle;
  hermit: Hermit;
  jellySprite: Sprite;
  jellies: Jelly[];
  plankton: Plankton[];
  theme: ThemeDef;
  themeCache: Map<ThemeId, BuiltTheme>;
  /** X-ranges taken by the castle and rocks; theme decorations avoid them. */
  occupied: [number, number][];
  decor: Decor[];
  snow: Flake[];
  ghosts: Ghost[];
  ghostSprite: Sprite;
  icicles: Icicle[];
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const rand = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const flip = (d: Dir): Dir => (d === 1 ? -1 : 1);

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Deterministic per-pixel noise for the sand texture. */
function hash2(x: number, y: number): number {
  let h = Math.imul(x, 0x165667b1) + Math.imul(y, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 13), 0x4bf19f61);
  return ((h ^ (h >>> 16)) >>> 0) / 0x100000000;
}

/** Y coordinate of the sand surface at column x. */
const surfaceAt = (s: AquariumState, x: number) =>
  s.surface[clamp(Math.round(x), 0, s.surface.length - 1)];

const fishMaxY = (s: AquariumState, f: Fish) => Math.max(TOP, s.sandTop - f.sprite.h - 1);
const jellyMaxY = (s: AquariumState) => Math.max(3, s.sandTop - s.jellySprite.h - 6);
const hermitHomeX = (s: AquariumState) =>
  s.castle.x + CASTLE_DOOR_X + 0.5 - s.hermit.sprite.w / 2;

// ---------------------------------------------------------------------------
// Creation
// ---------------------------------------------------------------------------

export function createAquarium(night = false, theme: ThemeId = "classic"): AquariumState {
  const fishSprites = Object.fromEntries(
    (Object.keys(FISH) as FishKind[]).map((kind) => {
      const def = FISH[kind];
      return [kind, buildSprite([def.rows, tailFlickFrame(def.rows, def.tail)])];
    }),
  ) as Record<FishKind, Sprite>;

  return {
    night,
    W: 0,
    H: 0,
    scale: 1,
    t: 0,
    sandTop: 0,
    surface: [],
    background: document.createElement("canvas"),
    fishSprites,
    fish: [],
    bubbles: [],
    food: [],
    plants: [],
    rocks: [],
    coralSprites: Object.fromEntries(
      Object.entries(CORALS).map(([name, rows]) => [name, buildSprite([rows])]),
    ),
    corals: [],
    grass: [],
    spawners: [],
    crab: {
      sprite: buildSprite(CRAB_FRAMES),
      x: 0,
      dir: 1,
      walking: true,
      timer: 3,
      frame: 0,
      frameTimer: 0,
    },
    shrimp: {
      sprite: buildSprite(SHRIMP_FRAMES),
      x: 0,
      dir: -1,
      walking: true,
      timer: 2,
      frame: 0,
      frameTimer: 0,
      dartVx: 0,
      hop: 0,
      hopV: 0,
      target: null,
    },
    castle: { sprite: buildSprite(CASTLE_FRAMES), x: 0, y: 0, frame: 0, frameTimer: 0 },
    hermit: {
      sprite: buildSprite(HERMIT_FRAMES),
      state: "home",
      x: 0,
      dir: 1,
      walking: false,
      timer: rand(2, 5),
      stepTimer: 0,
      frame: 0,
      frameTimer: 0,
      peeking: false,
      peekTimer: 1,
    },
    jellySprite: buildSprite(JELLY_FRAMES),
    jellies: [],
    plankton: [],
    theme: THEMES[theme],
    themeCache: new Map(),
    occupied: [],
    decor: [],
    snow: [],
    ghosts: [],
    ghostSprite: buildSprite(GHOST_FRAMES),
    icicles: [],
  };
}

function createFish(s: AquariumState, kind: FishKind): Fish {
  const sprite = s.fishSprites[kind];
  const speed = FISH[kind].speed;
  const dir: Dir = Math.random() < 0.5 ? 1 : -1;
  const y = rand(TOP, Math.max(TOP, s.sandTop - sprite.h - 1));
  return {
    kind,
    sprite,
    x: rand(0, s.W - sprite.w),
    y,
    vx: dir * speed * 0.5,
    vy: 0,
    maxSpeed: speed,
    cruise: speed * rand(0.4, 0.8),
    heading: dir,
    depth: y,
    phase: rand(0, Math.PI * 2),
    facing: dir,
    frame: 0,
    tailTimer: rand(0, 0.3),
    target: null,
  };
}

function createJelly(s: AquariumState): Jelly {
  return {
    x: rand(0, s.W - s.jellySprite.w),
    y: rand(s.sandTop * 0.15, s.sandTop * 0.7),
    vx: rand(-1, 1),
    vy: 0,
    frame: 0,
    pulseTimer: rand(0, 2),
    phase: rand(0, Math.PI * 2),
  };
}

// ---------------------------------------------------------------------------
// Layout (runs on mount and on every resize)
// ---------------------------------------------------------------------------

function placeScenery(s: AquariumState) {
  const { W } = s;
  const sandTop = s.sandTop;

  s.plankton = s.night
    ? Array.from({ length: Math.round((W * sandTop) / 350) }, () => ({
        x: rand(0, W),
        y: rand(2, sandTop - 2),
        vx: rand(-0.6, 0.6),
        vy: rand(-0.4, 0.4),
        phase: rand(0, Math.PI * 2),
        flash: 0,
      }))
    : [];

  const plantCount = Math.max(3, Math.round(W / 32));
  s.plants = Array.from({ length: plantCount }, (_, i) => {
    const slot = W / plantCount;
    return {
      x: Math.round(slot * i + rand(slot * 0.2, slot * 0.8)),
      height: Math.round(rand(sandTop * 0.25, sandTop * 0.6)),
      phase: rand(0, Math.PI * 2),
      amp: rand(1.5, 3),
      dark: i % 2 ? "#166534" : "#15803d",
      light: i % 2 ? "#22c55e" : "#4ade80",
    };
  });

  const castle = s.castle;
  castle.x = Math.round(clamp(W * 0.7 - castle.sprite.w / 2, 0, W - castle.sprite.w));
  castle.y = surfaceAt(s, castle.x + castle.sprite.w / 2) - castle.sprite.h + 3;
  const castleL = castle.x;
  const castleR = castle.x + castle.sprite.w;

  const rockCount = Math.max(1, Math.round(W / 110));
  s.rocks = Array.from({ length: rockCount }, (_, i) => {
    const rx = Math.round(rand(4, 7));
    let x = Math.round((W / rockCount) * (i + 0.5) + rand(-10, 10));
    if (x + rx + 2 > castleL && x - rx - 2 < castleR) {
      x = castleL - rx - 3 >= rx ? castleL - rx - 3 : castleR + rx + 3;
    }
    return { x, rx, ry: Math.round(rand(3, 4)) };
  });

  // Occupied x-ranges so corals don't overlap the castle, rocks or each other.
  s.occupied = [
    [castleL - 2, castleR + 2],
    ...s.rocks.map((r): [number, number] => [r.x - r.rx - 1, r.x + r.rx + 1]),
  ];
  const occupied = [...s.occupied];
  const coralNames = Object.keys(s.coralSprites).sort(() => Math.random() - 0.5);
  const coralCount = Math.max(2, Math.round(W / 45));
  s.corals = [];
  for (let i = 0; i < coralCount; i++) {
    const sprite = s.coralSprites[coralNames[i % coralNames.length]];
    for (let attempt = 0; attempt < 15; attempt++) {
      const x = Math.round(rand(0, W - sprite.w));
      if (!occupied.some(([a, b]) => x < b && x + sprite.w > a)) {
        occupied.push([x - 1, x + sprite.w + 1]);
        s.corals.push({ sprite, x, y: surfaceAt(s, x + sprite.w / 2) - sprite.h + 2 });
        break;
      }
    }
  }

  // Grass tufts, keeping the castle door clear.
  const door = castle.x + CASTLE_DOOR_X;
  s.grass = [];
  for (let i = 0, tufts = Math.round(W / 10); i < tufts; i++) {
    const cx = Math.round(rand(0, W - 1));
    if (Math.abs(cx - door) < 5) continue;
    const blades = 3 + Math.floor(Math.random() * 3);
    for (let b = 0; b < blades; b++) {
      s.grass.push({
        x: clamp(cx + Math.round(rand(-2, 2)), 0, W - 1),
        height: Math.round(rand(3, 7)),
        phase: rand(0, Math.PI * 2),
        color: GRASS_COLORS[Math.floor(Math.random() * GRASS_COLORS.length)],
      });
    }
  }

  // Each rock releases a stream of bubbles.
  s.spawners = s.rocks.map((r) => ({ x: r.x, y: surfaceAt(s, r.x) - r.ry, timer: rand(0, 1) }));
}

function paintBackground(s: AquariumState) {
  const { W, H, sandTop } = s;
  const bg = s.background;
  bg.width = W;
  bg.height = H;
  const ctx = bg.getContext("2d")!;
  const img = ctx.createImageData(W, H);
  const water = WATER.map(hexToRgb);
  const sandLine = hexToRgb(SAND_LINE);
  const sand = SAND.map(hexToRgb);
  const speck = hexToRgb(SAND_SPECK);

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const surf = s.surface[x];
      const threshold = BAYER[y % 4][x % 4] / 16;
      let c: [number, number, number];
      if (y < surf) {
        // Dithered water gradient.
        const pos = (y / sandTop) * (water.length - 1);
        const band = Math.min(water.length - 2, Math.floor(pos));
        c = pos - band > threshold ? water[band + 1] : water[band];
      } else if (y === surf) {
        c = sandLine;
      } else {
        const n = hash2(x, y);
        c = n > 0.93 ? speck : n > 0.5 + ((y - surf) / (H - surf)) * 0.3 ? sand[1] : sand[0];
      }
      const i = (y * W + x) * 4;
      img.data[i] = c[0];
      img.data[i + 1] = c[1];
      img.data[i + 2] = c[2];
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  for (const rock of s.rocks) {
    const base = surfaceAt(s, rock.x) + 1;
    for (let dy = -rock.ry; dy <= 1; dy++) {
      const half = Math.round(rock.rx * Math.sqrt(Math.max(0, 1 - (dy / rock.ry) ** 2)));
      ctx.fillStyle = dy < -rock.ry / 2 ? "#8b95a5" : "#5b6474";
      ctx.fillRect(rock.x - half, base + dy, half * 2 + 1, 1);
    }
  }
}

export function layout(s: AquariumState, width: number, height: number) {
  const scale = Math.max(2, Math.round(Math.min(width, height) / 110));
  const W = Math.ceil(width / scale);
  const H = Math.ceil(height / scale);
  s.scale = scale;
  s.W = W;
  s.H = H;
  s.sandTop = H - Math.max(8, Math.round(H * 0.12));
  s.surface = Array.from(
    { length: W },
    (_, x) => s.sandTop + Math.round(Math.sin(x * 0.09) * 1.5 + Math.sin(x * 0.23 + 1) * 0.8),
  );

  placeScenery(s);
  placeTheme(s);
  paintBackground(s);

  if (s.fish.length === 0) {
    for (const [kind, count] of s.night ? NIGHT_FISH : DAY_FISH) {
      for (let i = 0; i < count; i++) s.fish.push(createFish(s, kind));
    }
    s.crab.x = rand(0, W - s.crab.sprite.w);
    s.shrimp.x = rand(0, W - s.shrimp.sprite.w);
  }

  if (s.night) {
    const count = Math.max(2, Math.round(W / 90));
    while (s.jellies.length < count) s.jellies.push(createJelly(s));
    s.jellies.length = count;
    for (const j of s.jellies) {
      j.x = clamp(j.x, 0, W - s.jellySprite.w);
      j.y = clamp(j.y, 3, jellyMaxY(s));
    }
  }

  for (const f of s.fish) {
    f.x = clamp(f.x, 0, W - f.sprite.w);
    f.y = clamp(f.y, TOP, fishMaxY(s, f));
    f.depth = clamp(f.depth, TOP, fishMaxY(s, f));
  }
  s.crab.x = clamp(s.crab.x, 0, W - s.crab.sprite.w);
  s.shrimp.x = clamp(s.shrimp.x, 0, W - s.shrimp.sprite.w);
  if (s.hermit.state === "home") s.hermit.x = hermitHomeX(s);
  s.hermit.x = clamp(s.hermit.x, 0, W - s.hermit.sprite.w);
  s.bubbles = s.bubbles.filter((b) => b.x < W && b.y < H);
  s.food = s.food.filter((f) => f.x < W && f.y < H);
}

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

/** First row with a visible pixel in columns [from, to) — where a hat sits. */
function headTop(rows: string[], from: number, to: number): number {
  for (let y = 0; y < rows.length; y++) {
    if (/[^.]/.test(rows[y].slice(from, to))) return y;
  }
  return 0;
}

function buildTheme(theme: ThemeDef): BuiltTheme {
  let hat: BuiltTheme["hat"] = null;
  if (theme.hat) {
    const sprite = buildSprite([theme.hat.rows]);
    const headTops = new Map<FishKind, number>();
    for (const kind of Object.keys(FISH) as FishKind[]) {
      const rows = FISH[kind].rows;
      const ox = hatOffset(rows[0].length, sprite.w, theme.hat.anchor);
      headTops.set(kind, headTop(rows, ox, ox + sprite.w));
    }
    hat = { sprite, who: theme.hat.who, anchor: theme.hat.anchor, headTop: headTops };
  }
  return {
    decor: theme.decor.map((d) => {
      const lit = d.glow ? new RegExp(`[^${d.glow}]`, "g") : null;
      return {
        sprites: d.variants.map(buildSprite),
        glow: lit
          ? d.variants.map((frames) =>
              buildSprite(frames.map((rows) => rows.map((row) => row.replace(lit, ".")))),
            )
          : null,
        count: d.count,
        frameTime: d.frameTime ?? 0,
      };
    }),
    hat,
  };
}

/** Hat x offset on a right-facing fish of width w (default: just behind the snout). */
const hatOffset = (w: number, hatW: number, anchor?: number) =>
  clamp(anchor === undefined ? w - hatW - 1 : Math.round(w * anchor - hatW / 2), 0, w - hatW);

function builtTheme(s: AquariumState): BuiltTheme {
  let built = s.themeCache.get(s.theme.id);
  if (!built) {
    built = buildTheme(s.theme);
    s.themeCache.set(s.theme.id, built);
  }
  return built;
}

/** Place the current theme's decorations and effects for the current size. */
function placeTheme(s: AquariumState) {
  const { W, sandTop, theme } = s;
  const occupied = [...s.occupied];
  s.decor = [];
  for (const group of builtTheme(s).decor) {
    for (let i = 0; i < group.count; i++) {
      const variant = i % group.sprites.length;
      const sprite = group.sprites[variant];
      for (let attempt = 0; attempt < 20; attempt++) {
        const x = Math.round(rand(0, W - sprite.w));
        if (!occupied.some(([a, b]) => x < b && x + sprite.w > a)) {
          occupied.push([x - 1, x + sprite.w + 1]);
          s.decor.push({
            sprite,
            glow: group.glow?.[variant] ?? null,
            x,
            y: surfaceAt(s, x + sprite.w / 2) - sprite.h + 2,
            frameTime: group.frameTime,
            phase: rand(0, 10),
          });
          break;
        }
      }
    }
  }

  s.snow = theme.snow
    ? Array.from({ length: Math.round((W * sandTop) / 180) }, () => newFlake(s, rand(0, sandTop)))
    : [];

  s.icicles = [];
  if (theme.ice) {
    for (let x = 1; x < W - 1; x += Math.round(rand(3, 9))) {
      s.icicles.push({ x, len: Math.round(rand(1, 5)) });
    }
  }

  const ghostCount = theme.ghosts ?? 0;
  s.ghosts.length = Math.min(s.ghosts.length, ghostCount);
  while (s.ghosts.length < ghostCount) {
    s.ghosts.push({
      x: rand(0, W),
      y: rand(sandTop * 0.15, sandTop * 0.6),
      vx: (Math.random() < 0.5 ? -1 : 1) * rand(2, 4),
      phase: rand(0, Math.PI * 2),
    });
  }
  for (const g of s.ghosts) g.y = clamp(g.y, 4, sandTop * 0.7);
}

function newFlake(s: AquariumState, y: number): Flake {
  return {
    x: rand(0, s.W),
    y,
    vy: rand(2, 5),
    phase: rand(0, Math.PI * 2),
    size: Math.random() < 0.2 ? 2 : 1,
  };
}

export function setTheme(s: AquariumState, id: ThemeId) {
  if (s.theme.id === id) return;
  s.theme = THEMES[id];
  if (s.W > 0) placeTheme(s);
}

function updateTheme(s: AquariumState, dt: number) {
  for (const f of s.snow) {
    f.y += f.vy * dt;
    f.x += Math.sin(s.t * 1.2 + f.phase) * 2 * dt;
    if (f.x < 0) f.x += s.W;
    if (f.x >= s.W) f.x -= s.W;
    if (f.y >= surfaceAt(s, f.x) - 1) Object.assign(f, newFlake(s, 0));
  }
  const gw = s.ghostSprite.w;
  for (const g of s.ghosts) {
    g.x += g.vx * dt;
    if (g.x > s.W) g.x = -gw;
    if (g.x < -gw) g.x = s.W;
  }
}

// ---------------------------------------------------------------------------
// Interaction
// ---------------------------------------------------------------------------

/** Drop a pinch of food at logical coordinates (x, y). */
export function dropFood(s: AquariumState, x: number, y: number) {
  const count = 3 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    s.food.push({
      x: clamp(x + rand(-3, 3), 1, s.W - 2),
      y: clamp(y + rand(-2, 2), 1, s.sandTop - 2),
      vy: rand(3, 5),
      phase: rand(0, Math.PI * 2),
      eaten: false,
      age: 0,
      landed: false,
    });
  }
  if (s.food.length > MAX_FOOD) s.food.splice(0, s.food.length - MAX_FOOD);
  for (const p of s.plankton) {
    if (Math.hypot(p.x - x, p.y - y) < 10) p.flash = 1;
  }
}

// ---------------------------------------------------------------------------
// Update
// ---------------------------------------------------------------------------

function nearestFood(s: AquariumState, x: number, y: number): Food | null {
  let best: Food | null = null;
  let bestDist = 60;
  for (const f of s.food) {
    if (f.eaten) continue;
    const d = Math.hypot(f.x - x, f.y - y);
    if (d < bestDist) {
      bestDist = d;
      best = f;
    }
  }
  return best;
}

function updateFish(s: AquariumState, f: Fish, dt: number) {
  const { W } = s;
  const { w, h } = f.sprite;
  const minY = TOP;
  const maxDepth = fishMaxY(s, f);
  const maxY = Math.max(minY, s.sandTop - h + 1);
  let tvx = 0;
  let tvy = 0;

  if (f.target?.eaten) f.target = null;
  if (s.food.length > 0 && Math.random() < dt * (f.target ? 1 : 3)) {
    f.target = nearestFood(s, f.x + w / 2, f.y + h / 2) ?? f.target;
  }

  if (f.target) {
    const food = f.target;
    const mouthX = f.facing === 1 ? f.x + w : f.x;
    const mouthY = f.y + h / 2;
    const inReach =
      food.x >= f.x - 2 &&
      food.x <= f.x + w + 2 &&
      food.y >= f.y - 2 &&
      food.y <= f.y + h + 2 &&
      (f.facing === 1 ? food.x >= f.x + w / 2 : food.x <= f.x + w / 2);
    if (inReach) {
      food.eaten = true;
      f.target = null;
      s.bubbles.push({ x: mouthX, y: mouthY, vy: rand(6, 10), phase: rand(0, Math.PI * 2), size: 1 });
    } else {
      const dx = food.x - mouthX;
      const dy = food.y - mouthY;
      const dist = Math.hypot(dx, dy) || 1;
      const speed = f.maxSpeed * 1.4;
      tvx = (dx / dist) * speed;
      tvy = (dy / dist) * speed;
    }
    if (!f.target) f.heading = f.vx >= 0 ? 1 : -1;
  }

  if (!f.target) {
    // Wander: occasionally turn, change speed or pick a new depth.
    if (Math.random() < dt * 0.08) f.heading = flip(f.heading);
    if (Math.random() < dt * 0.2) f.cruise = f.maxSpeed * rand(0.35, 0.85);
    if (Math.random() < dt * 0.1) f.depth = rand(minY, maxDepth);
    if (f.x < 2) f.heading = 1;
    if (f.x > W - w - 2) f.heading = -1;
    tvx = f.heading * f.cruise;
    tvy =
      clamp((f.depth - f.y) * 0.5, -f.cruise * 0.5, f.cruise * 0.5) +
      Math.sin(s.t * 1.3 + f.phase) * f.cruise * 0.25;
  }

  const ease = Math.min(1, dt * (f.target ? 3 : 2));
  f.vx += (tvx - f.vx) * ease;
  f.vy += (tvy - f.vy) * ease;
  f.x = clamp(f.x + f.vx * dt, 0, W - w);
  f.y = clamp(f.y + f.vy * dt, minY, maxY);
  if (f.vx > 0.3) f.facing = 1;
  else if (f.vx < -0.3) f.facing = -1;

  f.tailTimer += dt * (1 + Math.abs(f.vx) * 0.15);
  if (f.tailTimer > 0.3) {
    f.tailTimer = 0;
    f.frame = (f.frame + 1) % f.sprite.right.length;
  }

  if (Math.random() < dt * 0.05) {
    s.bubbles.push({
      x: f.facing === 1 ? f.x + w : f.x - 1,
      y: f.y + h / 2,
      vy: rand(6, 10),
      phase: rand(0, Math.PI * 2),
      size: 1,
    });
  }
}

function updateCrab(s: AquariumState, dt: number) {
  const c = s.crab;
  c.timer -= dt;
  if (c.timer <= 0) {
    c.walking = !c.walking;
    c.timer = c.walking ? rand(2, 6) : rand(1, 3);
    if (c.walking && Math.random() < 0.5) c.dir = flip(c.dir);
  }
  if (!c.walking) return;
  c.x += c.dir * 6 * dt;
  const maxX = s.W - c.sprite.w;
  if (c.x <= 0 || c.x >= maxX) {
    c.x = clamp(c.x, 0, maxX);
    c.dir = flip(c.dir);
  }
  c.frameTimer += dt;
  if (c.frameTimer > 0.15) {
    c.frameTimer = 0;
    c.frame = (c.frame + 1) % c.sprite.right.length;
  }
}

function updateShrimp(s: AquariumState, dt: number) {
  const sh = s.shrimp;
  const { w } = sh.sprite;
  const maxX = s.W - w;
  const headX = () => (sh.dir === 1 ? sh.x + w : sh.x);

  if (sh.target?.eaten) sh.target = null;
  if (!sh.target && Math.random() < dt * 2) {
    // Scavenge food that has settled on the sand.
    let best = 40;
    for (const f of s.food) {
      const d = Math.abs(f.x - headX());
      if (f.landed && !f.eaten && d < best) {
        best = d;
        sh.target = f;
      }
    }
  }

  let speed = 0;
  if (sh.target) {
    const dx = sh.target.x - headX();
    if (Math.abs(dx) < 1.5) {
      sh.target.eaten = true;
      sh.target = null;
      sh.walking = false;
      sh.timer = rand(1, 2);
    } else {
      sh.dir = dx > 0 ? 1 : -1;
      speed = 10;
    }
  } else {
    sh.timer -= dt;
    if (sh.timer <= 0) {
      sh.walking = !sh.walking;
      sh.timer = sh.walking ? rand(1.5, 4) : rand(1, 3);
      if (sh.walking && Math.random() < 0.5) sh.dir = flip(sh.dir);
    }
    if (sh.walking) speed = 5;
    // Occasional startled backwards dart with a little hop.
    if (sh.hop === 0 && Math.random() < dt * 0.04) {
      sh.dartVx = -sh.dir * 35;
      sh.hopV = 14;
    }
  }

  sh.x += (sh.dir * speed + sh.dartVx) * dt;
  sh.dartVx *= Math.exp(-4 * dt);
  if (Math.abs(sh.dartVx) < 0.5) sh.dartVx = 0;
  if (sh.hopV !== 0 || sh.hop > 0) {
    sh.hop += sh.hopV * dt;
    sh.hopV -= 40 * dt;
    if (sh.hop <= 0) {
      sh.hop = 0;
      sh.hopV = 0;
    }
  }
  if (sh.x <= 0 || sh.x >= maxX) {
    sh.x = clamp(sh.x, 0, maxX);
    sh.dartVx = 0;
    if (!sh.target) sh.dir = sh.x <= 0 ? 1 : -1;
  }
  if (speed > 0) {
    sh.frameTimer += dt;
    if (sh.frameTimer > 0.12) {
      sh.frameTimer = 0;
      sh.frame = (sh.frame + 1) % sh.sprite.right.length;
    }
  }
}

function updateCastleAndHermit(s: AquariumState, dt: number) {
  const castle = s.castle;
  castle.frameTimer += dt;
  if (castle.frameTimer > 0.4) {
    castle.frameTimer = 0;
    castle.frame = (castle.frame + 1) % castle.sprite.right.length;
  }

  const h = s.hermit;
  const home = hermitHomeX(s);
  h.timer -= dt;

  switch (h.state) {
    case "home":
      h.x = home;
      h.peekTimer -= dt;
      if (h.peekTimer <= 0) {
        h.peeking = !h.peeking;
        h.peekTimer = h.peeking ? rand(1, 2.5) : rand(1.5, 4);
      }
      if (h.timer <= 0) {
        h.state = "emerging";
        h.peeking = false;
        h.timer = rand(0.8, 1.5);
      }
      return;
    case "emerging":
      h.frame = 2;
      if (h.timer <= 0) {
        h.state = "out";
        h.timer = rand(8, 16);
        h.stepTimer = 0;
        h.frame = 0;
      }
      return;
    case "entering":
      h.frame = 2;
      if (h.timer <= 0) {
        h.state = "home";
        h.timer = rand(5, 12);
        h.peekTimer = rand(1, 3);
      }
      return;
    case "out":
      h.stepTimer -= dt;
      if (h.stepTimer <= 0) {
        h.walking = !h.walking;
        h.stepTimer = h.walking ? rand(1.5, 4) : rand(1, 2.5);
        if (h.walking) h.dir = Math.random() < 0.5 ? 1 : -1;
      }
      // Stay within 30px of the castle.
      if (h.x < home - 30) h.dir = 1;
      if (h.x > home + 30) h.dir = -1;
      if (h.timer <= 0) h.state = "returning";
      break;
    case "returning":
      h.walking = true;
      h.dir = home > h.x ? 1 : -1;
      if (Math.abs(home - h.x) < 0.5) {
        h.x = home;
        h.state = "entering";
        h.timer = rand(0.6, 1);
        return;
      }
      break;
  }

  if (h.walking) {
    const maxX = s.W - h.sprite.w;
    h.x = clamp(h.x + h.dir * 4 * dt, 0, maxX);
    if (h.state === "out" && (h.x <= 0 || h.x >= maxX)) h.dir = h.x <= 0 ? 1 : -1;
    h.frameTimer += dt;
    if (h.frameTimer > 0.18) {
      h.frameTimer = 0;
      h.frame = h.frame === 0 ? 1 : 0;
    }
  } else {
    h.frame = 0;
  }
}

function updateJelly(s: AquariumState, j: Jelly, dt: number) {
  const maxY = jellyMaxY(s);
  j.pulseTimer -= dt;
  if (j.pulseTimer <= 0) {
    j.vy = -rand(4, 7);
    j.frame = 1;
    j.pulseTimer = j.y > maxY - 4 ? rand(0.6, 1) : rand(1.5, 3.5);
  }
  if (j.frame === 1 && j.vy > -1.5) j.frame = 0;
  j.vy = Math.min(1.5, j.vy + dt * 3);
  j.y = clamp(j.y + j.vy * dt, 3, maxY);
  const maxX = s.W - s.jellySprite.w;
  j.x += (j.vx + Math.sin(s.t * 0.4 + j.phase) * 1.5) * dt;
  if (j.x < 0 || j.x > maxX) {
    j.x = clamp(j.x, 0, maxX);
    j.vx = -j.vx;
  }
}

function updatePlankton(s: AquariumState, dt: number) {
  const { W, sandTop } = s;
  for (const p of s.plankton) {
    p.x += (p.vx + Math.sin(s.t * 0.5 + p.phase) * 0.5) * dt;
    p.y += p.vy * dt;
    if (p.x < 0) p.x += W;
    if (p.x >= W) p.x -= W;
    if (p.y < 2 || p.y > sandTop - 2) p.vy = -p.vy;
    p.flash = Math.max(0, p.flash - dt * 1.2);
    // Plankton glows when a fish brushes past.
    for (const f of s.fish) {
      if (
        p.x >= f.x - 1 &&
        p.x <= f.x + f.sprite.w + 1 &&
        p.y >= f.y - 1 &&
        p.y <= f.y + f.sprite.h + 1
      ) {
        p.flash = 1;
        break;
      }
    }
  }
}

export function update(s: AquariumState, dt: number) {
  s.t += dt;

  for (const f of s.food) {
    if (f.landed) {
      f.age += dt;
      if (f.age > 15) f.eaten = true; // dissolves after a while
      continue;
    }
    f.y += f.vy * dt;
    f.x = clamp(f.x + Math.sin(s.t * 2 + f.phase) * 1.5 * dt, 1, s.W - 2);
    const ground = surfaceAt(s, f.x) - 1;
    if (f.y >= ground) {
      f.y = ground;
      f.landed = true;
    }
  }
  s.food = s.food.filter((f) => !f.eaten);

  for (const f of s.fish) updateFish(s, f, dt);
  updateCrab(s, dt);
  updateShrimp(s, dt);
  updateCastleAndHermit(s, dt);

  for (const sp of s.spawners) {
    sp.timer -= dt;
    if (sp.timer <= 0) {
      sp.timer = rand(0.25, 0.9);
      s.bubbles.push({
        x: sp.x + rand(-1, 1),
        y: sp.y,
        vy: rand(8, 14),
        phase: rand(0, Math.PI * 2),
        size: Math.random() < 0.3 ? 2 : 1,
      });
    }
  }
  for (const b of s.bubbles) b.y -= b.vy * dt;
  s.bubbles = s.bubbles.filter((b) => b.y > 1);

  if (s.night) {
    for (const j of s.jellies) updateJelly(s, j, dt);
    updatePlankton(s, dt);
  }
  updateTheme(s, dt);
}

// ---------------------------------------------------------------------------
// Draw
// ---------------------------------------------------------------------------

function foodColor(s: AquariumState, f: Food) {
  const colors = s.theme.food ?? FOOD_COLORS;
  return colors[Math.floor(f.phase * 10) % colors.length];
}

function drawSnowySand(ctx: CanvasRenderingContext2D, s: AquariumState) {
  ctx.fillStyle = "#f8fafc";
  for (let x = 0; x < s.W; x++) {
    const y = s.surface[x];
    ctx.fillRect(x, y, 1, 1);
    if (Math.sin(x * 0.7) + Math.sin(x * 0.23) > 0.4) ctx.fillRect(x, y + 1, 1, 1);
  }
}

function drawIce(ctx: CanvasRenderingContext2D, s: AquariumState) {
  ctx.fillStyle = "#e0f2fe";
  ctx.globalAlpha = 0.85;
  ctx.fillRect(0, 0, s.W, 2);
  for (const ic of s.icicles) ctx.fillRect(ic.x, 2, 1, ic.len);
  ctx.globalAlpha = 0.4;
  ctx.fillRect(0, 2, s.W, 1);
  ctx.globalAlpha = 1;
}

const decorFrame = (s: AquariumState, d: Decor) =>
  d.frameTime > 0 ? Math.floor(s.t / d.frameTime + d.phase) % d.sprite.right.length : 0;

function drawDecor(ctx: CanvasRenderingContext2D, s: AquariumState) {
  for (const d of s.decor) ctx.drawImage(d.sprite.right[decorFrame(s, d)], d.x, d.y);
}

function drawHats(ctx: CanvasRenderingContext2D, s: AquariumState) {
  const hat = builtTheme(s).hat;
  if (!hat) return;
  let wearers = s.fish;
  if (hat.who === "largest") {
    const largest = s.fish.reduce<Fish | null>(
      (best, f) => (!best || f.sprite.w * f.sprite.h > best.sprite.w * best.sprite.h ? f : best),
      null,
    );
    wearers = largest ? [largest] : [];
  }
  const { sprite } = hat;
  for (const f of wearers) {
    const ox = hatOffset(f.sprite.w, sprite.w, hat.anchor);
    const x = Math.round(f.x) + (f.facing === 1 ? ox : f.sprite.w - ox - sprite.w);
    const y = Math.round(f.y) + (hat.headTop.get(f.kind) ?? 0) - sprite.h + 1;
    ctx.drawImage(f.facing === 1 ? sprite.right[0] : sprite.left[0], x, y);
  }
}

function drawSnow(ctx: CanvasRenderingContext2D, s: AquariumState) {
  ctx.fillStyle = "#f8fafc";
  for (const f of s.snow) {
    const x = Math.round(f.x);
    const y = Math.round(f.y);
    if (f.size === 1) {
      ctx.globalAlpha = 0.8;
      ctx.fillRect(x, y, 1, 1);
    } else {
      ctx.globalAlpha = 0.6;
      ctx.fillRect(x, y - 1, 1, 3);
      ctx.fillRect(x - 1, y, 3, 1);
    }
  }
  ctx.globalAlpha = 1;
}

/** Self-lit things drawn after any night darkening. */
function drawGlow(ctx: CanvasRenderingContext2D, s: AquariumState) {
  const { t } = s;
  if (s.night) {
    for (const d of s.decor) {
      if (!d.glow) continue;
      const img = d.glow.right[decorFrame(s, d)];
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.18;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(img, d.x + dx, d.y + dy);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.drawImage(img, d.x, d.y);
    }
  }
  for (const g of s.ghosts) {
    const frames = g.vx > 0 ? s.ghostSprite.right : s.ghostSprite.left;
    const bob = Math.sin(t * 1.2 + g.phase) * 3;
    ctx.globalAlpha = 0.45 + Math.sin(t * 1.5 + g.phase) * 0.2;
    ctx.drawImage(frames[Math.floor(t * 2 + g.phase) % 2], Math.round(g.x), Math.round(g.y + bob));
  }
  ctx.globalAlpha = 1;

  if (s.theme.fairyLights) {
    const span = 24;
    const colors = ["#ef4444", "#facc15", "#38bdf8", "#22c55e"];
    const wireY = (x: number) => 1 + Math.round(Math.sin((Math.PI * (x % span)) / span) * 3);
    ctx.fillStyle = "#14532d";
    for (let x = 0; x < s.W; x++) ctx.fillRect(x, wireY(x), 1, 1);
    for (let x = 1; x < s.W; x += 3) {
      const i = Math.floor(x / 3);
      const on = (i + Math.floor(t * 2)) % 2 === 0;
      const y = wireY(x) + 1;
      ctx.fillStyle = colors[i % colors.length];
      if (on && s.night) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.2;
        ctx.fillRect(x - 1, y - 1, 3, 3);
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.globalAlpha = on ? 1 : 0.35;
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
  }
}

function drawPeekingEyes(ctx: CanvasRenderingContext2D, s: AquariumState) {
  const c = s.castle;
  const y = c.y + c.sprite.h - 4;
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(c.x + CASTLE_DOOR_X - 1, y, 1, 1);
  ctx.fillRect(c.x + CASTLE_DOOR_X + 1, y, 1, 1);
}

function drawNight(ctx: CanvasRenderingContext2D, s: AquariumState) {
  const { W, H, t } = s;
  ctx.globalCompositeOperation = "multiply";
  ctx.fillStyle = "#34428a";
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "source-over";

  // Moonbeam.
  ctx.fillStyle = "#c7d2fe";
  ctx.globalAlpha = 0.05;
  const beamX = W * 0.25 + Math.sin(t * 0.2) * 3;
  for (let y = 0; y < s.sandTop; y++) ctx.fillRect(Math.round(beamX + y * 0.25), y, 7, 1);

  ctx.globalAlpha = 0.4;
  for (let x = 0; x < W; x++) {
    if (Math.sin(x * 0.25 + t * 2) > 0.6) ctx.fillRect(x, 0, 1, 1);
  }

  ctx.globalAlpha = 0.25;
  for (const f of s.food) {
    ctx.fillStyle = foodColor(s, f);
    ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
  }

  // Bioluminescent plankton.
  ctx.globalCompositeOperation = "lighter";
  ctx.fillStyle = GLOW;
  for (const p of s.plankton) {
    const twinkle = Math.sin(t * 2 + p.phase) * 0.5 + 0.5;
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    if (p.flash > 0.2) {
      const a = p.flash;
      ctx.globalAlpha = a * 0.12;
      ctx.fillRect(x - 2, y - 1, 5, 3);
      ctx.fillRect(x - 1, y - 2, 3, 5);
      ctx.globalAlpha = a * 0.3;
      ctx.fillRect(x - 1, y - 1, 3, 3);
      ctx.globalAlpha = a;
      ctx.fillRect(x, y, 1, 1);
    } else {
      ctx.globalAlpha = 0.12 + twinkle * 0.25;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  if (s.hermit.state === "home" && s.hermit.peeking) {
    ctx.globalAlpha = 0.7;
    drawPeekingEyes(ctx, s);
  }
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
}

export function draw(ctx: CanvasRenderingContext2D, s: AquariumState) {
  const { W, t } = s;
  ctx.drawImage(s.background, 0, 0);
  if (s.theme.snowySand) drawSnowySand(ctx, s);

  // Slanted light rays.
  ctx.fillStyle = "#ffffff";
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 3; i++) {
    const x0 = (W / 3) * i + W / 8 + Math.sin(t * 0.3 + i * 2) * 4;
    for (let y = 0; y < s.sandTop; y++) {
      ctx.fillRect(Math.round(x0 + y * 0.35), y, 4 + (i % 2) * 2, 1);
    }
  }

  // Shimmering water surface.
  ctx.fillStyle = "#7dd3fc";
  ctx.globalAlpha = 0.5;
  for (let x = 0; x < W; x++) {
    ctx.fillRect(x, 0, 1, Math.sin(x * 0.25 + t * 2) > 0.3 ? 2 : 1);
  }
  ctx.globalAlpha = 1;
  if (s.theme.ice) drawIce(ctx, s);

  // Swaying plants.
  for (const p of s.plants) {
    const base = surfaceAt(s, p.x);
    for (let i = 0; i < p.height; i++) {
      const sway = Math.round(Math.sin(t * 1.2 + p.phase + i * 0.25) * p.amp * (i / p.height));
      const x = p.x + sway;
      const y = base - i;
      ctx.fillStyle = Math.floor(i / 3) % 2 ? p.light : p.dark;
      ctx.fillRect(x, y, 2, 1);
      if (i > 2 && i % 5 === 0) {
        ctx.fillStyle = p.light;
        ctx.fillRect(i % 10 === 0 ? x + 2 : x - 2, y, 2, 1);
      }
    }
  }

  for (const c of s.corals) ctx.drawImage(c.sprite.right[0], c.x, c.y);
  drawDecor(ctx, s);

  const castle = s.castle;
  ctx.drawImage(castle.sprite.right[castle.frame], castle.x, castle.y);
  if (s.hermit.state === "home" && s.hermit.peeking) drawPeekingEyes(ctx, s);

  for (const f of s.food) {
    ctx.fillStyle = foodColor(s, f);
    ctx.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
  }

  ctx.fillStyle = "#bfe6ff";
  for (const b of s.bubbles) {
    const x = Math.round(b.x + Math.sin(t * 3 + b.phase) * 0.8);
    const y = Math.round(b.y);
    if (b.size === 1) {
      ctx.fillRect(x, y, 1, 1);
    } else {
      ctx.fillRect(x, y - 1, 1, 1);
      ctx.fillRect(x - 1, y, 1, 1);
      ctx.fillRect(x + 1, y, 1, 1);
      ctx.fillRect(x, y + 1, 1, 1);
    }
  }

  // Bigger fish behind smaller ones.
  for (const f of [...s.fish].sort((a, b) => b.sprite.w - a.sprite.w)) {
    const frames = f.facing === 1 ? f.sprite.right : f.sprite.left;
    ctx.drawImage(frames[f.frame], Math.round(f.x), Math.round(f.y));
  }
  drawHats(ctx, s);

  ctx.globalAlpha = 0.85;
  for (const j of s.jellies) {
    const frame = j.frame === 1 ? 1 : Math.floor(t * 1.5 + j.phase) % 2 ? 2 : 0;
    ctx.drawImage(s.jellySprite.right[frame], Math.round(j.x), Math.round(j.y));
  }
  ctx.globalAlpha = 1;

  for (const g of s.grass) {
    const base = surfaceAt(s, g.x);
    ctx.fillStyle = g.color;
    for (let i = 0; i < g.height; i++) {
      const sway = Math.round(Math.sin(t * 1.5 + g.phase) * (i / g.height) * 1.3);
      ctx.fillRect(g.x + sway, base - i, 1, 1);
    }
  }

  const crab = s.crab;
  const crabY = surfaceAt(s, crab.x + crab.sprite.w / 2) - crab.sprite.h + 2;
  ctx.drawImage(crab.sprite.right[crab.frame], Math.round(crab.x), Math.round(crabY));

  const sh = s.shrimp;
  const shrimpY = surfaceAt(s, sh.x + sh.sprite.w / 2) - sh.sprite.h + 1 - sh.hop;
  const shrimpFrames = sh.dir === 1 ? sh.sprite.right : sh.sprite.left;
  ctx.drawImage(shrimpFrames[sh.frame], Math.round(sh.x), Math.round(shrimpY));

  const h = s.hermit;
  if (h.state !== "home") {
    const hy = surfaceAt(s, h.x + h.sprite.w / 2) - h.sprite.h + 1;
    const frames = h.dir === 1 ? h.sprite.right : h.sprite.left;
    ctx.drawImage(frames[h.frame], Math.round(h.x), Math.round(hy));
  }

  drawSnow(ctx, s);
  if (s.theme.tint) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = s.theme.tint;
    ctx.fillRect(0, 0, s.W, s.H);
    ctx.globalCompositeOperation = "source-over";
  }
  if (s.night) drawNight(ctx, s);
  drawGlow(ctx, s);
}
