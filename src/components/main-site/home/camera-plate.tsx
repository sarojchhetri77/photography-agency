"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A camera photographed lens-on. `lens` is the centre of the front glass as
 * fractions of the image, and `glass` its radius as a fraction of the image width.
 */
export interface LensCamera {
  src: string;
  lens: { x: number; y: number };
  glass: number;
}

/**
 * The lens-on camera shot, composed for a viewport-sized box: the lens sits at
 * the centre, darkened, with a studio falloff into the page. Shared by the
 * studio intro (where it travels down the page) and "Through the lens" (where
 * the push-in happens), so the handoff between the two is pixel-identical.
 */
export function CameraPlate({ camera, promote = true }: { camera: LensCamera; promote?: boolean }) {
  return (
    <>
      <div
        data-lens-camera-zoom=""
        className={cn("absolute top-1/2 left-1/2 aspect-[3/2] w-[max(88vw,132svh)]", promote && "will-change-transform")}
        style={{
          translate: `${-camera.lens.x * 100}% ${-camera.lens.y * 100}%`,
          transformOrigin: `${camera.lens.x * 100}% ${camera.lens.y * 100}%`,
        }}
      >
        {/* Decoded up front (sync + decode()) so Chrome never paints it in
            half-decoded tiles as it scrolls in; 2048px is plenty under the falloff. */}
        <Image
          src={camera.src}
          alt=""
          fill
          sizes="1024px"
          decoding="sync"
          onLoad={(event) => void event.currentTarget.decode().catch(() => {})}
          className="object-cover"
        />
      </div>
      {/* exposure: darken with a flat layer instead of a filter on the scaled image */}
      <div data-camera-shade="" className="absolute inset-0 bg-black/40" />
      {/* studio falloff into the page */}
      <div
        data-camera-falloff=""
        className="absolute inset-0 bg-[radial-gradient(ellipse_42%_50%_at_50%_50%,transparent_24%,var(--background)_100%)]"
      />
    </>
  );
}
