import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/app/lib/auth/server";
import { deleteLink } from "@/app/lib/admin/actions";
import { linkCategories } from "@/app/lib/admin/categories";
import LinkForm from "@/app/components/admin/LinkForm";
import ConfirmButton from "@/app/components/admin/ConfirmButton";
import { dangerButton } from "@/app/components/admin/ui";

export const metadata: Metadata = { title: "Edit product" };
export const instant = false;

export default async function EditLink({ params }: PageProps<"/admin/links/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const [{ data: link }, categories] = await Promise.all([
    supabase.from("affiliate_links").select("id,title,description,url,image,category,active").eq("id", id).maybeSingle(),
    linkCategories(supabase),
  ]);
  if (!link) notFound();

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--foreground)]">Edit affiliate product</h1>
      <div className="mt-8 rounded-3xl border border-black/[.08] bg-white p-6 sm:p-8 dark:border-white/[.08] dark:bg-white/[.03]">
        <LinkForm link={link} categories={categories} />
      </div>
      <form action={deleteLink} className="mt-6 flex items-center justify-between gap-4 rounded-3xl border border-rose-500/30 p-5">
        <input type="hidden" name="id" value={link.id} />
        <p className="text-sm text-zinc-700 dark:text-zinc-300">Delete this product permanently.</p>
        <ConfirmButton message={`Delete "${link.title}"? This can't be undone.`} className={dangerButton}>
          Delete product
        </ConfirmButton>
      </form>
    </>
  );
}
