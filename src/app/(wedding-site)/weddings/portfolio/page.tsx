import type { Metadata } from "next";
import { PageHead } from "@/components/wedding-site/page-parts";
import { StoryList } from "@/components/wedding-site/story-list";
import { weddingService } from "@/features/weddings/wedding.service";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Wedding stories",
  description: "Real wedding stories from Portugal, Italy, France, Morocco, India, Scotland and beyond.",
  path: "/weddings/portfolio",
  site: "wedding",
});

export default async function WeddingPortfolioPage() {
  const weddings = await weddingService.getAll();

  return (
    <>
      <PageHead
        note={`${weddings.length} weddings`}
        title="Every wedding, told in order."
        lead={<p>Each story runs from the quiet of the morning to the last song, the way the day happened.</p>}
      />
      <StoryList weddings={weddings} />
    </>
  );
}
