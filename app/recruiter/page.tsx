import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireRecruiter } from "@/lib/session";
import { removeShortlistAction } from "@/app/actions/recruiter";
import ShortlistForm from "@/components/ShortlistForm";
import DeleteButton from "@/components/DeleteButton";

export const metadata: Metadata = { title: "Recruiter Dashboard" };

const card = "rounded-2xl border border-gray-100 bg-white p-5 shadow-sm";
const field = "rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm text-gray-600 outline-none focus:border-[#6854d9]";
const PAGE_SIZE = 9;

export default async function RecruiterPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; tag?: string; page?: string }>;
}) {
  const recruiter = await requireRecruiter(); // RECRUITER or ADMIN, checked on the server
  const { q = "", tag = "", page: pageParam = "1" } = await searchParams;
  const page = Math.max(1, parseInt(pageParam) || 1);

  // recruiters only ever see resumes their owners marked public
  const where: Prisma.ResumeWhereInput = {
    isPublic: true,
    ...(q ? { OR: [
      { fullName: { contains: q, mode: "insensitive" } },
      { jobTitle: { contains: q, mode: "insensitive" } },
      { skills: { has: q } },
    ] } : {}),
    ...(tag ? { tags: { some: { name: tag.toLowerCase() } } } : {}),
  };

  const [resumes, total, tags, shortlist] = await Promise.all([
    prisma.resume.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: { id: true, fullName: true, jobTitle: true, skills: true, tags: { select: { name: true } } },
    }),
    prisma.resume.count({ where }),
    prisma.tag.findMany({ orderBy: { name: "asc" }, select: { name: true } }),
    prisma.shortlist.findMany({
      where: { recruiterId: recruiter.id }, // only MY shortlist
      orderBy: { createdAt: "desc" },
      select: { id: true, note: true, resumeId: true, resume: { select: { fullName: true, jobTitle: true, isPublic: true } } },
    }),
  ]);
  const saved = new Map(shortlist.map((s) => [s.resumeId, s]));
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pageLink = (p: number) => `/recruiter?${new URLSearchParams({ q, tag, page: String(p) })}`;

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">
        <div>
          <p className="text-sm font-semibold text-[#6854d9]">RECRUITER</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#171b2d]">Find candidates</h1>
          <p className="mt-2 text-gray-500">Browse resumes that job seekers have made visible to recruiters.</p>
        </div>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">My shortlist ({shortlist.length})</h2>
          {shortlist.length === 0 && <p className="text-sm text-gray-400">Nothing shortlisted yet.</p>}
          <div className="space-y-3">
            {shortlist.map((s) => (
              <div key={s.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4">
                <div>
                  <p className="font-semibold">{s.resume.fullName}</p>
                  <p className="text-sm text-gray-500">{s.resume.jobTitle || "—"}{!s.resume.isPublic && " · (now private)"}</p>
                  {s.note && <p className="mt-1 text-sm text-gray-600">📝 {s.note}</p>}
                </div>
                <div className="flex gap-2">
                  {s.resume.isPublic && (
                    <Link href={`/preview?id=${s.resumeId}`} className="rounded-xl border px-3 py-2.5 text-sm font-semibold hover:bg-gray-50">View</Link>
                  )}
                  <form action={removeShortlistAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <DeleteButton label="Remove" message="Remove from your shortlist?" />
                  </form>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <form method="get" className="flex flex-col gap-4 sm:flex-row">
            <input name="q" defaultValue={q} placeholder="Search name, job title or exact skill..." className={`flex-1 ${field}`} />
            <select name="tag" defaultValue={tag} className={field}>
              <option value="">All tags</option>
              {tags.map((t) => <option key={t.name} value={t.name}>#{t.name}</option>)}
            </select>
            <button className="rounded-xl bg-[#6854d9] px-6 py-3 text-sm font-semibold text-white">Search</button>
          </form>

          <p className="mt-5 text-sm text-gray-500">{total} public resume{total === 1 ? "" : "s"} found</p>

          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((r) => (
              <div key={r.id} className={card}>
                <h3 className="text-lg font-bold text-gray-900">{r.fullName}</h3>
                <p className="text-sm text-gray-500">{r.jobTitle || "No job title"}</p>
                <p className="mt-2 text-xs text-gray-500">{r.skills.slice(0, 5).join(" · ")}</p>
                <p className="mt-2 flex flex-wrap gap-1">
                  {r.tags.map((t) => <span key={t.name} className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">#{t.name}</span>)}
                </p>
                <Link href={`/preview?id=${r.id}`} className="mt-3 inline-block text-sm font-semibold text-[#6854d9] hover:underline">View resume →</Link>
                <ShortlistForm resumeId={r.id} note={saved.get(r.id)?.note} saved={saved.has(r.id)} />
              </div>
            ))}
          </div>
          {resumes.length === 0 && (
            <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white py-12 text-center text-gray-500">No resumes match your search.</div>
          )}

          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4 text-sm">
              {page > 1 && <Link href={pageLink(page - 1)} className="rounded-lg border bg-white px-4 py-2">← Prev</Link>}
              <span>Page {page} of {totalPages}</span>
              {page < totalPages && <Link href={pageLink(page + 1)} className="rounded-lg border bg-white px-4 py-2">Next →</Link>}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
