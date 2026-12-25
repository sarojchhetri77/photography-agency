/**
 * Lighting setups for the services page: one set, seen from above, rigged a
 * different way for each service. Pure geometry (no React, no GSAP), so the
 * first setup renders on the server and set-plan.tsx only moves numbers.
 *
 * Units are the plan's own; the room's walls stand at 56 and 424.
 * Angles are in degrees, clockwise from pointing right (as SVG draws them).
 */

export const ROOM = { min: 56, max: 424 };

/** Everything on set that moves from one setup to the next. */
export interface Rig {
  /** Light: where it is, which way it falls and how wide it opens. 360 = a glow in all directions. */
  lx: number;
  ly: number;
  dir: number;
  spread: number;
  /** Extra degrees of soft edge either side. */
  soft: number;
  /** Where the light starts and fades out, measured from its source (daylight starts far outside the room). */
  near: number;
  far: number;
  /** Camera: position, aim and angle of view. */
  cx: number;
  cy: number;
  aim: number;
  fov: number;
  reach: number;
  /** What throws the shadow, how wide it is, and how dark (0 = nothing does). */
  sx: number;
  sy: number;
  sw: number;
  shade: number;
  /** The sitter: which way they face, and whether there is one. */
  face: number;
  sitter: number;
}

export interface Setup {
  /** How the studio lights this kind of work, in a sentence or two. */
  note: string;
  rig: Rig;
}

const EDITORIAL: Setup = {
  note: "One hard light from the side, a doorway to stand in, and a flag to keep the light off the wall.",
  rig: {
    lx: 388,
    ly: 280,
    dir: 209,
    spread: 30,
    soft: 3,
    near: 16,
    far: 300,
    cx: 240,
    cy: 386,
    aim: -90,
    fov: 26,
    reach: 176,
    sx: 240,
    sy: 199,
    sw: 15,
    shade: 1,
    face: 68,
    sitter: 1,
  },
};

const PORTRAITURE: Setup = {
  note: "A north-facing window and a reflector. Nothing you would notice while we talk.",
  rig: {
    lx: -40,
    ly: 200,
    dir: 0,
    spread: 66,
    soft: 9,
    near: 96,
    far: 420,
    cx: 268,
    cy: 358,
    aim: -110,
    fov: 22,
    reach: 150,
    sx: 222,
    sy: 206,
    sw: 15,
    shade: 0.75,
    face: 105,
    sitter: 1,
  },
};

const BRANDS: Setup = {
  note: "Direct sun, or a light that behaves like it, and a table that follows it round the room.",
  rig: {
    lx: 520,
    ly: -260,
    dir: 122,
    spread: 14.4,
    soft: 0.6,
    near: 340,
    far: 860,
    cx: 330,
    cy: 366,
    aim: -133,
    fov: 28,
    reach: 150,
    sx: 214,
    sy: 240,
    sw: 13,
    shade: 1,
    face: 68,
    sitter: 0,
  },
};

const EVENTS: Setup = {
  note: "The light that is already in the room. We stand well back with a long lens and leave it alone.",
  rig: {
    lx: 256,
    ly: 200,
    dir: 122,
    spread: 360,
    soft: 0,
    near: 0,
    far: 188,
    cx: 104,
    cy: 384,
    aim: -50,
    fov: 11,
    reach: 236,
    sx: 256,
    sy: 200,
    sw: 1,
    shade: 0,
    face: 68,
    sitter: 0,
  },
};

const INTERIORS: Setup = {
  note: "The sun, at the hour the room was designed for. A visit beforehand tells us when that is.",
  rig: {
    lx: 700,
    ly: 60,
    dir: 157,
    spread: 17.6,
    soft: 1.4,
    near: 270,
    far: 640,
    cx: 104,
    cy: 376,
    aim: -40,
    fov: 70,
    reach: 190,
    sx: 290,
    sy: 230,
    sw: 1,
    shade: 0,
    face: 68,
    sitter: 0,
  },
};

const SETUPS = {
  "editorial-fashion": EDITORIAL,
  portraiture: PORTRAITURE,
  "brand-campaigns": BRANDS,
  events: EVENTS,
  "interiors-architecture": INTERIORS,
} satisfies Record<string, Setup>;

export type SetupKey = keyof typeof SETUPS;

/** The setup for a service. One added later in the admin borrows the window light until it's drawn its own. */
export function setupKey(slug: string): SetupKey {
  return slug in SETUPS ? (slug as SetupKey) : "portraiture";
}

export const setupFor = (slug: string): Setup => SETUPS[setupKey(slug)];

const rad = (deg: number) => (deg * Math.PI) / 180;
const n = (value: number) => value.toFixed(1);
const at = (x: number, y: number, deg: number, r: number) => `${n(x + Math.cos(rad(deg)) * r)} ${n(y + Math.sin(rad(deg)) * r)}`;

/** The floor a light covers: a wedge from `near` to `far`, or a full disc when it falls all round. */
export function beamPath({ lx, ly, dir, spread, near, far }: Rig, extra = 0) {
  const open = spread + extra * 2;
  if (open >= 359.5) {
    return `M${n(lx - far)} ${n(ly)}A${n(far)} ${n(far)} 0 1 1 ${n(lx + far)} ${n(ly)}A${n(far)} ${n(far)} 0 1 1 ${n(lx - far)} ${n(ly)}Z`;
  }
  const a = dir - open / 2;
  const b = dir + open / 2;
  const large = open > 180 ? 1 : 0;
  return (
    `M${at(lx, ly, a, near)}L${at(lx, ly, a, far)}A${n(far)} ${n(far)} 0 ${large} 1 ${at(lx, ly, b, far)}` +
    `L${at(lx, ly, b, near)}A${n(near)} ${n(near)} 0 ${large} 0 ${at(lx, ly, a, near)}Z`
  );
}

/** The shadow behind whatever is standing in the light, running away from the source to the edge of the beam. */
export function shadowPath({ lx, ly, sx, sy, sw, far }: Rig) {
  const distance = Math.max(1, Math.hypot(sx - lx, sy - ly));
  const angle = (Math.atan2(sy - ly, sx - lx) * 180) / Math.PI;
  const half = (Math.asin(Math.min(0.95, sw / distance)) * 180) / Math.PI;
  const end = Math.max(far, distance);
  return `M${at(lx, ly, angle - half, distance)}L${at(lx, ly, angle - half, end)}L${at(lx, ly, angle + half, end)}L${at(lx, ly, angle + half, distance)}Z`;
}

/** What the lens sees: two sight lines from the camera. */
export function viewPath({ cx, cy, aim, fov, reach }: Rig) {
  return `M${at(cx, cy, aim - fov / 2, 20)}L${at(cx, cy, aim - fov / 2, reach)}M${at(cx, cy, aim + fov / 2, 20)}L${at(cx, cy, aim + fov / 2, reach)}`;
}

/** `to` rewritten so turning from `from` takes the short way round. */
export const nearestTurn = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360) - 180;
