import { prisma } from "@/lib/prisma";
import { fail, ok, readJson, serverError } from "@/lib/api";
import { contactSchema, firstError } from "@/lib/validation";

// Public endpoint
export async function POST(req: Request) {
  try {
    const p = contactSchema.safeParse(await readJson(req));
    if (!p.success) return fail(firstError(p.error), 400);
    await prisma.contactMessage.create({ data: p.data });
    return ok({ message: "Message received" }, 201);
  } catch (e) {
    return serverError(e);
  }
}
