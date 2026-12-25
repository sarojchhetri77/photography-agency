"use client";

import { useDeferredValue, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { ENQUIRY_STATUSES, type EnquiryKind, type EnquiryStatus } from "@/types/engagement";
import { useEnquiries } from "../admin-data-provider";
import { EmptyState, PageHeader, Pagination, Panel, SearchInput, usePagination } from "../admin-ui";
import { EnquirySheet, EnquiryStatusSelect, enquiryDate, enquiryNames, enquirySubject } from "./enquiry-sheet";

export function EnquiriesManager() {
  const { enquiries } = useEnquiries();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | EnquiryStatus>("all");
  const [kind, setKind] = useState<"all" | EnquiryKind>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const query = useDeferredValue(search).trim().toLowerCase();

  const matching = enquiries
    .filter((entry) => kind === "all" || entry.kind === kind)
    .filter(
      (entry) =>
        !query ||
        `${enquiryNames(entry)} ${entry.email} ${enquirySubject(entry)} ${entry.location ?? ""} ${entry.message}`
          .toLowerCase()
          .includes(query),
    );
  const filtered = matching.filter((entry) => status === "all" || entry.status === status);
  const pagination = usePagination(filtered, 10);

  return (
    <>
      <PageHeader title="Enquiries" description="Everything sent from the contact page and the wedding site, newest first." />

      <div role="group" aria-label="Filter by status" className="-mx-4 mb-4 flex gap-1 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {(["all", ...ENQUIRY_STATUSES] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => {
              setStatus(value);
              pagination.setPage(1);
            }}
            className={cn(
              "flex min-h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm capitalize transition-colors",
              status === value ? "bg-foreground text-background" : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {value}
            <span className="tabular-nums opacity-70">
              {value === "all" ? matching.length : matching.filter((entry) => entry.status === value).length}
            </span>
          </button>
        ))}
      </div>

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(value) => {
              setSearch(value);
              pagination.setPage(1);
            }}
            label="Search enquiries"
            placeholder="Search name, place, message…"
          />
          <Select
            value={kind}
            onValueChange={(value) => {
              setKind(value as typeof kind);
              pagination.setPage(1);
            }}
          >
            <SelectTrigger className="h-9 w-full bg-card sm:w-40" aria-label="Filter by site">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Both sites</SelectItem>
              <SelectItem value="general">Saki Creatives</SelectItem>
              <SelectItem value="wedding">Saki Weddings</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "enquiry" : "enquiries"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="Nothing here" description="No enquiry matches this search and status. Clear one of them to see more." />
        ) : (
          <ul className="divide-y divide-border">
            {pagination.visible.map((entry) => {
              const date = enquiryDate(entry);
              return (
                <li key={entry.id} className="relative flex items-start gap-4 px-4 py-4 transition-colors hover:bg-muted/40">
                  <div className="min-w-0 flex-1 md:grid md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] md:gap-6">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setOpenId(entry.id)}
                        className={cn(
                          "max-w-full truncate text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring",
                          entry.status === "new" && "font-semibold",
                        )}
                      >
                        {enquiryNames(entry)}
                      </button>
                      <p className="mt-0.5 truncate text-sm text-muted-foreground">
                        {enquirySubject(entry)}
                        {date ? `, ${formatDate(date, "short")}` : ""}
                      </p>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground md:mt-0">{entry.message || "No message"}</p>
                  </div>
                  <div className="relative z-[1] flex shrink-0 flex-col items-end gap-1">
                    <EnquiryStatusSelect enquiry={entry} />
                    <time dateTime={entry.createdAt} className="pr-1 text-xs text-muted-foreground tabular-nums">
                      {formatDate(entry.createdAt, "short")}
                    </time>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <Pagination
          page={pagination.page}
          pageCount={pagination.pageCount}
          total={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={pagination.setPage}
        />
      </Panel>

      <EnquirySheet id={openId} onClose={() => setOpenId(null)} />
    </>
  );
}
