"use server";

import { prisma } from "@/lib/prisma";
import { contactSchema, firstError } from "@/lib/validation";
import type { FormState } from "@/app/actions/auth";

export async function contactAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const p = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    subject: formData.get("subject") ?? "",
    message: formData.get("message"),
  });
  if (!p.success) return { error: firstError(p.error) };
  try {
    await prisma.contactMessage.create({ data: p.data });
  } catch {
    return { error: "Could not send your message. Please try again." };
  }
  return { success: "Thank you! Your message has been submitted." };
}
