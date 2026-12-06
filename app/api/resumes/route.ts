import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { apiUser, ok, fail, readJson, serverError } from "@/lib/api";
import { createResume, parseResume, resumeSelect } from "@/lib/resume-service";

// GET /api/resumes?q=dev&template=modern&tag=frontend&sort=name&page=1&limit=10
export async function GET(req: Request) {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    const sp = new URL(req.url).searchParams;

    const page = Math.max(1, parseInt(sp.get("page") ?? "1") || 1);
    const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") ?? "10") || 10));
    const q = sp.get("q")?.trim();
    const template = sp.get("template");
    const tag = sp.get("tag");

    const where: Prisma.ResumeWhereInput = {
      // users only ever see their own; admins see everything
      ...(a.user.role === "ADMIN" ? {} : { userId: a.user.id }),
      ...(q ? { OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { jobTitle: { contains: q, mode: "insensitive" } },
      ] } : {}),
      ...(template ? { templateId: template } : {}),
      ...(tag ? { tags: { some: { name: tag.toLowerCase() } } } : {}),
    };
    const orderBy: Prisma.ResumeOrderByWithRelationInput =
      sp.get("sort") === "name" ? { fullName: "asc" } : { updatedAt: "desc" };

    const [data, total] = await Promise.all([
      prisma.resume.findMany({ where, orderBy, skip: (page - 1) * limit, take: limit, select: resumeSelect }),
      prisma.resume.count({ where }),
    ]);
    return ok({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    const body = await readJson(req);
    if (!body) return fail("Invalid JSON body", 400);
    const parsed = parseResume(body);
    if ("error" in parsed) return fail(parsed.error, 400);
    const resume = await createResume(a.user.id, parsed.data);
    return ok(resume, 201);
  } catch (e) {
    return serverError(e);
  }
}
