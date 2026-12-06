import { prisma } from "@/lib/prisma";
import { apiAdmin, apiUser, fail, ok, readJson, serverError } from "@/lib/api";
import { firstError, tagSchema } from "@/lib/validation";

export async function GET() {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    return ok(await prisma.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }));
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(req: Request) {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    const p = tagSchema.safeParse(await readJson(req));
    if (!p.success) return fail(firstError(p.error), 400);
    const exists = await prisma.tag.findUnique({ where: { name: p.data.name } });
    if (exists) return fail("Tag already exists", 409);
    return ok(await prisma.tag.create({ data: p.data, select: { id: true, name: true } }), 201);
  } catch (e) {
    return serverError(e);
  }
}
