"use server";

import { referral } from "@/app/data/affiliate";

/**
 * Affiliate application handler: validates the form and stores it in the Supabase
 * `affiliate_applications` table through the REST API (see supabase/affiliate_applications.sql).
 */

export type AffiliateState = {
  status: "idle" | "success" | "error";
  message: string;
  errors?: Partial<Record<"name" | "email" | "message", string>>;
  values?: { name: string; email: string; source: string; message: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function applyAffiliate(_prev: AffiliateState, formData: FormData): Promise<AffiliateState> {
  const values = {
    name: String(formData.get("name") ?? "").trim().slice(0, 120),
    email: String(formData.get("email") ?? "").trim().slice(0, 200),
    source: String(formData.get("source") ?? ""),
    message: String(formData.get("message") ?? "").trim().slice(0, 3000),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("website") ?? "")) {
    return { status: "success", message: "Thanks for applying! I'll be in touch soon." };
  }

  const errors: AffiliateState["errors"] = {};
  if (values.name.length < 2) errors.name = "Please tell me your name.";
  if (!EMAIL.test(values.email)) errors.email = "That email doesn't look right.";
  if (values.message.length < 10) errors.message = "A short note about who you'd refer, please (10+ characters).";
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  }
  const source = referral.sources.includes(values.source) ? values.source : referral.sources[0];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("Affiliate form: Supabase environment variables are missing.");
    return { status: "error", message: "Applications aren't connected yet. Please email me instead.", values };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/affiliate_applications`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name: values.name, email: values.email, source, message: values.message }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Affiliate form: Supabase insert failed", res.status, await res.text());
      return { status: "error", message: "Something went wrong. Please try again or email me.", values };
    }
  } catch (err) {
    console.error("Affiliate form: request failed", err);
    return { status: "error", message: "Couldn't reach the server. Please try again or email me.", values };
  }

  return {
    status: "success",
    message: `Thanks, ${values.name.split(" ")[0]}! I'll email you your referral code shortly.`,
  };
}
