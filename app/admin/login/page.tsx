import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/app/components/Logo";
import LoginForm from "@/app/components/admin/LoginForm";
import { site } from "@/app/data/site";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main id="main" tabIndex={-1} className="grid flex-1 place-items-center px-6 py-16 outline-none">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 text-[var(--foreground)]">
          <LogoMark className="h-7 w-7" />
          <span className="font-semibold">{site.name}</span>
        </div>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight text-[var(--foreground)]">Admin sign in</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Manage blog posts and affiliate products.</p>
        <div className="mt-8 rounded-3xl border border-black/[.08] bg-white p-6 shadow-sm dark:border-white/[.1] dark:bg-white/[.03]">
          <LoginForm />
        </div>
        <Link href="/" className="mt-6 inline-block text-sm text-zinc-600 underline-offset-4 hover:underline dark:text-zinc-400">
          ← Back to the site
        </Link>
      </div>
    </main>
  );
}
