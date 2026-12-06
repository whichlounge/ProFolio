import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ResumeEditor from "@/components/ResumeEditor";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { loadResume, toResumeData } from "@/lib/resume-service";
import sampleResumeDetails from "@/data/sample-resume-details";
import type { ResumeData } from "@/types/resume";

export const metadata: Metadata = {
  title: "Resume Editor | ProFolio",
  description: "Create and edit your professional resume.",
};

const empty: ResumeData = {
  fullName: "", email: "", phone: "", address: "", jobTitle: "", summary: "",
  templateId: "modern", profilePhoto: "", education: [], experience: [],
  skills: [], projects: [], tags: [], isPublic: false,
};

export default async function EditorPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; sample?: string; template?: string }>;
}) {
  const user = await requireUser();
  const { id, sample, template } = await searchParams;

  const templates = await prisma.template.findMany({
    orderBy: { name: "asc" },
    select: { slug: true, name: true },
  });

  let initial: ResumeData = { ...empty, templateId: template || "modern" };
  let resumeId: string | null = null;

  if (id) {
    const r = await loadResume(id, user, "write"); // ownership check
    if (!r.ok) {
      if (r.status === 403) redirect("/forbidden");
      notFound();
    }
    initial = toResumeData(r.resume);
    resumeId = r.resume.id;
  } else if (sample && sampleResumeDetails[sample]) {
    initial = {
      ...empty,
      ...sampleResumeDetails[sample],
      tags: [],
      templateId: template || sampleResumeDetails[sample].templateId || "modern",
    };
  }

  return <ResumeEditor key={resumeId ?? "new"} initial={initial} resumeId={resumeId} templates={templates} />;
}
