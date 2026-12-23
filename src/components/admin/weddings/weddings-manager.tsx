"use client";

import { Film, Plus } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { weddingService } from "@/features/weddings/wedding.service";
import { coupleNames, formatDate } from "@/lib/format";
import type { MediaAsset, PublishStatus } from "@/types/media";
import type { Wedding } from "@/types/wedding";
import { useCollection } from "../admin-data-provider";
import { ConfirmDelete, EmptyState, PageHeader, Pagination, Panel, SearchInput, StatusBadge, usePagination } from "../admin-ui";
import { GalleryManagerDialog } from "../gallery-manager";
import { RowActions } from "../row-actions";
import { WeddingDialog } from "./wedding-dialog";

export function WeddingsManager() {
  const { items: weddings, upsert, remove } = useCollection("weddings");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | PublishStatus>("all");
  const [editing, setEditing] = useState<Wedding | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [galleryFor, setGalleryFor] = useState<Wedding | null>(null);
  const [deleting, setDeleting] = useState<Wedding | null>(null);
  const deferredSearch = useDeferredValue(search);

  const query = deferredSearch.trim().toLowerCase();
  const filtered = weddings
    .filter((w) => status === "all" || w.status === status)
    .filter((w) => !query || `${coupleNames(w)} ${w.venue} ${w.location}`.toLowerCase().includes(query))
    .toSorted((a, b) => b.date.localeCompare(a.date));
  const pagination = usePagination(filtered, 6);

  async function patch(wedding: Wedding, changes: Partial<Wedding>, message: string) {
    try {
      upsert(await weddingService.update(wedding, changes));
      toast.success(message);
    } catch {
      toast.error("That change couldn't be saved. Try again.");
    }
  }

  async function saveGallery(wedding: Wedding, images: MediaAsset[]) {
    const sameSet = images.length === wedding.gallery.length && images.every((img) => wedding.gallery.some((g) => g.id === img.id));
    const saved = sameSet
      ? await weddingService.reorderGallery(wedding, images.map((img) => img.id))
      : await weddingService.update(wedding, { gallery: images });
    upsert(saved);
    toast.success("Gallery saved", { description: "The story page shows images in this order." });
  }

  const openEditor = (wedding: Wedding | null) => {
    setEditing(wedding);
    setDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Wedding stories"
        description="Stories on Saki Weddings. Featured stories appear in the homepage scroll story."
        actions={
          <Button onClick={() => openEditor(null)}>
            <Plus aria-hidden="true" /> New story
          </Button>
        }
      />

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} label="Search weddings" placeholder="Search couple, venue, place…" />
          <Select value={status} onValueChange={(v) => setStatus(v as typeof status)}>
            <SelectTrigger className="h-9 w-full bg-card sm:w-36" aria-label="Filter by status">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "story" : "stories"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState title="No stories match" description="Try a different search or status." />
        ) : (
          <ul className="divide-y divide-border">
            {pagination.visible.map((wedding) => (
              <li key={wedding.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                <div className="relative aspect-[3/2] w-full shrink-0 overflow-hidden rounded sm:w-32">
                  <Photo image={wedding.coverImage} sizes="128px" layout="fill" label="none" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <button type="button" onClick={() => openEditor(wedding)} className="font-display text-xl hover:underline">
                      {coupleNames(wedding)}
                    </button>
                    <StatusBadge status={wedding.status} />
                    {wedding.film ? (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Film className="size-3" aria-hidden="true" /> Film
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 truncate text-sm text-muted-foreground">
                    {wedding.venue}, {wedding.location}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
                    {formatDate(wedding.date)}, {wedding.gallery.length} images, {wedding.chapters.length} chapters
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={wedding.featured}
                      onCheckedChange={(checked) => patch(wedding, { featured: checked }, checked ? "Featured on the wedding homepage" : "No longer featured")}
                    />
                    Featured
                  </label>
                  <Button variant="outline" size="sm" onClick={() => setGalleryFor(wedding)}>
                    Gallery
                  </Button>
                  <RowActions
                    label={coupleNames(wedding)}
                    actions={[
                      { label: "Edit details", onSelect: () => openEditor(wedding) },
                      {
                        label: wedding.status === "published" ? "Move to drafts" : "Publish",
                        onSelect: () =>
                          patch(
                            wedding,
                            { status: wedding.status === "published" ? "draft" : "published" },
                            wedding.status === "published" ? "Moved to drafts" : "Story published",
                          ),
                      },
                      ...(wedding.status === "published" ? [{ label: "View on site", href: `/weddings/stories/${wedding.slug}` }] : []),
                      { label: "Delete", onSelect: () => setDeleting(wedding), destructive: true, separatorBefore: true },
                    ]}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
        <Pagination page={pagination.page} pageCount={pagination.pageCount} total={pagination.total} pageSize={pagination.pageSize} onPageChange={pagination.setPage} />
      </Panel>

      <WeddingDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        wedding={editing}
        existingSlugs={weddings.map((w) => w.slug)}
        onSaved={upsert}
      />

      <GalleryManagerDialog
        open={galleryFor !== null}
        onOpenChange={(open) => !open && setGalleryFor(null)}
        title={galleryFor ? `${coupleNames(galleryFor)} gallery` : "Gallery"}
        images={galleryFor?.gallery ?? []}
        onSave={(images) => (galleryFor ? saveGallery(galleryFor, images) : Promise.resolve())}
      />

      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete ${deleting ? coupleNames(deleting) : ""}?`}
        description="The story, its chapters and gallery will be removed from this demo session. Refreshing restores the sample data."
        onConfirm={async () => {
          if (!deleting) return;
          await weddingService.remove(deleting.id);
          remove(deleting.id);
          toast.success(`${coupleNames(deleting)} deleted`);
        }}
      />
    </>
  );
}
