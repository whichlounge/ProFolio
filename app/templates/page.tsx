import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import TemplateGallery from "@/components/TemplateGallery";
import type { ResumeTemplate } from "@/data/templates";

export const metadata: Metadata = {
  title: "Resume Templates",
  description:
    "Explore professional, modern and creative resume templates on ProFolio.",
};

// Templates come from the database (not build-time data)
export const dynamic = "force-dynamic";

export default async function TemplatesPage() {
  const rows = await prisma.template.findMany({
    orderBy: { name: "asc" },
    select: {
      slug: true, name: true, category: true, description: true,
      color: true, accent: true, layout: true, popular: true,
    },
  });

  const templates = rows.map((t) => ({
    id: t.slug,
    name: t.name,
    category: t.category,
    description: t.description,
    color: t.color,
    accent: t.accent,
    layout: t.layout,
    popular: t.popular,
  })) as ResumeTemplate[];

  return <TemplateGallery templates={templates} />;
}
