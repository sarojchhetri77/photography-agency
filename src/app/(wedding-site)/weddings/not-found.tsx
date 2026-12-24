import Link from "next/link";
import { PageHead, type } from "@/components/wedding-site/page-parts";

export default function WeddingNotFound() {
  return (
    <div className="min-h-[80svh]">
      <PageHead note="Page not found" title="We couldn’t find that page." lead={<p>It may have moved, or it isn’t published yet.</p>}>
        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link href="/weddings/portfolio" className={type.button}>
            See every story
          </Link>
          <Link href="/weddings" className={type.link}>
            Back to the start
          </Link>
        </div>
      </PageHead>
    </div>
  );
}
