// Auth.js endpoints: /api/auth/session, /api/auth/csrf, /api/auth/callback/*, /api/auth/signin/*, ...
import { handlers } from "@/auth";

export const { GET, POST } = handlers;
