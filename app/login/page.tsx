import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";
import GitHubButton from "@/components/GitHubButton";
import { githubEnabled } from "@/auth";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string; error?: string }> }) {
  const { callbackUrl, error } = await searchParams;
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="mb-6 text-center text-3xl font-extrabold text-[#171b2d]">Welcome back</h1>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">Sign-in failed. Please try again.</p>
      )}
      <AuthForm mode="login" callbackUrl={callbackUrl} />
      {githubEnabled && <GitHubButton callbackUrl={callbackUrl} />}
    </div>
  );
}
