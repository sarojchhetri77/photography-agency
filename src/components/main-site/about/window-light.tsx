"use client";

import { useRef } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";

/** The light at one point of the day. */
interface Light {
  /** How much sun comes through the window, 0 to 1. */
  sun: number;
  /** How far the window leans towards the words beside the photograph, in photograph widths. */
  lean: number;
  /** Fall of the light across the wall: down to the right before noon, down to the left after. */
  slant: number;
  /** Colour of the light, and how strongly it stains the wall. */
  tint: readonly [number, number, number];
  stain: number;
  /** How dark the rest of the wall is, 0 to 1. */
  shade: number;
  /** 1 when the photograph itself is the light: a screen in a dark room. */
  screen: number;
}

const DAY = {
  first: { sun: 0.94, lean: 0, slant: 0.4, tint: [255, 190, 132], stain: 0.15, shade: 0.72, screen: 0 },
  morning: { sun: 0.96, lean: 0.18, slant: 0.3, tint: [255, 214, 164], stain: 0.12, shade: 0.76, screen: 0 },
  noon: { sun: 1, lean: 0.15, slant: 0.07, tint: [255, 238, 208], stain: 0.1, shade: 0.74, screen: 0 },
  golden: { sun: 1, lean: -0.18, slant: -0.34, tint: [255, 164, 78], stain: 0.18, shade: 0.78, screen: 0 },
  dark: { sun: 0, lean: -0.18, slant: -0.5, tint: [255, 140, 70], stain: 0.2, shade: 0.8, screen: 1 },
} satisfies Record<string, Light>;

export type TimeOfDay = keyof typeof DAY;

/** The wall in shadow. At the last stop's shade this lands on the site's own background. */
const SHADOW = "8 7 7";
/** The light is soft, so it's drawn at a third of the size and scaled up. */
const SCALE = 1 / 3;
/** Half the window's width against the photograph's: it spills over the wall, on to the first letters beside it. */
const SPILL = 0.98;
const COLUMNS = 4;
const ROWS = 3;
/** Height the fixed header takes off the top of the screen. */
const HEADER = 72;
/** Width of a glazing bar, as a share of the window. */
const BAR = 0.03;
const BEZEL = 8;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Patch extends Light, Box {
  /** The photograph that is a screen. Unlike the sun, it lights from where it hangs. */
  source?: Box;
}

/** Everything about the light, worked out from where the page is right now. Nothing is remembered between calls. */
function lightAt(stops: HTMLElement[], top: number, height: number, travel: boolean): Patch {
  const patches = stops.map((stop): Patch => {
    const box = stop.getBoundingClientRect();
    return {
      ...DAY[stop.dataset.light as TimeOfDay],
      x: box.left + box.width / 2,
      y: box.top - top + box.height / 2,
      w: box.width,
      h: box.height,
    };
  });
  // Photographs come to rest a little below the middle, clear of the header.
  const eye = height / 2 + HEADER / 2;
  const next = patches.findIndex((patch) => patch.y > eye);
  const source = patches.find((patch) => patch.screen);
  if (next === 0) return { ...patches[0]!, source };
  if (next === -1) return { ...patches[patches.length - 1]!, source };

  const a = patches[next - 1]!;
  const b = patches[next]!;
  const t = (eye - a.y) / (b.y - a.y);
  // It lingers on each photograph and crosses the wall between them, never quite standing still.
  const e = travel ? mix(t, ease(clamp((t - 0.24) / 0.52)), 0.86) : t < 0.5 ? 0 : 1;
  // Reduced motion: it doesn't cross. It dims, and comes up again on the next photograph.
  const dim = travel ? 1 : clamp(Math.abs(t - 0.5) * 5);
  const at = (key: "x" | "y" | "w" | "h" | "lean" | "slant" | "stain" | "shade") => mix(a[key], b[key], e);
  return {
    source,
    x: at("x"),
    y: at("y"),
    w: at("w"),
    h: at("h"),
    lean: at("lean"),
    slant: at("slant"),
    stain: at("stain"),
    shade: at("shade"),
    sun: mix(a.sun, b.sun, e) * dim,
    // The screen only comes on once the sun has nearly gone.
    screen: mix(a.screen, b.screen, clamp((e - 0.45) / 0.55)) * dim,
    tint: [0, 1, 2].map((i) => mix(a.tint[i]!, b.tint[i]!, e)) as unknown as Light["tint"],
  };
}

function drawLight(ctx: CanvasRenderingContext2D, light: Patch, width: number, height: number) {
  const { x, y, w, h, sun, lean, slant, tint, stain, shade, screen, source } = light;
  const rgb = tint.map(Math.round).join(" ");
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "copy";
  ctx.fillStyle = `rgb(${SHADOW} / ${shade})`;
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.setTransform(ctx.canvas.width / width, 0, 0, ctx.canvas.height / height, 0, 0);

  const glow = (from: Box, radius: number, strength: number, colour: string, operation: GlobalCompositeOperation) => {
    const gradient = ctx.createRadialGradient(from.x, from.y, 0, from.x, from.y, radius);
    gradient.addColorStop(0, `rgb(${colour} / ${strength})`);
    gradient.addColorStop(0.45, `rgb(${colour} / ${strength * 0.42})`);
    gradient.addColorStop(1, `rgb(${colour} / 0)`);
    ctx.globalCompositeOperation = operation;
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
  };

  if (sun > 0.003) {
    // Light bounced off the wall lifts the shadow around it.
    glow(light, Math.max(w, h) * 1.35, 0.3 * sun, "0 0 0", "destination-out");

    // The window: panes stay upright on the wall, their top and bottom edges fall with the sun.
    const halfW = w * SPILL;
    const halfH = h * 0.6;
    const centre = x + lean * w;
    const point = (u: number, v: number) =>
      [centre + u * halfW, y + v * halfH * (1 + 0.12 * u * Math.sign(slant)) + slant * u * halfW] as const;
    ctx.beginPath();
    for (let column = 0; column < COLUMNS; column++) {
      for (let row = 0; row < ROWS; row++) {
        const left = -1 + (2 * column) / COLUMNS + BAR;
        const right = -1 + (2 * (column + 1)) / COLUMNS - BAR;
        const top = -1 + (2 * row) / ROWS + BAR;
        const bottom = -1 + (2 * (row + 1)) / ROWS - BAR;
        ctx.moveTo(...point(left, top));
        ctx.lineTo(...point(right, top));
        ctx.lineTo(...point(right, bottom));
        ctx.lineTo(...point(left, bottom));
        ctx.closePath();
      }
    }
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgb(0 0 0 / ${sun})`;
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = `rgb(${rgb} / ${stain * sun})`;
    ctx.fill();
  }

  if (source && screen > 0.003) {
    const reach = Math.max(source.w, source.h);
    glow(source, reach * 1.2, 0.5 * screen, "0 0 0", "destination-out");
    glow(source, reach * 1.1, 0.14 * screen, "110 190 235", "source-over");
    // The screen itself, short of its bezel so the soft edge doesn't light the wall behind it.
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = `rgb(0 0 0 / ${screen})`;
    ctx.fillRect(source.x - source.w / 2 + BEZEL, source.y - source.h / 2 + BEZEL, source.w - BEZEL * 2, source.h - BEZEL * 2);
  }
}

/**
 * A studio wall with one window. Children marked `data-light="…"` are what the
 * light falls on, in order: as the page scrolls, the window's patch of sun
 * crosses the wall from one to the next, its slant and colour turning with the
 * day, until after dark the only light left is the last photograph itself.
 *
 * The shadow is a layer over the wall, so whatever lies on the wall is really
 * lit. Text people have to read goes above it (`relative z-20`).
 *
 * The light is a pure function of where the page is, redrawn on scroll and
 * resize, with nothing pinned or measured ahead, so it can't be left out of
 * step. The same on every screen size. Reduced motion: the light comes up on
 * each photograph in place instead of travelling. No-JS: the wall is evenly lit.
 */
export function WindowLight({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      const shade = shadeRef.current;
      const canvas = shade?.querySelector("canvas");
      const ctx = canvas?.getContext("2d");
      if (!root || !shade || !canvas || !ctx) return;

      const stops = Array.from(root.querySelectorAll<HTMLElement>("[data-light]"));
      const shadows = Array.from(root.querySelectorAll<HTMLElement>("[data-cast-shadow]"));
      const reduced = window.matchMedia(MOTION.reduced);
      /** 0 before the sun reaches the window, 1 once it's in. Runs once, on load. */
      const arrival = { sun: 0 };

      const draw = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height || !stops.length) return;
        const w = Math.round(width * SCALE);
        const h = Math.round(height * SCALE);
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        // The layer's own box, not the canvas's: the canvas is let out past it to hide its soft edge.
        const box = canvas.parentElement!.getBoundingClientRect();
        if (box.bottom < 0 || box.top > window.innerHeight) return;
        const bleed = (width - box.width) / 2;
        const light = lightAt(stops, box.top - bleed, height, !reduced.matches);
        light.x += bleed - box.left;
        if (light.source) light.source = { ...light.source, x: light.source.x + bleed - box.left };
        light.sun *= arrival.sun;
        light.screen *= arrival.sun;
        if (!reduced.matches) light.x -= (1 - arrival.sun) * width * 0.16;
        drawLight(ctx, light, width, height);
        for (const shadow of shadows) {
          shadow.style.transform = `translate(${(light.slant * 56).toFixed(1)}px, ${(10 + Math.abs(light.slant) * 26).toFixed(1)}px)`;
          shadow.style.opacity = (light.sun * 0.85).toFixed(2);
        }
        shade.style.background = "none";
      };

      const tween = gsap.to(arrival, { sun: 1, duration: reduced.matches ? 0.6 : 2.4, ease: "power2.out", onUpdate: draw });
      const resize = new ResizeObserver(draw);
      resize.observe(root);
      window.addEventListener("scroll", draw, { passive: true });
      window.addEventListener("resize", draw);
      window.addEventListener("pageshow", draw);
      reduced.addEventListener("change", draw);
      draw();

      return () => {
        tween.kill();
        resize.disconnect();
        window.removeEventListener("scroll", draw);
        window.removeEventListener("resize", draw);
        window.removeEventListener("pageshow", draw);
        reduced.removeEventListener("change", draw);
        shade.style.background = "";
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={cn("wall relative isolate overflow-x-clip", className)}>
      {children}
      {/* In shadow from the first paint, so the page never flashes fully lit before the light is drawn. */}
      <div ref={shadeRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 [.js_&]:bg-[rgb(8_7_7/0.74)]">
        <div className="sticky top-0 h-lvh max-h-full overflow-hidden">
          <canvas className="absolute -inset-3 size-[calc(100%+1.5rem)] blur-[5px]" />
        </div>
      </div>
      {/* The wall runs out into the page's own dark. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[26svh] bg-gradient-to-t from-background to-transparent"
      />
    </div>
  );
}

/**
 * A heading written on the wall: the window's light really falls across the
 * letters. A faint copy above the shadow keeps it readable where it's dark.
 */
export function WallHeading({ as: Tag, children, className, id }: { as: "h1" | "h2"; children: string; className?: string; id?: string }) {
  return (
    <div className={cn("relative", className)}>
      <Tag id={id} className="text-balance">
        {children}
      </Tag>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 block text-balance opacity-45 select-none [html:not(.js)_&]:hidden"
      >
        {children}
      </span>
    </div>
  );
}
