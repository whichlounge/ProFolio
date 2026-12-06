import { prisma } from "@/lib/prisma";
import { apiAdmin, fail, isObjectId, ok, readJson, serverError } from "@/lib/api";
import { firstError, roleSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };
const sel = { id: true, name: true, email: true, role: true } as const;

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    const { id } = await params;
    if (!isObjectId(id)) return fail("User not found", 404);
    const p = roleSchema.safeParse(await readJson(req));
    if (!p.success) return fail(firstError(p.error), 400);
    if (id === a.user.id) return fail("You cannot change your own role", 400);
    const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return fail("User not found", 404);
    return ok(await prisma.user.update({ where: { id }, data: { role: p.data.role }, select: sel }));
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    const { id } = await params;
    if (!isObjectId(id)) return fail("User not found", 404);
    if (id === a.user.id) return fail("You cannot delete your own account", 400);
    const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
    if (!exists) return fail("User not found", 404);
    await prisma.user.delete({ where: { id } });
    return ok({ message: "User deleted" });
  } catch (e) {
    return serverError(e);
  }
}
