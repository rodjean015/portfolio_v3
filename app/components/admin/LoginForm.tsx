"use client";

import { useActionState } from "react";
import { signIn } from "@/app/lib/admin/actions";
import { Field, inputClass } from "@/app/components/admin/ui";
import SubmitButton from "@/app/components/admin/SubmitButton";

export default function LoginForm() {
  const [state, action] = useActionState(signIn, null);
  return (
    <form action={action} className="flex flex-col gap-5">
      <Field id="email" label="Email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state?.values?.email}
          className={inputClass}
        />
      </Field>
      <Field id="password" label="Password">
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </Field>
      {state?.error && (
        <p role="alert" className="rounded-xl bg-rose-500/10 px-3.5 py-2.5 text-sm text-rose-700 dark:text-rose-400">
          {state.error}
        </p>
      )}
      <SubmitButton pendingLabel="Signing in…">Sign in</SubmitButton>
    </form>
  );
}
