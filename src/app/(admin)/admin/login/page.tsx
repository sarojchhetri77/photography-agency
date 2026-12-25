import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/login/login-form";
import { Photo } from "@/components/shared/photo";
import { portfolioService } from "@/features/portfolio/portfolio.service";

export const metadata: Metadata = { title: "Sign in" };

/**
 * The studio with the door closed: the admin's own dark rail, holding the form, and a featured
 * interior where the work appears after signing in.
 */
export default async function LoginPage() {
  const featured = await portfolioService.getFeatured();
  // A room holds up in this wide crop, where a portrait would lose its head.
  const project = featured.find((entry) => entry.categoryId === "cat_interiors") ?? featured[0];

  return (
    <div className="min-h-svh bg-sidebar text-sidebar-foreground lg:grid lg:grid-cols-[27rem_1fr]">
      <main id="main" className="flex min-h-svh flex-col px-5 pt-6 pb-8 sm:px-8 lg:px-5">
        <p className="font-display text-xl">
          Saki <span className="italic">Creatives</span>
        </p>
        <p className="mt-1 text-xs text-sidebar-foreground/60">Studio admin</p>

        <div className="my-auto w-full max-w-sm py-12 lg:max-w-none lg:pr-8">
          <h1 className="font-display text-4xl leading-tight">Sign in to the studio</h1>
          <LoginForm />
        </div>

        <Link
          href="/"
          className="inline-flex min-h-10 items-center self-start text-sm text-sidebar-foreground/70 hover:text-sidebar-foreground"
        >
          Back to the website
        </Link>
      </main>

      {project ? (
        <figure className="relative hidden lg:block">
          <Photo image={project.coverImage} layout="fill" sizes="(min-width: 1024px) 75vw, 1px" label="none" className="bg-sidebar" />
          <figcaption className="absolute right-0 bottom-0 bg-sidebar px-5 py-3 text-sm text-sidebar-foreground/80">
            {project.title}, {project.location}
          </figcaption>
        </figure>
      ) : null}
    </div>
  );
}
