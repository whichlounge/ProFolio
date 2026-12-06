import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { fail, ok, serverError } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";

// GET /api/recruiter/resumes?q=react&tag=frontend&page=1&limit=10  (RECRUITER or ADMIN)
export async function GET(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return fail("Not logged in", 401);
    if (user.role !== "RECRUITER" && user.role !== "ADMIN") return fail("Recruiter access required", 403);

    const sp = new URL(req.url).searchParams;
    const page = Math.max(1, parseInt(sp.get("page") ?? "1") || 1);
    const limit = Math.min(50, Math.max(1, parseInt(sp.get("limit") ?? "10") || 10));
    const q = sp.get("q")?.trim();
    const tag = sp.get("tag")?.trim();

    const where: Prisma.ResumeWhereInput = {
      isPublic: true,
      ...(q ? { OR: [
        { fullName: { contains: q, mode: "insensitive" } },
        { jobTitle: { contains: q, mode: "insensitive" } },
        { skills: { has: q } },
      ] } : {}),
      ...(tag ? { tags: { some: { name: tag.toLowerCase() } } } : {}),
    };
    const [data, total] = await Promise.all([
      prisma.resume.findMany({
        where, orderBy: { updatedAt: "desc" }, skip: (page - 1) * limit, take: limit,
        // no profilePhoto / phone / address in list results
        select: { id: true, fullName: true, jobTitle: true, summary: true, skills: true, templateId: true, tags: { select: { name: true } } },
      }),
      prisma.resume.count({ where }),
    ]);
    return ok({ data, page, limit, total, totalPages: Math.ceil(total / limit) });
  } catch (e) {
    return serverError(e);
  }
}
