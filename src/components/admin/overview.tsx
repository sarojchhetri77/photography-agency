"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { coupleNames, formatDate } from "@/lib/format";
import { useCollection, useEnquiries } from "./admin-data-provider";
import { PageHeader, Panel } from "./admin-ui";
import { EnquirySheet, EnquiryStatusSelect, enquiryDate, enquiryNames, enquirySubject } from "./enquiries/enquiry-sheet";

const never = () => () => {};
/** Today as YYYY-MM-DD, or "" until the page is running in the browser: the server's copy is built ahead of time. */
const useToday = () =>
  useSyncExternalStore(
    never,
    () => new Date().toISOString().slice(0, 10),
    () => "",
  );

const WAITING_SHOWN = 6;

/** What needs doing today: who is waiting for a reply, which dates are booked, what is unfinished. */
export function Overview() {
  const { enquiries } = useEnquiries();
  const { items: projects } = useCollection("projects");
  const { items: weddings } = useCollection("weddings");
  const [openId, setOpenId] = useState<string | null>(null);
  const today = useToday();

  // The longest wait first.
  const waiting = enquiries.filter((entry) => entry.status === "new").toReversed();
  const booked = enquiries
    .flatMap((entry) => {
      const date = enquiryDate(entry);
      return entry.status === "booked" && date && today && date >= today ? [{ entry, date }] : [];
    })
    .toSorted((a, b) => a.date.localeCompare(b.date));
  const drafts = [
    ...projects.filter((p) => p.status === "draft").map((p) => ({ id: p.id, name: p.title, kind: "Project", href: "/admin/portfolio" })),
    ...weddings
      .filter((w) => w.status === "draft")
      .map((w) => ({ id: w.id, name: coupleNames(w), kind: "Wedding", href: "/admin/weddings" })),
  ];

  return (
    <>
      <PageHeader
        title={
          waiting.length
            ? `${waiting.length} ${waiting.length === 1 ? "person is" : "people are"} waiting for a reply`
            : "Everyone has a reply"
        }
        description={`${projects.length} projects and ${weddings.length} wedding stories in the studio, ${drafts.length} still in drafts.`}
      />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section aria-labelledby="waiting-title" className="min-w-0">
          <div className="mb-3 flex items-baseline justify-between gap-4">
            <h2 id="waiting-title" className="font-display text-xl">
              Longest wait first
            </h2>
            <Link
              href="/admin/enquiries"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              All enquiries
            </Link>
          </div>
          <Panel>
            {waiting.length ? (
              <ol className="divide-y divide-border">
                {waiting.slice(0, WAITING_SHOWN).map((entry) => (
                  <li
                    key={entry.id}
                    className="relative flex items-start justify-between gap-4 px-4 py-4 transition-colors hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setOpenId(entry.id)}
                        className="text-left font-medium after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
                      >
                        {enquiryNames(entry)}
                      </button>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {enquirySubject(entry)}
                        {entry.location ? ` in ${entry.location}` : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">Since {formatDate(entry.createdAt)}</p>
                    </div>
                    <div className="relative z-[1] shrink-0">
                      <EnquiryStatusSelect enquiry={entry} />
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="px-4 py-10 text-center text-sm text-muted-foreground">New enquiries from both sites appear here.</p>
            )}
            {waiting.length > WAITING_SHOWN ? (
              <p className="border-t border-border px-4 py-3 text-sm text-muted-foreground">and {waiting.length - WAITING_SHOWN} more</p>
            ) : null}
          </Panel>
        </section>

        <div className="min-w-0 space-y-8">
          <section aria-labelledby="booked-title">
            <h2 id="booked-title" className="mb-3 font-display text-xl">
              Booked dates
            </h2>
            <Panel>
              {booked.length ? (
                <ol className="divide-y divide-border">
                  {booked.slice(0, 6).map(({ entry, date }) => (
                    <li key={entry.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(entry.id)}
                        className="grid w-full grid-cols-[6.5rem_1fr] gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-muted/40"
                      >
                        <time dateTime={date} className="tabular-nums">
                          {formatDate(date, "short")}
                        </time>
                        <span className="min-w-0">
                          <span className="block truncate">{enquiryNames(entry)}</span>
                          <span className="block truncate text-muted-foreground">{entry.location ?? enquirySubject(entry)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="px-4 py-6 text-sm text-muted-foreground">Mark an enquiry as booked and its date appears here.</p>
              )}
            </Panel>
          </section>

          {drafts.length ? (
            <section aria-labelledby="drafts-title">
              <h2 id="drafts-title" className="mb-3 font-display text-xl">
                Still in drafts
              </h2>
              <Panel>
                <ul className="divide-y divide-border">
                  {drafts.map((draft) => (
                    <li key={draft.id}>
                      <Link
                        href={draft.href}
                        className="flex items-baseline justify-between gap-4 px-4 py-3 text-sm transition-colors hover:bg-muted/40"
                      >
                        <span className="min-w-0 truncate">{draft.name}</span>
                        <span className="shrink-0 text-muted-foreground">{draft.kind}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Panel>
            </section>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href="/admin/portfolio">Manage projects</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/admin/weddings">Manage weddings</Link>
            </Button>
          </div>
        </div>
      </div>

      <EnquirySheet id={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
