"use client";

import {
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowLeft, ArrowRight, GripVertical, ImagePlus, Loader2, X } from "lucide-react";
import { useId, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mediaService } from "@/features/media/media.service";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

interface SortableThumbProps {
  image: MediaAsset;
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  onRemove: (id: string) => void;
}

function SortableThumb({ image, index, total, onMove, onRemove }: SortableThumbProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: image.id });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "group/thumb relative overflow-hidden rounded-md border border-border bg-card select-none",
        isDragging && "z-10 shadow-xl ring-2 ring-ring",
      )}
    >
      <div className="relative aspect-square">
        <Photo image={image} sizes="160px" layout="fill" label="none" />
        <span className="absolute top-1.5 left-1.5 rounded bg-black/60 px-1.5 text-[0.6875rem] font-medium text-white tabular-nums">
          {index + 1}
        </span>
        <button
          type="button"
          onClick={() => onRemove(image.id)}
          className="absolute top-1 right-1 inline-flex size-7 items-center justify-center rounded bg-black/60 text-white opacity-100 transition-opacity hover:bg-black/80 sm:opacity-0 sm:group-hover/thumb:opacity-100 sm:focus-visible:opacity-100"
          aria-label={`Remove image ${index + 1}: ${image.alt}`}
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
      <div className="flex items-center justify-between gap-1 p-1">
        <button
          ref={setActivatorNodeRef}
          type="button"
          className="inline-flex h-8 flex-1 cursor-grab touch-none items-center justify-center rounded text-muted-foreground hover:bg-muted active:cursor-grabbing"
          aria-label={`Drag to reorder image ${index + 1}: ${image.alt}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index, index - 1)}
          disabled={index === 0}
          className="inline-flex size-8 items-center justify-center rounded text-muted-foreground hover:bg-muted disabled:opacity-30"
          aria-label={`Move image ${index + 1} earlier`}
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onMove(index, index + 1)}
          disabled={index === total - 1}
          className="inline-flex size-8 items-center justify-center rounded text-muted-foreground hover:bg-muted disabled:opacity-30"
          aria-label={`Move image ${index + 1} later`}
        >
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </li>
  );
}

interface GalleryManagerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  images: MediaAsset[];
  onSave: (images: MediaAsset[]) => Promise<void>;
}

/** Reorder, add and remove gallery images. Mouse, touch and keyboard all supported. */
export function GalleryManagerDialog({ open, onOpenChange, title, images, onSave }: GalleryManagerDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open ? <GalleryEditor key={title} title={title} images={images} onSave={onSave} onClose={() => onOpenChange(false)} /> : null}
    </Dialog>
  );
}

function GalleryEditor({
  title,
  images,
  onSave,
  onClose,
}: {
  title: string;
  images: MediaAsset[];
  onSave: (images: MediaAsset[]) => Promise<void>;
  onClose: () => void;
}) {
  const fileId = useId();
  const [order, setOrder] = useState(images);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const dirty = order.length !== images.length || order.some((image, i) => image.id !== images[i]?.id);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function move(from: number, to: number) {
    if (to < 0 || to >= order.length) return;
    setOrder((current) => arrayMove(current, from, to));
    setAnnouncement(`Image moved to position ${to + 1} of ${order.length}.`);
  }

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = order.findIndex((image) => image.id === active.id);
    const to = order.findIndex((image) => image.id === over.id);
    move(from, to);
  }

  async function onFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      const assets = await Promise.all(files.map((file) => mediaService.upload(file)));
      setOrder((current) => [...current, ...assets]);
      setAnnouncement(`${assets.length} image${assets.length === 1 ? "" : "s"} added to the end of the gallery.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "One of the files couldn't be read.");
    } finally {
      setUploading(false);
    }
  }

  async function save() {
    setSaving(true);
    try {
      await onSave(order);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-4xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">{title}</DialogTitle>
        <DialogDescription>
          Drag the handle, use the arrow buttons, or focus a handle and press Space then the arrow keys. The first image
          appears first on the site.
        </DialogDescription>
      </DialogHeader>
      <div className="min-h-0 flex-1 overflow-y-auto p-5">
        <p className="sr-only" aria-live="polite">
          {announcement}
        </p>
        {order.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">This gallery is empty. Add images to get started.</p>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={order.map((image) => image.id)} strategy={rectSortingStrategy}>
              <ol className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {order.map((image, index) => (
                  <SortableThumb
                    key={image.id}
                    image={image}
                    index={index}
                    total={order.length}
                    onMove={move}
                    onRemove={(id) => {
                      setOrder((current) => current.filter((item) => item.id !== id));
                      setAnnouncement("Image removed from the gallery.");
                    }}
                  />
                ))}
              </ol>
            </SortableContext>
          </DndContext>
        )}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
      </div>
      <DialogFooter className="m-0 items-center rounded-none border-t border-border bg-muted/40 p-4 sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="sm">
            <label htmlFor={fileId} className="cursor-pointer">
              {uploading ? <Loader2 className="animate-spin" aria-hidden="true" /> : <ImagePlus aria-hidden="true" />}
              Add images
            </label>
          </Button>
          <input id={fileId} type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" className="sr-only" onChange={onFiles} />
          <span className="text-xs text-muted-foreground tabular-nums">{order.length} images</span>
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="button" onClick={save} disabled={!dirty || saving}>
            {saving ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
            {saving ? "Saving…" : "Save gallery"}
          </Button>
        </div>
      </DialogFooter>
    </DialogContent>
  );
}
