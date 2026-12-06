import { prisma } from "@/lib/prisma";
import { fail, isObjectId, ok, readJson, serverError } from "@/lib/api";
import { getCurrentUser } from "@/lib/session";
import { firstError, shortlistSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };
const noteSchema = shortlistSchema.pick({ note: true });

// Loads an entry and checks it belongs to the logged-in recruiter
async function ownEntry(id: string) {
  const user = await getCurrentUser();
  if (!user) return { res: fail("Not logged in", 401) };
  if (user.role !== "RECRUITER") return { res: fail("Recruiter access required", 403) };
  if (!isObjectId(id)) return { res: fail("Shortlist entry not found", 404) };
  const entry = await prisma.shortlist.findUnique({ where: { id }, select: { recruiterId: true } });
  if (!entry) return { res: fail("Shortlist entry not found", 404) };
  if (entry.recruiterId !== user.id) return { res: fail("You do not have access to this entry", 403) };
  return { user };
}

// PATCH /api/shortlist/:id { note }
export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const o = await ownEntry(id);
    if ("res" in o) return o.res;
    const p = noteSchema.safeParse(await readJson(req));
    if (!p.success) return fail(firstError(p.error), 400);
    return ok(await prisma.shortlist.update({ where: { id }, data: { note: p.data.note }, select: { id: true, note: true, resumeId: true } }));
  } catch (e) {
    return serverError(e);
  }
}

// DELETE /api/shortlist/:id
export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const o = await ownEntry(id);
    if ("res" in o) return o.res;
    await prisma.shortlist.delete({ where: { id } });
    return ok({ message: "Removed from shortlist" });
  } catch (e) {
    return serverError(e);
  }
}
