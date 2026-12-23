import Link from "next/link";

export default function WeddingNotFound() {
  return (
    <section className="shell flex min-h-[80svh] flex-col items-center justify-center pt-40 pb-24 text-center">
      <p className="font-sans text-sm text-muted-foreground">Error 404</p>
      <h1 className="mt-4 max-w-[16ch] font-display text-display-lg italic font-light">We couldn&rsquo;t find that story</h1>
      <p className="mt-6 max-w-md text-lg text-muted-foreground">It may have moved, or it isn&rsquo;t published yet.</p>
      <Link href="/weddings/portfolio" className="link-underline mt-10 font-sans text-sm text-[var(--umber)]">
        See all love stories
      </Link>
    </section>
  );
}
