"use client";

import { useActionState } from "react";
import Link from "next/link";
import { saveLink } from "@/app/lib/admin/actions";
import type { AffiliateLink } from "@/app/lib/supabase";
import { Field, describe, inputClass, secondaryButton } from "@/app/components/admin/ui";
import ImageField from "@/app/components/admin/ImageField";
import SubmitButton from "@/app/components/admin/SubmitButton";

type EditableLink = Omit<AffiliateLink, "created_at"> & { active: boolean };

export default function LinkForm({ link, categories }: { link?: EditableLink; categories: string[] }) {
  const [state, action] = useActionState(saveLink, null);
  const v = state?.values;
  const e = state?.fieldErrors ?? {};

  return (
    <form action={action} className="flex flex-col gap-6">
      {link && <input type="hidden" name="id" value={link.id} />}

      <Field id="title" label="Product name" error={e.title}>
        <input id="title" name="title" required defaultValue={v?.title ?? link?.title} className={inputClass} {...describe("title", e.title)} />
      </Field>

      <Field id="url" label="Affiliate link" hint="Your tracking link, e.g. https://s.shopee.ph/…" error={e.url}>
        <input
          id="url"
          name="url"
          type="url"
          required
          defaultValue={v?.url ?? link?.url}
          placeholder="https://"
          className={inputClass}
          {...describe("url", e.url, "hint")}
        />
      </Field>

      <Field id="category" label="Category" hint="Pick an existing one or type a new one. Used for the filter buttons.">
        <input
          id="category"
          name="category"
          list="link-categories"
          defaultValue={v?.category ?? link?.category ?? ""}
          className={inputClass}
          {...describe("category", undefined, "hint")}
        />
        <datalist id="link-categories">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
      </Field>

      <ImageField name="image" label="Product image" defaultValue={v?.image ?? link?.image} error={e.image} />

      <Field id="description" label="Description" hint="The first few lines show on the card.">
        <textarea
          id="description"
          name="description"
          rows={6}
          defaultValue={v?.description ?? link?.description ?? ""}
          className={inputClass}
          {...describe("description", undefined, "hint")}
        />
      </Field>

      <label className="flex items-center gap-3 text-sm text-[var(--foreground)]">
        <input
          type="checkbox"
          name="active"
          defaultChecked={v ? v.active === "on" : (link?.active ?? true)}
          className="h-4 w-4 accent-emerald-600"
        />
        Active (shown on the affiliate page)
      </label>

      {state?.error && (
        <p role="alert" className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-400">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-black/[.08] pt-6 dark:border-white/[.1]">
        <SubmitButton pendingLabel="Saving…">{link ? "Save changes" : "Add product"}</SubmitButton>
        <Link href="/admin/links" className={secondaryButton}>
          Cancel
        </Link>
      </div>
    </form>
  );
}
