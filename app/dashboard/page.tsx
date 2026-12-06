import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { resumeSelect } from "@/lib/resume-service";
import { deleteResumeAction } from "@/app/actions/resume";
import sampleResumes from "@/data/sample-resumes";
import ResumeCard from "@/components/ResumeCard";
import SectionHeading from "@/components/SectionHeading";
import DeleteButton from "@/components/DeleteButton";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage, search and organize your resumes with ProFolio.",
};

const field = "rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm text-gray-600 outline-none focus:border-[#6854d9]";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; sort?: string }>;
}) {
  const user = await requireUser();
  const { q = "", status = "All", sort = "recent" } = await searchParams;

  // Server Component reads straight from the DB, always scoped to the logged-in user
  const mine: Prisma.ResumeWhereInput = { userId: user.id };
  const where: Prisma.ResumeWhereInput = {
    ...mine,
    ...(q ? { OR: [
      { fullName: { contains: q, mode: "insensitive" } },
      { jobTitle: { contains: q, mode: "insensitive" } },
    ] } : {}),
  };

  const [all, found] = await Promise.all([
    prisma.resume.findMany({ where: mine, select: { jobTitle: true, summary: true } }),
    prisma.resume.findMany({
      where,
      orderBy: sort === "name" ? { fullName: "asc" } : { updatedAt: "desc" },
      select: resumeSelect,
    }),
  ]);

  const isDone = (r: { jobTitle: string; summary: string }) => Boolean(r.jobTitle && r.summary);
  const completed = all.filter(isDone).length;
  const drafts = all.length - completed;
  const resumes = found.filter((r) =>
    status === "Completed" ? isDone(r) : status === "Draft" ? !isDone(r) : true
  );

  const samples = sampleResumes.filter(
    (r) => r.name.toLowerCase().includes(q.toLowerCase()) || r.role.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[#6854d9]">YOUR WORKSPACE</p>
            <h1 className="mt-2 text-3xl font-extrabold text-[#171b2d] md:text-4xl">
              Welcome, {user.name}
            </h1>
            <p className="mt-3 text-gray-500">Manage your resumes and keep your career journey organized.</p>
          </div>
          <Link
            href="/editor"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#6854d9] px-6 py-3.5 font-semibold text-white shadow-md shadow-purple-200 hover:bg-[#5541c2]"
          >
            <span className="text-xl">+</span> Create New Resume
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {[
            ["My Resumes", all.length, "text-[#171b2d]", "Your saved resumes"],
            ["Completed Resumes", completed, "text-green-600", "Ready for printing"],
            ["Draft Resumes", drafts, "text-amber-500", "Still in progress"],
          ].map(([label, n, color, sub]) => (
            <div key={label as string} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <p className="text-sm text-gray-500">{label}</p>
              <h2 className={`mt-3 text-3xl font-extrabold ${color}`}>{n}</h2>
              <p className="mt-2 text-xs text-gray-400">{sub}</p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl bg-gradient-to-r from-[#5140b8] to-[#8873ee] p-7 md:flex-row md:items-center md:px-10">
          <div>
            <h2 className="text-xl font-bold text-white">Ready for your next opportunity?</h2>
            <p className="mt-2 text-sm text-purple-100">Create a fresh resume using one of our professional templates.</p>
          </div>
          <Link
            href="/templates"
            className="whitespace-nowrap rounded-xl bg-white px-6 py-3 text-center text-sm font-bold text-[#6854d9] hover:bg-purple-50"
          >
            Browse Templates →
          </Link>
        </div>

        <div className="mt-14">
          <SectionHeading title="My Resumes" description="Search, edit and manage the resumes you have created." />

          {/* plain GET form: filters live in the URL, no client JS needed */}
          <form method="get" className="mt-7 flex flex-col gap-4 sm:flex-row">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search by name or job title..."
              className={`flex-1 ${field}`}
            />
            <select name="status" defaultValue={status} className={field}>
              <option value="All">All Resumes</option>
              <option value="Completed">Completed</option>
              <option value="Draft">Drafts</option>
            </select>
            <select name="sort" defaultValue={sort} className={field}>
              <option value="recent">Recently Updated</option>
              <option value="name">Name (A–Z)</option>
            </select>
            <button type="submit" className="rounded-xl bg-[#6854d9] px-6 py-3 text-sm font-semibold text-white">
              Apply
            </button>
          </form>

          {resumes.length > 0 ? (
            <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {resumes.map((r) => (
                <div key={r.id} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 font-bold text-purple-700">
                      {r.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() || "R"}
                    </div>
                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
                      {isDone(r) ? "Completed" : "Draft"}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">{r.fullName || "Untitled Resume"}</h3>
                  <p className="mt-1 text-sm text-gray-500">{r.jobTitle || "No job title added"}</p>
                  {r.tags.length > 0 && (
                    <p className="mt-2 flex flex-wrap gap-1">
                      {r.tags.map((t) => (
                        <span key={t.id} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">#{t.name}</span>
                      ))}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-gray-400">Updated: {r.updatedAt.toLocaleDateString("en-GB")}</p>

                  <div className="mt-5 flex gap-3">
                    <Link
                      href={`/editor?id=${r.id}`}
                      className="flex-1 rounded-xl bg-[#6854d9] px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-[#5541c2]"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/preview?id=${r.id}`}
                      className="rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      View
                    </Link>
                    <form action={deleteResumeAction}>
                      <input type="hidden" name="id" value={r.id} />
                      <DeleteButton message="Delete this resume? This cannot be undone." />
                    </form>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
              <div className="text-4xl">📄</div>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                {all.length === 0 ? "You haven't created a resume yet" : "No resumes found"}
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                {all.length === 0
                  ? "Create your first resume or start with one of our examples below."
                  : "Try changing your search or filter."}
              </p>
              {all.length > 0 && (
                <Link href="/dashboard" className="mt-5 inline-block font-semibold text-[#6854d9] hover:underline">
                  Clear filters
                </Link>
              )}
            </div>
          )}
        </div>

        <div className="mt-16">
          <SectionHeading title="Sample Resumes" description="Explore these examples for inspiration or use one as a starting point." />
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {samples.map((r) => (
              <ResumeCard key={r.id} resume={r} />
            ))}
          </div>
          {samples.length === 0 && (
            <p className="mt-7 text-center text-sm text-gray-500">No sample resumes match your search.</p>
          )}
        </div>
      </div>
    </div>
  );
}
