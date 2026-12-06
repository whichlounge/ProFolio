"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/session";
import { createResume, loadResume, parseResume, removeResume, updateResume } from "@/lib/resume-service";

// Create (id = null) or update a resume. Session + ownership checked on the server.
export async function saveResumeAction(id: string | null, input: unknown): Promise<{ id: string } | { error: string }> {
  const user = await requireUser();
  const parsed = parseResume(input);
  if ("error" in parsed) return { error: parsed.error };

  try {
    if (id) {
      const r = await loadResume(id, user, "write");
      if (!r.ok) return { error: r.error };
      await updateResume(id, parsed.data);
      revalidatePath("/dashboard");
      return { id };
    }
    const created = await createResume(user.id, parsed.data);
    revalidatePath("/dashboard");
    return { id: created.id };
  } catch {
    return { error: "Could not save your resume. Please try again." };
  }
}

export async function deleteResumeAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id") ?? "");
  const r = await removeResume(id, user);
  if (!r.ok) throw new Error(r.error);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
}
