import Link from "next/link";
import { LogoMark } from "@/app/components/Logo";
import { signOut } from "@/app/lib/admin/actions";
import AdminNav from "./AdminNav";

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-black/[.08] bg-white/80 backdrop-blur-xl dark:border-white/[.08] dark:bg-zinc-950/80">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-4 px-6">
          <Link href="/admin" className="flex shrink-0 items-center gap-2.5 rounded-lg font-semibold text-[var(--foreground)] outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/60">
            <LogoMark className="h-6 w-6" />
            Admin
          </Link>
          <div className="min-w-0 flex-1">
            <AdminNav />
          </div>
          <Link href="/" target="_blank" className="hidden text-sm text-zinc-600 hover:text-[var(--foreground)] sm:inline dark:text-zinc-400">
            View site ↗
          </Link>
          <form action={signOut}>
            <button type="submit" className="rounded-full border border-black/[.12] px-3.5 py-1.5 text-sm text-[var(--foreground)] outline-none hover:bg-black/[.04] focus-visible:ring-2 focus-visible:ring-emerald-400/60 dark:border-white/[.14] dark:hover:bg-white/[.06]">
              Sign out
            </button>
          </form>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-6 py-10 outline-none">
        {children}
      </main>
    </>
  );
}
