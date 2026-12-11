"use server";

import { TOPICS } from "@/app/lib/contact-topics";

/**
 * Contact form handler: validates the submission and stores it in the Supabase
 * `contact_messages` table through the REST API (see supabase/contact_messages.sql).
 */

export type ContactState = {
  status: "idle" | "success" | "error";
  message: string;
  /** Field errors, keyed by input name. */
  errors?: Partial<Record<"name" | "email" | "message", string>>;
  /** Submitted values, so the form can be refilled after an error. */
  values?: { name: string; email: string; topic: string; message: string };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get("name") ?? "").trim().slice(0, 120),
    email: String(formData.get("email") ?? "").trim().slice(0, 200),
    topic: String(formData.get("topic") ?? ""),
    message: String(formData.get("message") ?? "").trim().slice(0, 5000),
  };

  // Honeypot: real visitors never see or fill this field.
  if (String(formData.get("company") ?? "")) {
    return { status: "success", message: "Thanks! Your message is on its way." };
  }

  const errors: ContactState["errors"] = {};
  if (values.name.length < 2) errors.name = "Please tell me your name.";
  if (!EMAIL.test(values.email)) errors.email = "That email doesn't look right.";
  if (values.message.length < 10) errors.message = "A few more words, please (10+ characters).";
  if (Object.keys(errors).length) {
    return { status: "error", message: "Please fix the highlighted fields.", errors, values };
  }
  const topic = (TOPICS as readonly string[]).includes(values.topic) ? values.topic : TOPICS[0];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) {
    console.error("Contact form: Supabase environment variables are missing.");
    return { status: "error", message: "The form isn't connected yet. Please email me directly.", values };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/contact_messages`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ name: values.name, email: values.email, topic, message: values.message }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.error("Contact form: Supabase insert failed", res.status, await res.text());
      return { status: "error", message: "Something went wrong sending that. Please email me directly.", values };
    }
  } catch (err) {
    console.error("Contact form: request failed", err);
    return { status: "error", message: "Couldn't reach the server. Please try again or email me.", values };
  }

  return { status: "success", message: `Thanks, ${values.name.split(" ")[0]}! I'll get back to you soon.` };
}
