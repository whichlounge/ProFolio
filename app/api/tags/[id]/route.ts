import { prisma } from "@/lib/prisma";
import { apiAdmin, fail, isObjectId, ok, serverError } from "@/lib/api";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    const { id } = await params;
    if (!isObjectId(id)) return fail("Tag not found", 404);
    const tag = await prisma.tag.findUnique({ where: { id }, select: { id: true } });
    if (!tag) return fail("Tag not found", 404);
    await prisma.tag.delete({ where: { id } });
    return ok({ message: "Tag deleted" });
  } catch (e) {
    return serverError(e);
  }
}
