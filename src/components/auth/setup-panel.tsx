export function SetupPanel() {
  return (
    <div className="surface-panel rounded-[2rem] p-6 shadow-soft sm:p-8">
      <p className="text-xs uppercase tracking-[0.32em] text-[#ffb389]">
        Supabase setup
      </p>
      <h2 className="mt-3 text-3xl text-white">Add your keys to unlock auth.</h2>
      <p className="mt-3 text-sm text-white/70">
        The UI is ready, but the authentication flow needs a configured Supabase project.
      </p>
      <div className="mt-6 space-y-3 rounded-[1.5rem] border border-white/10 bg-black/20 p-5 text-sm text-white/75">
        <p>`NEXT_PUBLIC_SUPABASE_URL`</p>
        <p>`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`</p>
        <p>`SHOPIFY_STORE_DOMAIN`</p>
        <p>`SHOPIFY_STOREFRONT_ACCESS_TOKEN`</p>
      </div>
      <p className="mt-4 text-sm text-white/55">
        Copy the starter values from `.env.example`, then restart the dev server.
      </p>
    </div>
  );
}
