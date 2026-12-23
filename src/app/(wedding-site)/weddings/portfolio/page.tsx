import type { Metadata } from "next";
import { StoryList } from "@/components/wedding-site/story-list";
import { WeddingPageIntro } from "@/components/wedding-site/wedding-intro";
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
      <WeddingPageIntro
        title="Love stories"
        lead={<p>Every wedding here is told in order, from the quiet morning to the last dance.</p>}
      />
      <StoryList weddings={weddings} />
    </>
  );
}
