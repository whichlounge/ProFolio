import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import GitHubButton from "@/components/GitHubButton";
import { githubEnabled } from "@/auth";

export const metadata: Metadata = { title: "Sign Up" };

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="mb-6 text-center text-3xl font-extrabold text-[#171b2d]">Create your account</h1>
      <AuthForm mode="register" />
      {githubEnabled && <GitHubButton />}
    </div>
  );
}
