import Link from "next/link";

export default function MainNotFound() {
  return (
    <section className="shell flex min-h-[80svh] flex-col justify-center pt-32 pb-24 font-sans">
      <p className="text-sm text-muted-foreground">Error 404</p>
      <h1 className="mt-4 max-w-[16ch] font-display text-display-lg">This frame didn&rsquo;t make the edit.</h1>
      <p className="mt-6 max-w-md text-muted-foreground">
        The project or page you were looking for isn&rsquo;t here. It may have moved, or it may not be published yet.
      </p>
      <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm">
        <Link href="/portfolio" className="link-underline text-brand">
          Browse the portfolio
        </Link>
        <Link href="/" className="link-underline">
          Home
        </Link>
      </div>
    </section>
  );
}
