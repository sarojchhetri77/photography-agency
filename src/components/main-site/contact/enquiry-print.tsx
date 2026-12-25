"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { getLenis } from "@/components/animations/smooth-scroll";
import { Photo } from "@/components/shared/photo";
import { siteConfig } from "@/config/site";
import type { GeneralEnquiryInput } from "@/features/enquiries/schema";
import { MOTION, ScrollTrigger, gsap, useGSAP } from "@/lib/gsap";
import type { MediaAsset } from "@/types/media";
import { EnquiryForm } from "./enquiry-form";

interface EnquiryPrintProps {
  /** The photograph the print shows when the page opens. */
  cover: MediaAsset;
  /** What it shows once an enquiry has gone, by type of photography. Falls back to the cover. */
  photographs: Record<string, MediaAsset>;
  responseTime: string;
  studio: { name: string; address: string; city: string };
}

/** Turns a sheet over, changing what's on it while it is edge-on. */
function turnSheet(sheet: HTMLElement, shade: HTMLElement, onEdge: () => void) {
  return gsap
    .timeline()
    .set(sheet, { transformPerspective: 2400 })
    .to(sheet, { rotationY: 90, scale: 0.95, duration: 0.55, ease: "power2.in" })
    .to(shade, { opacity: 0.4, duration: 0.55, ease: "power2.in" }, "<")
    .call(onEdge)
    .set(sheet, { rotationY: -90 })
    .to(sheet, { rotationY: 0, scale: 1, duration: 0.85, ease: "power3.out" })
    .to(shade, { opacity: 0, duration: 0.6, ease: "power2.out" }, "<")
    .set(sheet, { clearProps: "transform" });
}

/** Clear of the fixed header, with a little air. */
const HEADER = 104;

/**
 * A photographic print you write on the back of. The page opens on the
 * photograph; it turns over, and its back is the enquiry form, stamped with the
 * studio's address the way prints are. Sending turns it face up again, on a
 * photograph of the kind that was asked for, with the thank-you in its margin.
 *
 * One sheet is turned edge-on, its content changed while there is nothing to
 * see, and turned on: the page only ever holds the side that's showing. The
 * opening photograph lies over the form, so the form is there from the start
 * (starting to use it finishes the turn). The same on every screen size.
 * Reduced motion: the form straight away, no turning. No-JS: the same.
 */
export function EnquiryPrint({ cover, photographs, responseTime, studio }: EnquiryPrintProps) {
  const ref = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const shadeRef = useRef<HTMLDivElement>(null);
  const thanksRef = useRef<HTMLDivElement>(null);
  /** The opening turn happens once, not again on coming back to the page. */
  const opened = useRef(false);
  const [sent, setSent] = useState<{ name: string; service: string } | null>(null);
  /** The opening photograph is only for the first look: a sheet that has been written on starts on its back. */
  const [fresh, setFresh] = useState(true);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.ok, () => {
        const sheet = sheetRef.current;
        const face = coverRef.current;
        const shade = shadeRef.current;
        if (!sheet || !face || !shade) return;
        const reveal = () => {
          opened.current = true;
          face.style.display = "none";
        };
        // Already turned, or the page took so long to start that the photograph gave way by itself.
        if (opened.current || getComputedStyle(face).visibility === "hidden") return reveal();

        const turn = turnSheet(sheet, shade, reveal).pause();
        const wait = gsap.delayedCall(1.1, () => turn.play()).pause();
        ScrollTrigger.create({ trigger: ref.current, start: "top 82%", once: true, onEnter: () => wait.play() });
        const finish = () => {
          wait.kill();
          turn.progress(1);
        };
        sheet.addEventListener("focusin", finish, { once: true });
        return () => sheet.removeEventListener("focusin", finish);
      });
    },
    { scope: ref },
  );

  /** Changes sides, turning the sheet if motion is welcome. Settles when the new side is up. */
  const turnTo = async (change: () => void) => {
    const sheet = sheetRef.current;
    const shade = shadeRef.current;
    if (!sheet || !shade || window.matchMedia(MOTION.reduced).matches) return change();
    await turnSheet(sheet, shade, change);
  };

  /** The two sides differ in height, so bring the top of the sheet back into view while it is edge-on. */
  const settle = () => {
    const top = ref.current!.getBoundingClientRect().top;
    if (top >= 0 && top < window.innerHeight * 0.4) return;
    const y = Math.max(0, top + window.scrollY - HEADER);
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
  };

  const onSent = (values: GeneralEnquiryInput) =>
    turnTo(() => {
      flushSync(() => {
        setSent({ name: values.name.trim().split(" ")[0]!, service: values.service });
        setFresh(false);
      });
      settle();
      thanksRef.current?.focus({ preventScroll: true });
    });

  const writeAnother = () =>
    turnTo(() => {
      flushSync(() => setSent(null));
      settle();
      ref.current?.querySelector<HTMLInputElement>("input")?.focus({ preventScroll: true });
    });

  const front = sent ? (photographs[sent.service] ?? cover) : cover;

  return (
    <div ref={ref} className="relative">
      <div ref={sheetRef} className="print-paper relative shadow-[0_40px_80px_-30px_rgb(0_0_0/0.8)]">
        {sent ? (
          <div className="grid p-3 sm:grid-cols-2 sm:p-5">
            <div className="relative aspect-[4/5] max-h-[58svh] w-full overflow-hidden sm:max-h-none">
              <Photo image={front} sizes="(min-width: 1024px) 27vw, (min-width: 640px) 45vw, 92vw" layout="fill" label="minimal" />
            </div>
            <div ref={thanksRef} tabIndex={-1} role="status" className="self-end px-2 pt-8 pb-7 outline-none sm:px-9 sm:pb-6 lg:px-10">
              <h2 className="font-display text-display-md">
                <span className="whitespace-nowrap">Thank you,</span> {sent.name}.
              </h2>
              {siteConfig.demoMode ? (
                <p className="mt-4 max-w-[58ch] font-sans leading-relaxed text-pretty">
                  Your enquiry is complete, but this is a preview build:{" "}
                  <strong className="font-semibold">nothing was sent and no email will arrive</strong>. A copy was kept in this browser, so
                  you can see it in the{" "}
                  <Link href="/admin/enquiries" className="link-underline">
                    demo admin inbox
                  </Link>
                  .
                </p>
              ) : (
                <p className="mt-4 max-w-[58ch] font-sans leading-relaxed">We&rsquo;ll reply {responseTime}.</p>
              )}
              <button type="button" onClick={writeAnother} className="mt-4 inline-flex min-h-11 items-center font-sans text-[var(--stamp)]">
                <span className="link-underline">Write another enquiry</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="print-back px-5 py-9 sm:p-12 lg:p-14">
            <EnquiryForm onSent={onSent}>
              <Stamp studio={studio} />
            </EnquiryForm>
          </div>
        )}

        {fresh ? (
          <div
            ref={coverRef}
            aria-hidden="true"
            className="print-paper print-cover pointer-events-none absolute inset-0 hidden flex-col p-3 sm:p-5 live:flex"
          >
            <div className="relative aspect-[3/4] max-h-full w-full overflow-hidden">
              <Photo image={cover} sizes="(min-width: 1024px) 56vw, 92vw" layout="fill" label="none" preload />
            </div>
          </div>
        ) : null}
        <div ref={shadeRef} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-black opacity-0" />
      </div>
    </div>
  );
}

/** The studio's rubber stamp, as on the back of every print that leaves it. */
function Stamp({ studio }: { studio: EnquiryPrintProps["studio"] }) {
  return (
    <address className="w-fit -rotate-3 border-2 border-current px-5 pt-3 pb-3.5 text-center font-sans text-sm leading-snug text-[var(--stamp)] not-italic opacity-90 outline-1 outline-offset-3 outline-current">
      <span className="mb-1 block font-display text-2xl leading-tight">{studio.name}</span>
      {studio.address}
      <br />
      {studio.city}
      <br />
      Visits by appointment
    </address>
  );
}
