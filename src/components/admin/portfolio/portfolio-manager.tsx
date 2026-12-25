"use client";

import { Plus } from "lucide-react";
import { useDeferredValue, useState } from "react";
import { toast } from "sonner";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { formatDate } from "@/lib/format";
import type { MediaAsset, PublishStatus } from "@/types/media";
import type { PortfolioProject } from "@/types/portfolio";
import { useCollection } from "../admin-data-provider";
import { ConfirmDelete, EmptyState, PageHeader, Pagination, Panel, SearchInput, StatusBadge, usePagination } from "../admin-ui";
import { GalleryManagerDialog } from "../gallery-manager";
import { RowActions } from "../row-actions";
import { ProjectDialog } from "./project-dialog";

export function PortfolioManager() {
  const { items: projects, upsert, remove } = useCollection("projects");
  const { items: categories } = useCollection("categories");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState<"all" | PublishStatus>("all");
  const [editing, setEditing] = useState<PortfolioProject | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [galleryFor, setGalleryFor] = useState<PortfolioProject | null>(null);
  const [deleting, setDeleting] = useState<PortfolioProject | null>(null);
  const deferredSearch = useDeferredValue(search);

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const query = deferredSearch.trim().toLowerCase();
  const filtered = projects
    .filter((p) => (category === "all" || p.categoryId === category) && (status === "all" || p.status === status))
    .filter((p) => !query || `${p.title} ${p.client ?? ""} ${p.location}`.toLowerCase().includes(query))
    .toSorted((a, b) => b.date.localeCompare(a.date));
  const pagination = usePagination(filtered, 8);

  async function patch(project: PortfolioProject, changes: Partial<PortfolioProject>, message: string) {
    try {
      upsert(await portfolioService.update(project, changes));
      toast.success(message);
    } catch {
      toast.error("That change couldn't be saved. Try again.");
    }
  }

  async function saveGallery(project: PortfolioProject, images: MediaAsset[]) {
    const sameSet = images.length === project.gallery.length && images.every((img) => project.gallery.some((g) => g.id === img.id));
    const saved = sameSet
      ? await portfolioService.reorderGallery(
          project,
          images.map((img) => img.id),
        )
      : await portfolioService.update(project, { gallery: images });
    upsert(saved);
    toast.success("Gallery saved", { description: `${images.length} images, in the order shown.` });
  }

  return (
    <>
      <PageHeader
        title="Portfolio"
        description="Agency projects shown on the portfolio and category pages. Drafts stay hidden from the public site."
        actions={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
          >
            <Plus aria-hidden="true" /> New project
          </Button>
        }
      />

      <Panel>
        <div className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center">
          <SearchInput value={search} onChange={setSearch} label="Search projects" placeholder="Search title, client, place…" />
          <div className="flex gap-2">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-9 w-full bg-card sm:w-44" aria-label="Filter by category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories
                  .filter((c) => !c.externalHref)
                  .map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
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
          </div>
          <p className="text-sm text-muted-foreground sm:ml-auto" aria-live="polite">
            {filtered.length} {filtered.length === 1 ? "project" : "projects"}
          </p>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No projects match"
            description="Try a different search or clear the filters."
            action={
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setCategory("all");
                  setStatus("all");
                }}
              >
                Clear filters
              </Button>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Project</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden sm:table-cell">Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden lg:table-cell">Featured</TableHead>
                <TableHead className="w-12 pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pagination.visible.map((project) => {
                const cat = categoryById.get(project.categoryId);
                return (
                  <TableRow key={project.id}>
                    <TableCell className="pl-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded">
                          <Photo image={project.coverImage} sizes="48px" layout="fill" label="none" />
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditing(project);
                              setDialogOpen(true);
                            }}
                            className="block max-w-[14rem] truncate text-left font-medium hover:underline sm:max-w-xs"
                          >
                            {project.title}
                          </button>
                          <p className="truncate text-xs text-muted-foreground">
                            {project.client ? `${project.client}, ` : ""}
                            {project.location} · {project.gallery.length} images
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{cat?.name ?? "Uncategorised"}</TableCell>
                    <TableCell className="hidden tabular-nums sm:table-cell">{formatDate(project.date, "short")}</TableCell>
                    <TableCell>
                      <Select
                        value={project.status}
                        onValueChange={(value) =>
                          patch(
                            project,
                            { status: value as PublishStatus },
                            value === "published" ? `“${project.title}” published` : `“${project.title}” moved to drafts`,
                          )
                        }
                      >
                        <SelectTrigger
                          size="sm"
                          className="h-7 border-transparent bg-transparent px-1 shadow-none hover:bg-muted"
                          aria-label={`Status of ${project.title}`}
                        >
                          <StatusBadge status={project.status} />
                        </SelectTrigger>
                        <SelectContent position="popper" align="end">
                          <SelectItem value="published">Published</SelectItem>
                          <SelectItem value="draft">Draft</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <Switch
                        checked={project.featured}
                        onCheckedChange={(checked) =>
                          patch(project, { featured: checked }, checked ? "Added to homepage" : "Removed from homepage")
                        }
                        aria-label={`Feature ${project.title} on the homepage`}
                      />
                    </TableCell>
                    <TableCell className="pr-4 text-right">
                      <RowActions
                        label={project.title}
                        actions={[
                          {
                            label: "Edit details",
                            onSelect: () => {
                              setEditing(project);
                              setDialogOpen(true);
                            },
                          },
                          { label: "Manage gallery", onSelect: () => setGalleryFor(project) },
                          ...(project.status === "published" && cat
                            ? [{ label: "View on site", href: `/portfolio/${cat.slug}/${project.slug}` }]
                            : []),
                          { label: "Delete", onSelect: () => setDeleting(project), destructive: true, separatorBefore: true },
                        ]}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        <Pagination
          page={pagination.page}
          pageCount={pagination.pageCount}
          total={pagination.total}
          pageSize={pagination.pageSize}
          onPageChange={pagination.setPage}
        />
      </Panel>

      <ProjectDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        project={editing}
        categories={categories}
        existingSlugs={projects.map((p) => p.slug)}
        onSaved={upsert}
      />

      <GalleryManagerDialog
        open={galleryFor !== null}
        onOpenChange={(open) => !open && setGalleryFor(null)}
        title={galleryFor ? `${galleryFor.title} gallery` : "Gallery"}
        images={galleryFor?.gallery ?? []}
        onSave={(images) => (galleryFor ? saveGallery(galleryFor, images) : Promise.resolve())}
      />

      <ConfirmDelete
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Delete “${deleting?.title ?? ""}”?`}
        description="The project and its gallery will be removed from this demo session. Refreshing the page restores the sample data."
        onConfirm={async () => {
          if (!deleting) return;
          await portfolioService.remove(deleting.id);
          remove(deleting.id);
          toast.success(`“${deleting.title}” deleted`);
        }}
      />
    </>
  );
}
