import { prisma } from "@/lib/prisma";
import { fail, ok, readJson, serverError } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { firstError, shortlistSchema } from "@/lib/validation";

const select = {
  id: true, note: true, createdAt: true, resumeId: true,
  resume: { select: { fullName: true, jobTitle: true } },
} as const;

async function recruiter() {
  const user = await getCurrentUser();
  if (!user) return { res: fail("Not logged in", 401) };
  if (user.role !== "RECRUITER") return { res: fail("Recruiter access required", 403) };
  return { user };
}

// GET /api/shortlist - the logged-in recruiter's own shortlist
export async function GET() {
  try {
    const r = await recruiter();
    if ("res" in r) return r.res;
    return ok(await prisma.shortlist.findMany({ where: { recruiterId: r.user.id }, orderBy: { createdAt: "desc" }, select }));
  } catch (e) {
    return serverError(e);
  }
}

// POST /api/shortlist { resumeId, note? }
export async function POST(req: Request) {
  try {
    const r = await recruiter();
    if ("res" in r) return r.res;
    const p = shortlistSchema.safeParse(await readJson(req));
    if (!p.success) return fail(firstError(p.error), 400);
    const resume = await prisma.resume.findUnique({ where: { id: p.data.resumeId }, select: { isPublic: true } });
    if (!resume || !resume.isPublic) return fail("Resume not found", 404);
    const exists = await prisma.shortlist.findUnique({
      where: { recruiterId_resumeId: { recruiterId: r.user.id, resumeId: p.data.resumeId } },
      select: { id: true },
    });
    if (exists) return fail("Resume is already on your shortlist", 409);
    const entry = await prisma.shortlist.create({ data: { ...p.data, recruiterId: r.user.id }, select });
    return ok(entry, 201);
  } catch (e) {
    return serverError(e);
  }
}
