import { credentialsLogin } from "@/lib/auth-service";
import { fail, ok, readJson, serverError } from "@/lib/api";

// JSON login for Postman / API clients. Sets the Auth.js session cookie.
export async function POST(req: Request) {
  try {
    const body = await readJson(req);
    if (!body) return fail("Invalid JSON body", 400);
    const result = await credentialsLogin(body);
    if ("error" in result) return fail(result.error, result.status);
    return ok({ user: result.user });
  } catch (e) {
    return serverError(e);
  }
}
