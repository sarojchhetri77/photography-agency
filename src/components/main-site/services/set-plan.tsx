"use client";

import { useRef, useState } from "react";
import { MOTION, gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { ROOM, beamPath, nearestTurn, setupFor, setupKey, shadowPath, viewPath, type Rig, type SetupKey } from "./setups";

const SIZE = ROOM.max - ROOM.min;
/** The sheet cropped to what's drawn: the left wall sits on the page's margin, with room above and to the right for a sun. */
const VIEW = `${ROOM.min - 4} 8 418 420`;

const place = (x: number, y: number, deg: number) => `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(1)})`;

/**
 * A studio floor drawn from above, as a photographer sketches a lighting plan.
 * The light, camera, sitter and shadow are the same few pieces throughout:
 * when `slug` changes they are carried to their marks for that service while
 * the light dims and comes back up, and the fixed set (doorway, window, table,
 * stairs) is struck and replaced. Decorative: callers give the setup's note as text.
 *
 * Reduced motion: each setup simply replaces the last. No JS: the first one.
 */
export function SetPlan({ slug, className }: { slug: string; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const active = setupKey(slug);
  // The first setup is what the server draws; GSAP owns these attributes afterwards, so they must not change between renders.
  const [first] = useState(() => setupFor(slug).rig);
  const now = useRef<(Rig & { level: number }) | null>(null);

  useGSAP(
    () => {
      const svg = ref.current;
      if (!svg) return;
      const part = <T extends SVGElement>(name: string) => svg.querySelector<T>(`[data-part="${name}"]`)!;
      const parts = {
        glow: part<SVGRadialGradientElement>("glow"),
        start: part("glow-start"),
        light: part("light"),
        core: part("core"),
        edge: part("edge"),
        shadow: part("shadow"),
        view: part("view"),
        camera: part("camera"),
        sitter: part("sitter"),
      };

      const draw = () => {
        const r = now.current!;
        parts.glow.setAttribute("cx", r.lx.toFixed(1));
        parts.glow.setAttribute("cy", r.ly.toFixed(1));
        parts.glow.setAttribute("r", r.far.toFixed(1));
        parts.start.setAttribute("offset", (r.near / r.far).toFixed(3));
        parts.core.setAttribute("d", beamPath(r));
        parts.edge.setAttribute("d", beamPath(r, r.soft));
        parts.shadow.setAttribute("d", shadowPath(r));
        parts.shadow.setAttribute("opacity", r.shade.toFixed(2));
        parts.view.setAttribute("d", viewPath(r));
        parts.camera.setAttribute("transform", place(r.cx, r.cy, r.aim));
        parts.sitter.setAttribute("transform", place(r.sx, r.sy, r.face));
        parts.sitter.setAttribute("opacity", r.sitter.toFixed(2));
        parts.light.setAttribute("opacity", r.level.toFixed(3));
      };

      const target = setupFor(active).rig;
      const still = window.matchMedia(MOTION.reduced).matches;

      if (!now.current) {
        now.current = { ...target, level: 1 };
        draw();
        // On load the lamp strikes: a flicker, then it holds.
        if (!still) {
          gsap.fromTo(
            now.current,
            { level: 0 },
            { keyframes: { level: [0, 0.55, 0.12, 0.8, 1], ease: "none" }, duration: 0.9, delay: 0.55, onUpdate: draw },
          );
        }
        return;
      }

      const rig = now.current;
      gsap.killTweensOf(rig);
      if (still) {
        Object.assign(rig, target, { level: 1 });
        draw();
        return;
      }
      gsap
        .timeline({ onUpdate: draw })
        .to(
          rig,
          { ...target, dir: nearestTurn(rig.dir, target.dir), aim: nearestTurn(rig.aim, target.aim), duration: 1.15, ease: "power3.inOut" },
          0,
        )
        .to(rig, { level: 0.3, duration: 0.45, ease: "power2.in" }, 0)
        .to(rig, { level: 1, duration: 0.6, ease: "power2.out" }, 0.6);
    },
    { dependencies: [active] },
  );

  return (
    <svg
      ref={ref}
      viewBox={VIEW}
      preserveAspectRatio="xMinYMax meet"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("font-sans text-foreground max-lg:stroke-2", className)}
    >
      <defs>
        <radialGradient data-part="glow" id="plan-glow" gradientUnits="userSpaceOnUse" cx={first.lx} cy={first.ly} r={first.far}>
          <stop data-part="glow-start" offset={(first.near / first.far).toFixed(3)} stopColor="#f0d9a8" stopOpacity={0.62} />
          <stop offset="1" stopColor="#f0d9a8" stopOpacity={0} />
        </radialGradient>
        <clipPath id="plan-room">
          <rect x={ROOM.min} y={ROOM.min} width={SIZE} height={SIZE} />
        </clipPath>
      </defs>

      {/* The floor, then the light on it. */}
      <rect x={ROOM.min} y={ROOM.min} width={SIZE} height={SIZE} fill="var(--surface)" fillOpacity={0.55} stroke="none" />
      <g clipPath="url(#plan-room)" stroke="none">
        <g data-part="light">
          <path data-part="edge" d={beamPath(first, first.soft)} fill="url(#plan-glow)" opacity={0.45} />
          <path data-part="core" d={beamPath(first)} fill="url(#plan-glow)" />
        </g>
        <path data-part="shadow" d={shadowPath(first)} fill="#191715" opacity={first.shade} />
      </g>

      <rect x={ROOM.min} y={ROOM.min} width={SIZE} height={SIZE} strokeWidth={2.5} strokeOpacity={0.6} />

      {(Object.keys(SETS) as SetupKey[]).map((key) => (
        <g
          key={key}
          className={cn(
            "transition-opacity motion-reduce:transition-none",
            key === active ? "opacity-100 delay-500 duration-700" : "opacity-0 duration-300",
          )}
        >
          {SETS[key]}
        </g>
      ))}

      <g data-part="sitter" transform={place(first.sx, first.sy, first.face)} opacity={first.sitter}>
        {/* Shoulders and head from above, facing right before rotation. */}
        <ellipse rx={8} ry={19} fill="#8b8274" stroke="none" />
        <circle cx={3} r={9} fill="var(--foreground)" stroke="none" />
      </g>

      <path data-part="view" d={viewPath(first)} strokeDasharray="1.5 6" strokeOpacity={0.75} />
      <g data-part="camera" transform={place(first.cx, first.cy, first.aim)}>
        <rect x={-13} y={-11} width={19} height={22} rx={2} fill="var(--foreground)" stroke="none" />
        <rect x={6} y={-6.5} width={11} height={13} rx={1} fill="var(--foreground)" stroke="none" />
      </g>
    </svg>
  );
}

/** Opens the outer wall for a window: the wall is cleared and the glass drawn as a double line. */
function Window({ side, from, to }: { side: "left" | "right" | "top"; from: number; to: number }) {
  const wall = side === "left" ? ROOM.min : side === "right" ? ROOM.max : ROOM.min;
  const line = (offset: number) => (side === "top" ? `M${from} ${wall + offset}H${to}` : `M${wall + offset} ${from}V${to}`);
  return (
    <>
      <path d={line(0)} stroke="var(--background)" strokeWidth={7} strokeLinecap="butt" />
      <path d={`${line(-2.5)}${line(2.5)}`} className="text-brand" stroke="currentColor" />
    </>
  );
}

function Sun({ x, y }: { x: number; y: number }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (r: number) => `${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`;
    return `M${p(10)}L${p(14.5)}`;
  }).join("");
  return (
    <g className="text-brand" stroke="currentColor">
      <circle cx={x} cy={y} r={6} />
      <path d={rays} />
    </g>
  );
}

/** Labels are for the large plan; at phone size they'd be too small to read. `lit`: written on the bright floor. */
function Label({ x, y, end = false, lit = false, children }: { x: number; y: number; end?: boolean; lit?: boolean; children: string }) {
  return (
    <text
      x={x}
      y={y}
      textAnchor={end ? "end" : "start"}
      fill={lit ? "var(--background)" : "var(--foreground)"}
      fillOpacity={lit ? 1 : 0.8}
      stroke="none"
      fontSize={10.5}
      className="max-lg:hidden"
    >
      {children}
    </text>
  );
}

const CHAIRS = [0, 1, 2, 3, 4, 5].map((i) => 166 + i * 36);

/** What stays put while a service is on: the walls, windows and furniture of each set. */
const SETS: Record<SetupKey, React.ReactNode> = {
  "editorial-fashion": (
    <>
      {/* A partition with a doorway, its door swung open. */}
      <path d={`M${ROOM.min} 182H206M274 182H${ROOM.max}`} strokeWidth={2.5} strokeOpacity={0.6} />
      <path d="M206 182V114" />
      <path d="M206 114A68 68 0 0 1 274 182" strokeOpacity={0.35} strokeDasharray="2 5" />
      {/* Lamp head and flag. */}
      <g className="text-brand" stroke="currentColor" transform="translate(388 280) rotate(209)">
        <path d="M-9 -7H2L11 -12V12L2 7H-9Z" fill="var(--background)" />
      </g>
      <path d="M334 250L354 230" strokeWidth={4} strokeLinecap="butt" />
      <Label x={388} y={312}>
        Light
      </Label>
      <Label x={352} y={222}>
        Flag
      </Label>
      <Label x={286} y={128}>
        Doorway
      </Label>
      <Label x={264} y={391}>
        Camera
      </Label>
    </>
  ),
  portraiture: (
    <>
      <Window side="left" from={137} to={263} />
      {/* Reflector, and the chair the photographer talks from. */}
      <path d="M306 152A78 78 0 0 1 306 260" strokeWidth={4} strokeLinecap="butt" />
      <rect x={156} y={288} width={24} height={24} rx={3} strokeOpacity={0.5} />
      <path d="M156 316H180" strokeOpacity={0.5} />
      <Label x={68} y={204} lit>
        North window
      </Label>
      <Label x={334} y={210}>
        Reflector
      </Label>
      <Label x={156} y={334}>
        Our chair
      </Label>
      <Label x={290} y={364}>
        Camera
      </Label>
    </>
  ),
  "brand-campaigns": (
    <>
      <Window side="top" from={262} to={372} />
      <Sun x={340} y={24} />
      <rect x={134} y={196} width={150} height={92} />
      <rect x={201} y={227} width={26} height={26} rx={2} fill="currentColor" stroke="none" />
      {/* A white board folded to throw light back into the shadow side. */}
      <path d="M92 196L104 242L92 288" strokeWidth={4} strokeLinejoin="miter" strokeLinecap="butt" />
      <Label x={362} y={28}>
        Sun
      </Label>
      <Label x={296} y={222}>
        Table
      </Label>
      <Label x={68} y={182}>
        White board
      </Label>
      <Label x={352} y={372}>
        Camera
      </Label>
    </>
  ),
  events: (
    <>
      <rect x={146} y={172} width={220} height={56} rx={2} />
      {CHAIRS.map((x) => (
        <g key={x} strokeOpacity={0.7}>
          <circle cx={x} cy={154} r={9} fill="var(--background)" />
          <circle cx={x} cy={246} r={9} fill="var(--background)" />
        </g>
      ))}
      {[176, 216, 256, 296, 336].map((x) => (
        <circle key={x} cx={x} cy={200} r={3.5} fill="#f0d9a8" stroke="none" />
      ))}
      <Label x={376} y={204}>
        Candles
      </Label>
      <Label x={126} y={390}>
        Long lens
      </Label>
    </>
  ),
  "interiors-architecture": (
    <>
      <Window side="right" from={130} to={230} />
      <Sun x={452} y={168} />
      {/* A stair: treads, and the arrow that points up it. */}
      <rect x={250} y={112} width={82} height={216} />
      <path d={Array.from({ length: 11 }, (_, i) => `M250 ${130 + i * 18}H332`).join("")} strokeOpacity={0.55} />
      <path d="M291 318V126M284 135L291 124L298 135" className="text-brand" stroke="currentColor" />
      <Label x={342} y={324}>
        Stair
      </Label>
      <Label x={416} y={122} end>
        South window
      </Label>
      <Label x={128} y={390}>
        Camera on a tripod
      </Label>
    </>
  ),
};
