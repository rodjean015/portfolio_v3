import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

function Loading() {
  return (
    <div role="status" className="mx-auto w-full max-w-5xl px-6 py-16 text-sm text-zinc-600 dark:text-zinc-400">
      Loading…
    </div>
  );
}

// Admin pages read the session cookie, so they render per request inside this boundary.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="admin-root flex min-h-screen flex-1 flex-col bg-zinc-50 dark:bg-zinc-950">
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </div>
  );
}
