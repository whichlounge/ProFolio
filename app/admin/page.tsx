import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/session";
import {
  addTagAction, deleteMessageAction, deleteTagAction, deleteUserAction, setRoleAction,
} from "@/app/actions/admin";
import { deleteResumeAction } from "@/app/actions/resume";
import DeleteButton from "@/components/DeleteButton";

export const metadata: Metadata = { title: "Admin Dashboard" };

const card = "rounded-2xl border border-gray-100 bg-white p-6 shadow-sm";
const th = "px-3 py-2 text-left text-xs font-semibold uppercase text-gray-500";
const td = "px-3 py-2 text-sm text-gray-700";

export default async function AdminPage() {
  const admin = await requireAdmin(); // server-side role check (proxy is only the first layer)

  const [users, resumes, tags, messages, resumeCount, messageCount, shortlistCount] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, email: true, role: true, _count: { select: { resumes: true } } },
    }),
    prisma.resume.findMany({
      orderBy: { updatedAt: "desc" },
      take: 15,
      select: { id: true, fullName: true, jobTitle: true, isPublic: true, updatedAt: true, user: { select: { email: true } } },
    }),
    prisma.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 20 }),
    prisma.resume.count(),
    prisma.contactMessage.count(),
    prisma.shortlist.count(),
  ]);

  return (
    <div className="min-h-screen bg-[#f8f9fc]">
      <div className="mx-auto max-w-7xl space-y-10 px-6 py-12">
        <div>
          <p className="text-sm font-semibold text-[#6854d9]">ADMIN</p>
          <h1 className="mt-2 text-3xl font-extrabold text-[#171b2d]">Admin Dashboard</h1>
        </div>

        <div className="grid gap-5 sm:grid-cols-4">
          <div className={card}><p className="text-sm text-gray-500">Users</p><p className="mt-2 text-3xl font-extrabold">{users.length}</p></div>
          <div className={card}><p className="text-sm text-gray-500">Resumes</p><p className="mt-2 text-3xl font-extrabold">{resumeCount}</p></div>
          <div className={card}><p className="text-sm text-gray-500">Messages</p><p className="mt-2 text-3xl font-extrabold">{messageCount}</p></div>
          <div className={card}><p className="text-sm text-gray-500">Shortlisted</p><p className="mt-2 text-3xl font-extrabold">{shortlistCount}</p></div>
        </div>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Users</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Role</th><th className={th}>Resumes</th><th className={th}>Actions</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td className={td}>{u.name}</td>
                    <td className={td}>{u.email}</td>
                    <td className={td}>{u.role}</td>
                    <td className={td}>{u._count.resumes}</td>
                    <td className={td}>
                      {u.id === admin.id ? (
                        <span className="text-xs text-gray-400">You</span>
                      ) : (
                        <div className="flex gap-2">
                          <form action={setRoleAction} className="flex gap-1">
                            <input type="hidden" name="id" value={u.id} />
                            <select name="role" defaultValue={u.role} aria-label={`Role for ${u.email}`} className="rounded-lg border px-2 py-2 text-sm">
                              <option value="USER">USER</option>
                              <option value="RECRUITER">RECRUITER</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                            <button className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">Save</button>
                          </form>
                          <form action={deleteUserAction}>
                            <input type="hidden" name="id" value={u.id} />
                            <DeleteButton message={`Delete ${u.email} and all their resumes?`} />
                          </form>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Latest resumes (all users)</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead><tr><th className={th}>Name</th><th className={th}>Job title</th><th className={th}>Owner</th><th className={th}>Visibility</th><th className={th}>Actions</th></tr></thead>
              <tbody>
                {resumes.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className={td}>{r.fullName}</td>
                    <td className={td}>{r.jobTitle || "—"}</td>
                    <td className={td}>{r.user.email}</td>
                    <td className={td}>{r.isPublic ? "Public" : "Private"}</td>
                    <td className={td}>
                      <div className="flex gap-2">
                        <Link href={`/preview?id=${r.id}`} className="rounded-lg border px-3 py-2 text-sm hover:bg-gray-50">View</Link>
                        <form action={deleteResumeAction}>
                          <input type="hidden" name="id" value={r.id} />
                          <DeleteButton message="Delete this resume?" />
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <form key={t.id} action={deleteTagAction} className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm">
                #{t.name}
                <input type="hidden" name="id" value={t.id} />
                <button className="ml-1 text-red-500" aria-label={`Delete ${t.name}`}>×</button>
              </form>
            ))}
          </div>
          <form action={addTagAction} className="mt-4 flex gap-3">
            <input name="name" placeholder="New tag" className="rounded-lg border border-gray-300 p-3 text-sm" />
            <button className="rounded-xl bg-[#6854d9] px-5 py-3 text-sm font-semibold text-white">Add tag</button>
          </form>
        </section>

        <section className={card}>
          <h2 className="mb-4 text-xl font-bold">Contact messages</h2>
          {messages.length === 0 && <p className="text-sm text-gray-400">No messages yet.</p>}
          <div className="space-y-3">
            {messages.map((m) => (
              <div key={m.id} className="flex items-start justify-between gap-4 rounded-xl border p-4">
                <div>
                  <p className="font-semibold">{m.name} <span className="font-normal text-gray-500">&lt;{m.email}&gt;</span></p>
                  {m.subject && <p className="text-sm text-gray-600">{m.subject}</p>}
                  <p className="mt-1 text-sm text-gray-600">{m.message}</p>
                </div>
                <form action={deleteMessageAction}>
                  <input type="hidden" name="id" value={m.id} />
                  <DeleteButton message="Delete this message?" />
                </form>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
