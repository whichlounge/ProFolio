import { prisma } from "@/lib/prisma";
import { ok, serverError } from "@/lib/api";

// Public endpoint
export async function GET() {
  try {
    return ok(await prisma.template.findMany({ orderBy: { name: "asc" } }));
  } catch (e) {
    return serverError(e);
  }
}
