import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto grid min-h-[70svh] max-w-3xl place-items-center px-4 text-center">
      <div className="surface-panel rounded-[2.25rem] p-8 sm:p-10">
        <p className="text-xs uppercase tracking-[0.34em] text-[#ffb389]">404</p>
        <h1 className="mt-4 text-5xl text-white">That product is off the feed.</h1>
        <p className="mt-4 text-base text-white/68">
          The handle could be missing from Shopify, or you are opening a product that has not been
          published to the storefront yet.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex rounded-full bg-[#ff6b2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff824e]"
        >
          Back to the main feed
        </Link>
      </div>
    </main>
  );
}
