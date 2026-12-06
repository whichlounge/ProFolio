"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import { isObjectId } from "@/lib/api";
import { roleSchema, tagSchema } from "@/lib/validation";

export async function setRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const p = roleSchema.safeParse({ role: formData.get("role") });
  if (!isObjectId(id) || !p.success || id === admin.id) return;
  await prisma.user.update({ where: { id }, data: { role: p.data.role } });
  revalidatePath("/admin");
}

export async function deleteUserAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id) || id === admin.id) return;
  await prisma.user.deleteMany({ where: { id } });
  revalidatePath("/admin");
}

export async function deleteMessageAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;
  await prisma.contactMessage.deleteMany({ where: { id } });
  revalidatePath("/admin");
}

export async function addTagAction(formData: FormData) {
  await requireAdmin();
  const p = tagSchema.safeParse({ name: formData.get("name") });
  if (!p.success) return;
  await prisma.tag.upsert({ where: { name: p.data.name }, update: {}, create: { name: p.data.name } });
  revalidatePath("/admin");
}

export async function deleteTagAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!isObjectId(id)) return;
  await prisma.tag.deleteMany({ where: { id } });
  revalidatePath("/admin");
}
