"use client";

import { useActionState } from "react";
import { shortlistAction } from "@/app/actions/recruiter";
import type { FormState } from "@/app/actions/auth";

export default function ShortlistForm({ resumeId, note, saved }: { resumeId: string; note?: string; saved: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(shortlistAction, undefined);
  return (
    <form action={action} className="mt-4 space-y-2">
      <input type="hidden" name="resumeId" value={resumeId} />
      <input
        name="note"
        defaultValue={note}
        placeholder="Private note (optional)"
        className="w-full rounded-lg border border-gray-300 p-2 text-sm outline-none focus:border-purple-500"
      />
      <button
        disabled={pending}
        className="w-full rounded-xl bg-[#6854d9] px-3 py-2 text-sm font-semibold text-white hover:bg-[#5541c2] disabled:opacity-60"
      >
        {pending ? "Saving..." : saved ? "Update note" : "★ Shortlist"}
      </button>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.success && <p className="text-xs text-green-600">{state.success}</p>}
    </form>
  );
}
