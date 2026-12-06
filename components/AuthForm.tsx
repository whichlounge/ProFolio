"use client";

import { useActionState } from "react";
import Link from "next/link";
import { loginAction, registerAction, type FormState } from "@/app/actions/auth";

const input = "mt-2 w-full rounded-lg border border-gray-300 p-3 font-normal outline-none focus:border-purple-500";

export default function AuthForm({ mode, callbackUrl }: { mode: "login" | "register"; callbackUrl?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    mode === "login" ? loginAction : registerAction,
    undefined
  );

  return (
    <form action={action} noValidate className="space-y-5 rounded-2xl border border-gray-100 bg-white p-8 shadow-sm">
      {mode === "register" && (
        <>
          <label className="block text-sm font-medium">
            Full Name
            <input name="name" type="text" placeholder="Your name" className={input} />
          </label>
          <fieldset className="text-sm font-medium">
            <legend>I am a...</legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {[
                ["USER", "Job seeker", "Build resumes"],
                ["RECRUITER", "Recruiter", "Find candidates"],
              ].map(([value, label, hint]) => (
                <label key={value} className="flex cursor-pointer items-start gap-2 rounded-lg border border-gray-300 p-3 has-[:checked]:border-[#6854d9] has-[:checked]:bg-purple-50">
                  <input type="radio" name="accountType" value={value} defaultChecked={value === "USER"} className="mt-1 accent-[#6854d9]" />
                  <span>{label}<span className="block text-xs font-normal text-gray-500">{hint}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <label className="block text-sm font-medium">
        Email
        <input name="email" type="email" placeholder="you@example.com" className={input} />
      </label>
      <label className="block text-sm font-medium">
        Password
        <input name="password" type="password" placeholder="••••••••" className={input} />
        {mode === "register" && (
          <span className="mt-1 block text-xs font-normal text-gray-400">At least 8 characters, with a letter and a number.</span>
        )}
      </label>
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-xl bg-[#6854d9] px-6 py-3 font-semibold text-white hover:bg-[#5541c2] disabled:opacity-60"
      >
        {pending ? "Please wait..." : mode === "login" ? "Login" : "Create Account"}
      </button>

      <p className="text-center text-sm text-gray-500">
        {mode === "login" ? (
          <>No account? <Link href="/register" className="font-semibold text-[#6854d9]">Sign up</Link></>
        ) : (
          <>Already registered? <Link href="/login" className="font-semibold text-[#6854d9]">Login</Link></>
        )}
      </p>
    </form>
  );
}
