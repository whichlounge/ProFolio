import { signOut } from "@/auth";
import { ok, serverError } from "@/lib/api";

// JSON logout for Postman / API clients. Clears the Auth.js session cookie.
export async function POST() {
  try {
    await signOut({ redirect: false });
    return ok({ message: "Logged out" });
  } catch (e) {
    return serverError(e);
  }
}
