import type { Prisma } from "@prisma/client";
import type { z } from "zod";
import { prisma } from "@/lib/prisma";
import { firstError, resumeSchema } from "@/lib/validation";
import { isObjectId } from "@/lib/api";
import type { ResumeData } from "@/types/resume";
import type { CurrentUser } from "@/lib/session";

// Explicit select: only the fields we want to expose
export const resumeSelect = {
  id: true, userId: true, fullName: true, email: true, phone: true, address: true,
  jobTitle: true, summary: true, templateId: true, profilePhoto: true, isPublic: true,
  education: true, experience: true, skills: true, projects: true,
  createdAt: true, updatedAt: true,
  tags: { select: { id: true, name: true } },
} satisfies Prisma.ResumeSelect;

export type ResumeRow = Prisma.ResumeGetPayload<{ select: typeof resumeSelect }>;

export function toResumeData(r: ResumeRow): ResumeData {
  return {
    fullName: r.fullName, email: r.email, phone: r.phone, address: r.address,
    jobTitle: r.jobTitle, summary: r.summary, templateId: r.templateId,
    profilePhoto: r.profilePhoto, education: r.education, experience: r.experience,
    skills: r.skills, projects: r.projects, tags: r.tags.map((t) => t.name),
    isPublic: r.isPublic,
  };
}

export type ParsedResume = z.infer<typeof resumeSchema>;

export function parseResume(input: unknown): { error: string } | { data: ParsedResume } {
  const p = resumeSchema.safeParse(input);
  if (!p.success) return { error: firstError(p.error) };
  const data = p.data;
  const clean = (a: string[]) => a.filter((s) => s.length > 0);
  return {
    data: {
      ...data,
      education: clean(data.education), experience: clean(data.experience),
      skills: clean(data.skills), projects: clean(data.projects),
      tags: [...new Set(data.tags.map((t) => t.toLowerCase()))],
    },
  };
}

type Parsed = ParsedResume;

const tagConnect = (tags: string[]) => ({
  connectOrCreate: tags.map((name) => ({ where: { name }, create: { name } })),
});

export async function createResume(userId: string, data: Parsed) {
  const { tags, ...rest } = data;
  return prisma.resume.create({
    data: { ...rest, userId, tags: tagConnect(tags) },
    select: resumeSelect,
  });
}

export async function updateResume(id: string, data: Parsed) {
  const { tags, ...rest } = data;
  await prisma.resume.update({ where: { id }, data: { tags: { set: [] } } });
  return prisma.resume.update({
    where: { id },
    data: { ...rest, tags: tagConnect(tags) },
    select: resumeSelect,
  });
}

// Ownership check.
// read:  owner, ADMIN, or a RECRUITER when the owner made the resume public
// write: owner only
export async function loadResume(id: string, user: CurrentUser, mode: "read" | "write") {
  if (!isObjectId(id)) return { ok: false, status: 404, error: "Resume not found" } as const;
  const resume = await prisma.resume.findUnique({ where: { id }, select: resumeSelect });
  if (!resume) return { ok: false, status: 404, error: "Resume not found" } as const;
  const isOwner = resume.userId === user.id;
  const allowed =
    mode === "read"
      ? isOwner || user.role === "ADMIN" || (user.role === "RECRUITER" && resume.isPublic)
      : isOwner;
  if (!allowed) return { ok: false, status: 403, error: "You do not have access to this resume" } as const;
  return { ok: true, resume } as const;
}

export async function removeResume(id: string, user: CurrentUser) {
  if (!isObjectId(id)) return { ok: false, status: 404, error: "Resume not found" } as const;
  const r = await prisma.resume.findUnique({ where: { id }, select: { userId: true } });
  if (!r) return { ok: false, status: 404, error: "Resume not found" } as const;
  if (r.userId !== user.id && user.role !== "ADMIN") {
    return { ok: false, status: 403, error: "You do not have access to this resume" } as const;
  }
  await prisma.resume.delete({ where: { id } });
  return { ok: true } as const;
}
