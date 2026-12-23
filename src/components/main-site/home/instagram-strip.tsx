import { ScrollFocus } from "@/components/animations/scroll-focus";
import { LightboxGroup, LightboxTrigger } from "@/components/shared/lightbox";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/utils";
import type { MediaAsset } from "@/types/media";

export function InstagramStrip({ posts, handle, url }: { posts: MediaAsset[]; handle: string; url: string }) {
  return (
    <section className="section-y-sm overflow-x-clip" aria-labelledby="instagram-title">
      <ScrollFocus>
        <div className="shell mb-8 flex items-end justify-between gap-6">
          <h2 id="instagram-title" data-sf-lines="" className="font-display text-display-sm">
            Notes from the studio
          </h2>
          <a
            data-sf-item=""
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-underline shrink-0 font-sans text-sm text-brand"
          >
            {handle} on Instagram
          </a>
        </div>
        <div data-sf-rise="">
          <LightboxGroup images={posts} label="Instagram posts">
            <ul
              className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto px-[clamp(1.25rem,4vw,4rem)] pb-2 sm:gap-4"
              tabIndex={0}
              aria-label="Recent posts, scrollable"
            >
              {posts.map((post, index) => (
                <li
                  key={post.id}
                  data-sf-rise-item=""
                  className={cn(
                    "shrink-0 snap-start",
                    post.height > post.width ? "w-[46vw] sm:w-[24vw] lg:w-[15vw]" : "w-[58vw] sm:w-[30vw] lg:w-[19vw]",
                    index % 2 === 1 && "sm:mt-10",
                  )}
                >
                  <LightboxTrigger index={index} className="overflow-hidden">
                    <Photo
                      image={post}
                      sizes="(min-width: 1024px) 19vw, 50vw"
                      label="none"
                      className="transition-transform duration-700 ease-cinema group-hover/lb:scale-[1.04]"
                    />
                  </LightboxTrigger>
                </li>
              ))}
            </ul>
          </LightboxGroup>
        </div>
      </ScrollFocus>
    </section>
  );
}
