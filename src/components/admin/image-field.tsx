"use client";

import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useId, useState } from "react";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { mediaService } from "@/features/media/media.service";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

interface ImageFieldProps {
  label: string;
  value: MediaAsset | null;
  onChange: (asset: MediaAsset | null) => void;
  error?: string;
  aspect?: "wide" | "portrait";
}

/**
 * Cover image picker with instant local preview. DEMO: the file stays in this
 * browser (object URL); nothing is uploaded.
 */
export function ImageField({ label, value, onChange, error, aspect = "wide" }: ImageFieldProps) {
  const id = useId();
  const [pending, setPending] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const shownError = uploadError ?? error;

  async function onFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError(null);
    setPending(true);
    try {
      const asset = await mediaService.upload(file, value?.alt ?? "", value?.tone ?? "stone");
      onChange(asset);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "That file couldn't be read. Try another image.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={`${id}-file`}>{label}</Label>
      <div className={cn("grid gap-4", aspect === "wide" ? "sm:grid-cols-[14rem_1fr]" : "sm:grid-cols-[9rem_1fr]")}>
        <div className={cn("relative overflow-hidden rounded-md border border-border bg-muted", aspect === "wide" ? "aspect-[3/2]" : "aspect-[4/5]")}>
          {value ? (
            <Photo image={value} sizes="224px" layout="fill" label="minimal" />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No image</div>
          )}
          {pending ? (
            <div className="absolute inset-0 flex items-center justify-center bg-background/70">
              <Loader2 className="size-5 animate-spin" aria-label="Processing image" />
            </div>
          ) : null}
        </div>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <label htmlFor={`${id}-file`} className="cursor-pointer">
                <ImagePlus aria-hidden="true" /> {value ? "Replace image" : "Choose image"}
              </label>
            </Button>
            <input
              id={`${id}-file`}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={onFile}
              aria-describedby={`${id}-help`}
            />
            {value ? (
              <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>
                <Trash2 aria-hidden="true" /> Remove
              </Button>
            ) : null}
          </div>
          {value ? (
            <div className="space-y-1.5">
              <Label htmlFor={`${id}-alt`} className="text-xs">
                Alt text
              </Label>
              <Input
                id={`${id}-alt`}
                value={value.alt}
                onChange={(e) => onChange({ ...value, alt: e.target.value })}
                placeholder="Describe the photograph for screen readers…"
                className="h-8 text-sm"
              />
            </div>
          ) : null}
          <p id={`${id}-help`} className="text-xs text-muted-foreground">
            JPG, PNG, WebP or AVIF up to 15&nbsp;MB. Demo: previewed locally, not uploaded.
          </p>
          {shownError ? <p className="text-xs text-destructive">{shownError}</p> : null}
        </div>
      </div>
    </div>
  );
}
