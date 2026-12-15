import type { Metadata } from "next";
import { requireAdmin } from "@/app/lib/auth/server";
import { linkCategories } from "@/app/lib/admin/categories";
import LinkForm from "@/app/components/admin/LinkForm";

export const metadata: Metadata = { title: "Add product" };
export const instant = false;

export default async function NewLink() {
  const { supabase } = await requireAdmin();
  const categories = await linkCategories(supabase);
  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Add affiliate product</h1>
      <div className="mt-8 rounded-3xl border border-black/[.08] bg-white p-6 sm:p-8 dark:border-white/[.08] dark:bg-white/[.03]">
        <LinkForm categories={categories} />
      </div>
    </>
  );
}
