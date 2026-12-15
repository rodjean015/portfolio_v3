"use client";

import { useId, useState } from "react";
import { createSupabaseBrowser } from "@/app/lib/auth/browser";
import { Field, describe, inputClass, secondaryButton } from "@/app/components/admin/ui";

const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Image URL field with an "Upload" button. Files go straight from the browser to the public
 * "media" bucket in Supabase Storage (allowed for admins by supabase/admin.sql); the
 * resulting public URL is what the form submits.
 */
export default function ImageField({
  name,
  label,
  defaultValue,
  error,
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  error?: string;
}) {
  const id = useId();
  const [url, setUrl] = useState(defaultValue ?? "");
  const [status, setStatus] = useState<"idle" | "uploading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) {
      setStatus("error");
      setMessage("Choose an image file.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setStatus("error");
      setMessage("Images must be under 5 MB.");
      return;
    }
    setStatus("uploading");
    setMessage("");
    const supabase = createSupabaseBrowser();
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("media")
      .upload(path, file, { contentType: file.type, cacheControl: "31536000" });
    if (uploadError) {
      setStatus("error");
      setMessage(`Upload failed: ${uploadError.message}`);
      return;
    }
    setUrl(supabase.storage.from("media").getPublicUrl(path).data.publicUrl);
    setStatus("idle");
  }

  const hint = "Upload an image or paste a URL.";
  return (
    <Field id={id} label={label} hint={hint} error={error ?? (status === "error" ? message : undefined)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl border border-black/[.08] bg-zinc-50 sm:w-44 dark:border-white/[.1] dark:bg-white/[.03]">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element -- preview of an arbitrary URL being edited
            <img src={url} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-xs text-zinc-500">No image</span>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <input
            id={id}
            name={name}
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://…"
            className={inputClass}
            {...describe(id, error, hint)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className={`${secondaryButton} cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-400/60`}>
              {status === "uploading" ? "Uploading…" : "Upload image"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={status === "uploading"}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void upload(file);
                  e.target.value = "";
                }}
              />
            </label>
            {url && (
              <button type="button" onClick={() => setUrl("")} className="text-sm text-zinc-600 underline-offset-4 hover:underline dark:text-zinc-400">
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </Field>
  );
}
