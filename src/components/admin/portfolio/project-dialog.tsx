"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { portfolioService } from "@/features/portfolio/portfolio.service";
import { type ProjectFormValues, paragraphs, projectFormSchema } from "@/features/portfolio/schema";
import { slugify } from "@/lib/format";
import type { MediaAsset } from "@/types/media";
import type { Category, PortfolioProject } from "@/types/portfolio";
import { AdminField, SaveButton } from "../admin-ui";
import { ImageField } from "../image-field";

interface ProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: PortfolioProject | null;
  categories: Category[];
  existingSlugs: string[];
  onSaved: (project: PortfolioProject) => void;
}

export function ProjectDialog(props: ProjectDialogProps) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {props.open ? <ProjectForm key={props.project?.id ?? "new"} {...props} /> : null}
    </Dialog>
  );
}

function ProjectForm({ project, categories, existingSlugs, onSaved, onOpenChange }: ProjectDialogProps) {
  const [cover, setCover] = useState<MediaAsset | null>(project?.coverImage ?? null);
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const editable = categories.filter((c) => !c.externalHref);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: {
      title: project?.title ?? "",
      slug: project?.slug ?? "",
      categoryId: project?.categoryId ?? editable[0]?.id ?? "",
      client: project?.client ?? "",
      location: project?.location ?? "",
      date: project?.date ?? "",
      summary: project?.summary ?? "",
      storyText: project?.story.join("\n\n") ?? "",
      featured: project?.featured ?? false,
      status: project?.status ?? "draft",
    },
  });

  async function onSubmit(values: ProjectFormValues) {
    if (existingSlugs.includes(values.slug) && values.slug !== project?.slug) {
      setError("slug", { message: "Another project already uses this slug. Choose a different one." });
      return;
    }
    const coverImage: MediaAsset = cover ?? {
      id: `cover_${values.slug}`,
      alt: values.title,
      width: 2400,
      height: 1350,
      tone: "stone",
    };
    const input = {
      title: values.title,
      slug: values.slug,
      categoryId: values.categoryId,
      client: values.client || undefined,
      location: values.location,
      date: values.date,
      summary: values.summary,
      story: paragraphs(values.storyText),
      featured: values.featured,
      status: values.status,
      coverImage,
    };
    try {
      const saved = project
        ? await portfolioService.update(project, input)
        : await portfolioService.create({ ...input, gallery: [], credits: [] });
      onSaved(saved);
      toast.success(project ? "Project updated" : "Project created", {
        description: "Saved in this browser tab only (demo mode).",
      });
      onOpenChange(false);
    } catch {
      toast.error("The project couldn't be saved. Try again.");
    }
  }

  const titleField = register("title");

  return (
    <DialogContent className="flex max-h-[92svh] flex-col gap-0 p-0 sm:max-w-2xl" data-lenis-prevent>
      <DialogHeader className="border-b border-border p-5">
        <DialogTitle className="font-display text-2xl">{project ? `Edit ${project.title}` : "New project"}</DialogTitle>
        <DialogDescription>Fields marked optional can be left blank. Changes are kept in this tab only.</DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex min-h-0 flex-1 flex-col">
        <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto p-5 sm:grid-cols-2">
          <AdminField label="Title" error={errors.title?.message}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                autoComplete="off"
                {...titleField}
                onChange={(event) => {
                  void titleField.onChange(event);
                  if (!slugTouched) setValue("slug", slugify(event.target.value), { shouldValidate: false });
                }}
              />
            )}
          </AdminField>
          <AdminField label="URL slug" error={errors.slug?.message} hint="Used in the page address.">
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                autoComplete="off"
                spellCheck={false}
                {...register("slug", { onChange: () => setSlugTouched(true) })}
              />
            )}
          </AdminField>
          <AdminField label="Category" error={errors.categoryId?.message}>
            {({ id, describedBy, invalid }) => (
              <Controller
                control={control}
                name="categoryId"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={id} aria-describedby={describedBy} aria-invalid={invalid} className="w-full">
                      <SelectValue placeholder="Choose a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {editable.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </AdminField>
          <AdminField label="Client (optional)" error={errors.client?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("client")} />}
          </AdminField>
          <AdminField label="Location" error={errors.location?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="off" {...register("location")} />}
          </AdminField>
          <AdminField label="Shoot date" error={errors.date?.message}>
            {({ id, describedBy, invalid }) => <Input id={id} type="date" aria-describedby={describedBy} aria-invalid={invalid} {...register("date")} />}
          </AdminField>
          <AdminField label="Summary" error={errors.summary?.message} className="sm:col-span-2" hint="One sentence shown in lists.">
            {({ id, describedBy, invalid }) => <Textarea id={id} rows={2} aria-describedby={describedBy} aria-invalid={invalid} {...register("summary")} />}
          </AdminField>
          <AdminField label="Story (optional)" error={errors.storyText?.message} className="sm:col-span-2" hint="Leave a blank line between paragraphs.">
            {({ id, describedBy, invalid }) => <Textarea id={id} rows={5} aria-describedby={describedBy} aria-invalid={invalid} {...register("storyText")} />}
          </AdminField>
          <div className="sm:col-span-2">
            <ImageField label="Cover image" value={cover} onChange={setCover} />
          </div>
          <AdminField label="Status" error={errors.status?.message}>
            {({ id }) => (
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id={id} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">Draft (hidden from the site)</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            )}
          </AdminField>
          <Controller
            control={control}
            name="featured"
            render={({ field }) => (
              <label className="flex items-center justify-between gap-4 self-end rounded-md border border-border px-3 py-2.5 text-sm">
                <span>
                  Feature on the homepage
                  <span className="block text-xs text-muted-foreground">Shown in “Selected work”.</span>
                </span>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </label>
            )}
          />
        </div>
        <DialogFooter className="m-0 rounded-none border-t border-border bg-muted/40 p-4">
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Cancel
          </Button>
          <SaveButton pending={isSubmitting}>{project ? "Save changes" : "Create project"}</SaveButton>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}
