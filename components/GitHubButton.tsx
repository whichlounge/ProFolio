import { githubLoginAction } from "@/app/actions/auth";

// Server Component: rendered only when GitHub OAuth keys are configured
export default function GitHubButton({ callbackUrl }: { callbackUrl?: string }) {
  return (
    <form action={githubLoginAction} className="mt-4">
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <button className="w-full rounded-xl border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-800 hover:bg-gray-50">
        Continue with GitHub
      </button>
    </form>
  );
}
