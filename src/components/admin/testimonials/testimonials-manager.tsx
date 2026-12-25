"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { testimonialService } from "@/features/testimonials/testimonial.service";
import type { Testimonial, TestimonialScope } from "@/types/engagement";
import { useCollection } from "../admin-data-provider";
import { ConfirmDelete, EmptyState, PageHeader, Pagination, Panel, SearchInput, usePagination } from "../admin-ui";
import { RowActions } from "../row-actions";
import { TestimonialDialog } from "./testimonial-dialog";

export function TestimonialsManager() {
  const { items, upsert, remove } = useCollection("testimonials");
  const [search, setSearch] = useState("");
  const [scope, setScope] = useState<"all" | TestimonialScope>("all");
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<Testimonial | null>(null);

  const query = search.trim().toLowerCase();
  const filtered = items
    .filter((t) => scope === "all" || t.scope === scope)
    .filter((t) => !query || `${t.quote} ${t.author} ${t.context}`.toLowerCase().includes(query))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt));
  const pagination = usePagination(filtered, 8);

  const openEditor = (testimonial: Testimonial | null) => {
    setEditing(testimonial);
    setDialogOpen(true);
  };

  async function publish(testimonial: Testimonial, published: boolean) {
    try {
      upsert(await testimonialService.update(testimonial, { published }));
      toast.success(published ? "Quote published" : "Quote hidden from the site");
    } catch {
      toast.error("That change couldn't be saved. Try again.");
    }
  }

  return (
    <>
      <PageHeader
        title="Testimonials"
        description="Kind words from clients and couples. Only publish a quote with the person's permission."
        actions={
          <Button onClick={() => openEditor(null)}>
            <Plus aria-hidden="true" /> New quote
          </Button>
        }
      />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} label="Search testimonials" placeholder="Search quote or name…" />
          <Select value={scope} onValueChange={(value) => setScope(value as typeof scope)}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-40" aria-label="Filter by site">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Both sites</SelectItem>
              <SelectItem value="agency">Saki Creatives</SelectItem>
              <SelectItem value="wedding">Saki Weddings</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "quote" : "quotes"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No quotes match" description="Try a different search, or show both sites." />
        ) : (
          <ul className="divide-y divide-border">
            {pagination.visible.map((t) => (
              <li key={t.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:p-5">
                <figure className="min-w-0 flex-1">
                  <blockquote className="max-w-[62ch] font-display text-lg leading-snug">&ldquo;{t.quote}&rdquo;</blockquote>
                  <figcaption className="mt-2 text-sm text-muted-foreground">
                    <span className="text-foreground">{t.author}</span>, {t.context}
                    <span className="block text-xs">
                      {t.scope === "wedding" ? "Saki Weddings" : "Saki Creatives"}
                      {t.featured ? ", featured on the home page" : ""}
                    </span>
                  </figcaption>
                </figure>
                <div className="flex shrink-0 items-center justify-between gap-4">
                  <label className="flex min-h-9 items-center gap-2 text-sm">
                    <Switch
                      checked={t.published}
                      onCheckedChange={(checked) => publish(t, checked)}
                      aria-label={`Publish the quote from ${t.author}, ${t.context}`}
                    />
                    Published
                  </label>
                  <RowActions
                    label={`the quote from ${t.author}, ${t.context}`}
                    actions={[
                      { label: "Edit", onSelect: () => openEditor(t) },
                      { label: "Delete", onSelect: () => setDeleting(t), destructive: true, separatorBefore: true },
                    ]}
                  />
                </div>
              </li>
            ))}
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

      <TestimonialDialog open={dialogOpen} onOpenChange={setDialogOpen} testimonial={editing} onSaved={upsert} />
      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete the quote from ${deleting?.author ?? ""}?`}
        description="It will be removed from this demo session. Refreshing restores the sample data."
        onConfirm={async () => {
          if (!deleting) return;
          await testimonialService.remove(deleting.id);
          remove(deleting.id);
          toast.success("Quote deleted");
        }}
      />
    </>
  );
}
