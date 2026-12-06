import { apiUser, ok, fail, readJson, serverError } from "@/lib/api";
import { loadResume, parseResume, removeResume, toResumeData, updateResume } from "@/lib/resume-service";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    const { id } = await params;
    const r = await loadResume(id, a.user, "read");
    if (!r.ok) return fail(r.error, r.status);
    return ok(r.resume);
  } catch (e) {
    return serverError(e);
  }
}

async function save(req: Request, ctx: Ctx, partial: boolean) {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    const { id } = await ctx.params;
    const r = await loadResume(id, a.user, "write"); // owner only
    if (!r.ok) return fail(r.error, r.status);
    const body = await readJson(req);
    if (!body || typeof body !== "object") return fail("Invalid JSON body", 400);
    const input = partial ? { ...toResumeData(r.resume), ...(body as object) } : body;
    const parsed = parseResume(input);
    if ("error" in parsed) return fail(parsed.error, 400);
    return ok(await updateResume(id, parsed.data));
  } catch (e) {
    return serverError(e);
  }
}

export const PUT = (req: Request, ctx: Ctx) => save(req, ctx, false);
export const PATCH = (req: Request, ctx: Ctx) => save(req, ctx, true);

export async function DELETE(_req: Request, { params }: Ctx) {
  try {
    const a = await apiUser();
    if ("res" in a) return a.res;
    const { id } = await params;
    const r = await removeResume(id, a.user);
    if (!r.ok) return fail(r.error, r.status);
    return ok({ message: "Resume deleted" });
  } catch (e) {
    return serverError(e);
  }
}
