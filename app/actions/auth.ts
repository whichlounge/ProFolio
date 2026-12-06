"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { homeFor } from "@/auth.config";
import { credentialsLogin, registerUser, safeCallback } from "@/lib/auth-service";

export type FormState = { error?: string; success?: string } | undefined;

export async function registerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const password = formData.get("password");
  const result = await registerUser({
    name: formData.get("name"),
    email: formData.get("email"),
    password,
    accountType: formData.get("accountType") || "USER",
  });
  if ("error" in result) return { error: result.error };

  // log the new user straight in
  const login = await credentialsLogin({ email: result.user.email, password });
  if ("error" in login) redirect("/login");
  redirect(homeFor(result.user.role));
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const result = await credentialsLogin({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if ("error" in result) return { error: result.error };
  redirect(safeCallback(formData.get("callbackUrl"), homeFor(result.user.role)));
}

export async function githubLoginAction(formData: FormData) {
  await signIn("github", { redirectTo: safeCallback(formData.get("callbackUrl"), "/dashboard") });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}
