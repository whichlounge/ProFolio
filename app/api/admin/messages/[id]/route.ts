import { prisma } from "@/lib/prisma";
import { apiAdmin, fail, isObjectId, ok, serverError } from "@/lib/api";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    const { id } = await params;
    if (!isObjectId(id)) return fail("Message not found", 404);
    const m = await prisma.contactMessage.findUnique({ where: { id }, select: { id: true } });
    if (!m) return fail("Message not found", 404);
    await prisma.contactMessage.delete({ where: { id } });
    return ok({ message: "Message deleted" });
  } catch (e) {
    return serverError(e);
  }
}
