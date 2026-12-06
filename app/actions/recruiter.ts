"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireRecruiter } from "@/lib/session";
import { firstError, shortlistSchema } from "@/lib/validation";
import { isObjectId } from "@/lib/api";
import type { FormState } from "@/app/actions/auth";

// Add a public resume to the logged-in recruiter's shortlist (or update its note)
export async function shortlistAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const recruiter = await requireRecruiter(); // role checked on the server
  const p = shortlistSchema.safeParse({ resumeId: formData.get("resumeId"), note: formData.get("note") ?? "" });
  if (!p.success) return { error: firstError(p.error) };

  const resume = await prisma.resume.findUnique({ where: { id: p.data.resumeId }, select: { isPublic: true } });
  if (!resume || !resume.isPublic) return { error: "This resume is not available" };

  await prisma.shortlist.upsert({
    where: { recruiterId_resumeId: { recruiterId: recruiter.id, resumeId: p.data.resumeId } },
    update: { note: p.data.note },
    create: { recruiterId: recruiter.id, resumeId: p.data.resumeId, note: p.data.note },
  });
  revalidatePath("/recruiter");
  return { success: "Saved to shortlist" };
}

// Remove one of MY shortlist entries (ownership enforced in the where clause)
export async function removeShortlistAction(formData: FormData) {
  const recruiter = await requireRecruiter();
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;
  await prisma.shortlist.deleteMany({ where: { id, recruiterId: recruiter.id } });
  revalidatePath("/recruiter");
}
