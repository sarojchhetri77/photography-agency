"use client";

import { Mail, Phone } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { enquiryService } from "@/features/enquiries/enquiry.service";
import { formatDate, formatNumber } from "@/lib/format";
import { ENQUIRY_STATUSES, type Enquiry, type EnquiryStatus } from "@/types/engagement";
import { useEnquiries } from "../admin-data-provider";
import { ConfirmDelete, StatusBadge } from "../admin-ui";

/** "Isabel Costa & Rui Mendes" for a wedding, one name otherwise. */
export const enquiryNames = (enquiry: Enquiry) => (enquiry.kind === "wedding" ? `${enquiry.name} & ${enquiry.partnerName}` : enquiry.name);

export const enquirySubject = (enquiry: Enquiry) => (enquiry.kind === "wedding" ? "Wedding" : enquiry.service);

/** The day the client is asking about, if they gave one. */
export const enquiryDate = (enquiry: Enquiry) => (enquiry.kind === "wedding" ? enquiry.weddingDate : enquiry.eventDate);

export function useEnquiryStatus() {
  const { upsert } = useEnquiries();
  return async (enquiry: Enquiry, status: EnquiryStatus) => {
    try {
      upsert(await enquiryService.updateStatus(enquiry, status));
      toast.success(`${enquiryNames(enquiry)} marked ${status}`);
    } catch {
      toast.error("The status couldn't be changed. Try again.");
    }
  };
}

export function EnquiryStatusSelect({ enquiry }: { enquiry: Enquiry }) {
  const setStatus = useEnquiryStatus();
  return (
    <Select value={enquiry.status} onValueChange={(value) => setStatus(enquiry, value as EnquiryStatus)}>
      <SelectTrigger
        size="sm"
        className="h-8 border-transparent bg-transparent px-1 shadow-none hover:bg-muted"
        aria-label={`Status of the enquiry from ${enquiryNames(enquiry)}`}
      >
        <StatusBadge status={enquiry.status} />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        {ENQUIRY_STATUSES.map((status) => (
          <SelectItem key={status} value={status} className="capitalize">
            {status}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** One enquiry in full, with what you can do about it. */
export function EnquirySheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const { enquiries, remove } = useEnquiries();
  const [deleting, setDeleting] = useState(false);
  const setStatus = useEnquiryStatus();
  const enquiry = enquiries.find((entry) => entry.id === id);

  return (
    <Sheet open={Boolean(enquiry)} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg">
        {enquiry ? (
          <>
            <div className="border-b border-border p-6 pr-14">
              <SheetTitle className="font-display text-2xl leading-tight font-normal">{enquiryNames(enquiry)}</SheetTitle>
              <SheetDescription className="mt-1.5">
                {enquirySubject(enquiry)}, received {formatDate(enquiry.createdAt)}
                {enquiry.source === "demo-form" ? ". Sent from the form in this browser" : ""}
              </SheetDescription>
            </div>

            <div className="flex-1 space-y-8 overflow-y-auto p-6" data-lenis-prevent>
              <p className="max-w-[60ch] text-[0.9375rem] leading-relaxed whitespace-pre-wrap">
                {enquiry.message || <span className="text-muted-foreground">No message. Everything they told us is below.</span>}
              </p>

              <dl className="grid grid-cols-[8.5rem_1fr] gap-y-3 border-t border-border pt-6 text-sm">
                {details(enquiry).map(([term, detail]) => (
                  <div key={term} className="contents">
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="min-w-0 break-words">{detail}</dd>
                  </div>
                ))}
              </dl>

              <div className="space-y-2 border-t border-border pt-6">
                <p id="enquiry-status" className="text-sm text-muted-foreground">
                  Where this stands
                </p>
                <div role="group" aria-labelledby="enquiry-status" className="flex flex-wrap gap-2">
                  {ENQUIRY_STATUSES.map((status) => (
                    <Button
                      key={status}
                      size="sm"
                      variant={enquiry.status === status ? "default" : "outline"}
                      aria-pressed={enquiry.status === status}
                      onClick={() => enquiry.status !== status && setStatus(enquiry, status)}
                      className="h-9 capitalize"
                    >
                      {status}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/40 p-4">
              <Button asChild>
                <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Your enquiry: ${enquirySubject(enquiry)}`)}`}>
                  <Mail aria-hidden="true" /> Reply by email
                </a>
              </Button>
              {enquiry.phone ? (
                <Button asChild variant="outline">
                  <a href={`tel:${enquiry.phone.replace(/[^+\d]/g, "")}`}>
                    <Phone aria-hidden="true" /> Call
                  </a>
                </Button>
              ) : null}
              <Button variant="ghost" className="ml-auto text-destructive hover:text-destructive" onClick={() => setDeleting(true)}>
                Delete
              </Button>
            </div>

            <ConfirmDelete
              open={deleting}
              onOpenChange={setDeleting}
              title={`Delete the enquiry from ${enquiryNames(enquiry)}?`}
              description={
                enquiry.source === "demo-form"
                  ? "It was sent from this browser, so it can't be restored."
                  : "It will be removed from this demo session. Refreshing restores the sample data."
              }
              onConfirm={async () => {
                await enquiryService.remove(enquiry.id);
                remove(enquiry.id);
                toast.success("Enquiry deleted");
                onClose();
              }}
            />
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function details(enquiry: Enquiry): Array<[string, string]> {
  const rows: Array<[string, string | undefined]> =
    enquiry.kind === "wedding"
      ? [
          ["Wedding date", formatDate(enquiry.weddingDate)],
          ["Venue", enquiry.venue],
          ["Location", enquiry.location],
          ["Guests", formatNumber(enquiry.guestCount)],
          ["Would like", enquiry.services.join(", ")],
          ["Budget", enquiry.budget],
        ]
      : [
          ["Photography", enquiry.service],
          ["Date", enquiry.eventDate ? formatDate(enquiry.eventDate) : undefined],
          ["Location", enquiry.location],
        ];
  rows.push(["Email", enquiry.email], ["Phone", enquiry.phone]);
  return rows.filter((row): row is [string, string] => Boolean(row[1]));
}
