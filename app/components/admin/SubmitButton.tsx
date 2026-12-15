"use client";

import { useFormStatus } from "react-dom";
import { primaryButton } from "@/app/components/admin/ui";

export default function SubmitButton({ children, pendingLabel }: { children: React.ReactNode; pendingLabel: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={primaryButton}>
      {pending ? pendingLabel : children}
    </button>
  );
}
