import type { Metadata } from "next";
import { signOut } from "@/app/lib/admin/actions";
import { primaryButton } from "@/app/components/admin/ui";

export const metadata: Metadata = { title: "No access" };

export default function DeniedPage() {
  return (
    <main id="main" tabIndex={-1} className="grid flex-1 place-items-center px-6 py-16 outline-none">
      <div className="max-w-sm text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--foreground)]">No admin access</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-600 dark:text-zinc-400">
          You&apos;re signed in, but this account isn&apos;t an admin. Sign out and use your admin account.
        </p>
        <form action={signOut} className="mt-6">
          <button type="submit" className={primaryButton}>
            Sign out
          </button>
        </form>
      </div>
    </main>
  );
}
