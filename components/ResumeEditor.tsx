"use client";

import { useState, useTransition } from "react";
import Button from "@/components/Button";
import Link from "next/link";
import type { ResumeData } from "@/types/resume";
import { saveResumeAction } from "@/app/actions/resume";

type Field = "education" | "experience" | "skills" | "projects" | "tags";

export default function ResumeEditor({
  initial,
  resumeId,
  templates,
}: {
  initial: ResumeData;
  resumeId: string | null;
  templates: { slug: string; name: string }[];
}) {
  const [resume, setResume] = useState<ResumeData>(initial);
  const [activeResumeId, setActiveResumeId] = useState<string | null>(resumeId);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, startTransition] = useTransition();

  function updateField(field: string, value: string) {
    setResume({ ...resume, [field]: value });
    setSuccess("");
  }

  function addItem(field: Field) {
    setResume({ ...resume, [field]: [...resume[field], ""] });
    setSuccess("");
  }

  function updateItem(
    field: Field,
    index: number,
    value: string
  ) {
    const updated = [...resume[field]];
    updated[index] = value;
    setResume({ ...resume, [field]: updated });
    setSuccess("");
  }

  function removeItem(
    field: Field,
    index: number
  ) {
    setResume({
      ...resume,
      [field]: resume[field].filter((_, i) => i !== index),
    });
    setSuccess("");
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!resume.fullName.trim() || !resume.email.trim()) {
      setError("Please enter your name and email.");
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(resume.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    startTransition(async () => {
      const res = await saveResumeAction(activeResumeId, resume);
      if ("error" in res) {
        setError(res.error);
        setSuccess("");
        return;
      }
      setActiveResumeId(res.id);
      window.history.replaceState(null, "", `/editor?id=${res.id}`);
      setError("");
      setSuccess("Your resume has been saved successfully!");
    });
  }

  const sections = [
    { title: "Education", field: "education" as const },
    { title: "Experience", field: "experience" as const },
    { title: "Skills", field: "skills" as const },
    { title: "Projects", field: "projects" as const },
    { title: "Tags", field: "tags" as const },
  ];

  return (
    <main className="mx-auto max-w-4xl px-5 py-12">
      <h1 className="mb-2 text-3xl font-bold">Build Your Resume</h1>
      
      
<div className="mb-8 rounded-xl border border-purple-100 bg-purple-50 p-5">
  <h2 className="mb-3 text-lg font-semibold text-gray-800">
    Resume Template
  </h2>

  <select
    value={resume.templateId || "modern"}
    onChange={(e) =>
      setResume({
        ...resume,
        templateId: e.target.value,
      })
    }
    className="w-full rounded-lg border border-gray-300 bg-white p-3 text-gray-800"
  >
    {templates.map((t) => (
      <option key={t.slug} value={t.slug}>{t.name}</option>
    ))}
  </select>

  {["creative", "bold"].includes(resume.templateId || "modern") && (
    <div className="mt-5">
      <label className="mb-2 block font-medium text-gray-700">
        Profile Photo
      </label>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];

          if (!file) return;

          if (file.size > 2 * 1024 * 1024) {
            alert("Please choose an image smaller than 2 MB.");
            e.target.value = "";
            return;
          }

          const reader = new FileReader();

          reader.onloadend = () => {
            setResume({
              ...resume,
              profilePhoto: reader.result as string,
            });
          };

          reader.readAsDataURL(file);
        }}
        className="w-full text-sm text-gray-700"
      />

      {resume.profilePhoto && (
        <img
          src={resume.profilePhoto}
          alt="Profile preview"
          className="mt-4 h-20 w-20 rounded-full object-cover"
        />
      )}
    </div>
  )}
</div>

      
      <p className="mb-8 text-gray-500">
        Add your details to create your professional resume.
      </p>


      <form onSubmit={handleSubmit} className="space-y-8">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold">Personal Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["Full Name", "fullName", "Your full name"],
              ["Email", "email", "Your email address"],
              ["Phone", "phone", "Your phone number"],
              ["Address", "address", "Your location"],
              ["Job Title", "jobTitle", "e.g. Software Developer"],
            ].map(([label, field, placeholder]) => (
              <label key={field} className="space-y-2 text-sm font-medium">
                {label}
                <input
                  type="text"
                  value={resume[field as keyof typeof resume] as string}
                  onChange={(e) => updateField(field, e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-lg border border-gray-300 p-3 font-normal outline-none focus:border-purple-500"
                />
              </label>
            ))}
          </div>

          <label className="mt-4 block space-y-2 text-sm font-medium">
            Professional Summary
            <textarea
              value={resume.summary}
              onChange={(e) => updateField("summary", e.target.value)}
              placeholder="Write a short introduction about yourself..."
              rows={4}
              className="w-full rounded-lg border border-gray-300 p-3 font-normal outline-none focus:border-purple-500"
            />
          </label>

          <label className="mt-5 flex items-center gap-3 rounded-lg bg-purple-50 p-4 text-sm">
            <input
              type="checkbox"
              checked={Boolean(resume.isPublic)}
              onChange={(e) => { setResume({ ...resume, isPublic: e.target.checked }); setSuccess(""); }}
              className="h-4 w-4 accent-[#6854d9]"
            />
            <span>
              <span className="font-semibold">Visible to recruiters</span>
              <span className="block text-gray-500">Recruiters can find and shortlist this resume. Untick to keep it private.</span>
            </span>
          </label>
        </section>

        {sections.map(({ title, field }) => (
          <section
            key={field}
            className="rounded-2xl border bg-white p-6 shadow-sm"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">{title}</h2>
              <button
                type="button"
                onClick={() => addItem(field)}
                className="rounded-lg bg-purple-100 px-4 py-2 text-sm font-medium text-purple-700 hover:bg-purple-200"
              >
                + Add
              </button>
            </div>

            {resume[field].length === 0 && (
              <p className="text-sm text-gray-400">
                Nothing added yet. Click Add to get started.
              </p>
            )}

            {resume[field].map((item, index) => (
              <div key={index} className="mb-3 flex gap-2">
                <input
                  value={item}
                  onChange={(e) => updateItem(field, index, e.target.value)}
                  placeholder={`Enter ${title.toLowerCase()} details`}
                  className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => removeItem(field, index)}
                  className="rounded-lg px-3 text-red-500 hover:bg-red-50"
                >
                  Remove
                </button>
              </div>
            ))}
          </section>
        ))}

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}

        <div className="flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={pending}>{pending ? "Saving..." : "Save Resume"}</Button>

          {activeResumeId && (
            <Link
              href={`/preview?id=${activeResumeId}`}
              className="rounded-xl bg-purple-100 px-6 py-3 font-semibold text-purple-700 hover:bg-purple-200"
            >
              Preview Resume →
            </Link>
          )}
        </div>
      </form>
    </main>
  );
}
