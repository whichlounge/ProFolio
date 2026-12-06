import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import ResumePreview from "@/components/ResumePreview";
import PrintButton from "@/components/PrintButton";
import { requireUser } from "@/lib/session";
import { loadResume, toResumeData } from "@/lib/resume-service";

export const metadata: Metadata = {
  title: "Resume Preview | ProFolio",
  description: "Preview your professional resume.",
};

export default async function PreviewPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const user = await requireUser();
  const { id } = await searchParams;
  if (!id) redirect("/dashboard");

  const r = await loadResume(id, user, "read"); // owner or admin only
  if (!r.ok) {
    if (r.status === 403) redirect("/forbidden");
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Resume Preview</h1>
          <p className="mt-2 text-gray-500">See how your completed resume looks.</p>
        </div>

        <div className="flex gap-3">
          {r.resume.userId === user.id && (
            <Link
              href={`/editor?id=${r.resume.id}`}
              className="rounded-lg border px-5 py-3 text-sm font-medium hover:bg-gray-50"
            >
              Edit Resume
            </Link>
          )}
          <PrintButton />
        </div>
      </div>

      <ResumePreview resume={toResumeData(r.resume)} />
    </main>
  );
}
