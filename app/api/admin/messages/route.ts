import { prisma } from "@/lib/prisma";
import { apiAdmin, ok, serverError } from "@/lib/api";

export async function GET() {
  try {
    const a = await apiAdmin();
    if ("res" in a) return a.res;
    return ok(await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } }));
  } catch (e) {
    return serverError(e);
  }
}
