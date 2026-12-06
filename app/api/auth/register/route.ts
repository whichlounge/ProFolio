import { registerUser } from "@/lib/auth-service";
import { fail, ok, readJson, serverError } from "@/lib/api";

// Creates an account (USER or RECRUITER). Log in afterwards with POST /api/auth/login.
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (!body) return fail("Invalid JSON body", 400);
    const result = await registerUser(body);
    if ("error" in result) return fail(result.error, result.status);
    return ok({ user: result.user }, 201);
  } catch (e) {
    return serverError(e);
  }
}
