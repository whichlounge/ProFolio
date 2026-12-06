import { PrismaClient, type Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import templates from "../data/templates";

const prisma = new PrismaClient();

// Test logins (also listed in README)
const accounts: { name: string; email: string; password: string; role: Role }[] = [
  { name: "Admin", email: "admin@test.com", password: "Admin@123", role: "ADMIN" },
  { name: "Test User", email: "user@test.com", password: "User@123", role: "USER" },
  { name: "Second User", email: "user2@test.com", password: "User@123", role: "USER" }, // for ownership tests
  { name: "Rita Recruiter", email: "recruiter@test.com", password: "Recruiter@123", role: "RECRUITER" },
];

const people = [
  "Ayesha Khan", "Bilal Ahmed", "Sara Malik", "Usman Tariq", "Hira Shah", "Ali Raza",
  "Fatima Noor", "Hamza Iqbal", "Zainab Ali", "Omar Farooq", "Mariam Javed", "Saad Hussain",
];
const roles = ["Software Developer", "UI/UX Designer", "Cybersecurity Analyst", "Data Analyst", "Backend Engineer", "QA Engineer"];
const skillSets = [
  ["TypeScript", "React", "Next.js"], ["Figma", "UI Design", "Prototyping"], ["Penetration Testing", "Wireshark", "Linux"],
  ["Python", "SQL", "Power BI"], ["Node.js", "MongoDB", "Prisma"], ["Selenium", "Jest", "Cypress"],
];
const tagNames = ["frontend", "backend", "internship", "design", "security", "fresher"];

async function main() {
  // reset demo data so the seed can be re-run safely (users are upserted, not deleted)
  await prisma.shortlist.deleteMany({});
  await prisma.resume.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.template.deleteMany({});
  await prisma.contactMessage.deleteMany({});

  const users: Record<string, { id: string; name: string; email: string }> = {};
  for (const a of accounts) {
    const passwordHash = await bcrypt.hash(a.password, 10);
    users[a.email] = await prisma.user.upsert({
      where: { email: a.email },
      update: { passwordHash, role: a.role, name: a.name },
      create: { name: a.name, email: a.email, passwordHash, role: a.role },
      select: { id: true, name: true, email: true },
    });
  }

  for (const t of templates) {
    await prisma.template.create({
      data: {
        slug: t.id, name: t.name, category: t.category, description: t.description,
        color: t.color, accent: t.accent, layout: t.layout, popular: t.popular,
      },
    });
  }

  for (const name of tagNames) await prisma.tag.create({ data: { name } });

  // 24 resumes: user@test.com 12, user2@test.com 8, admin 4. Every other one is public.
  const owners = [
    ...Array(12).fill(users["user@test.com"]),
    ...Array(8).fill(users["user2@test.com"]),
    ...Array(4).fill(users["admin@test.com"]),
  ];
  const slugs = templates.map((t) => t.id);
  const resumeIds: string[] = [];

  for (let i = 0; i < owners.length; i++) {
    const owner = owners[i];
    const k = i % roles.length;
    const r = await prisma.resume.create({
      data: {
        userId: owner.id,
        fullName: people[i % people.length],
        email: `${people[i % people.length].split(" ")[0].toLowerCase()}@example.com`,
        phone: `+92 300 ${String(1000000 + i).slice(1)}`,
        address: i % 2 ? "Islamabad, Pakistan" : "Lahore, Pakistan",
        jobTitle: roles[k],
        summary: i % 4 === 3 ? "" : `Motivated ${roles[k].toLowerCase()} who enjoys building real-world projects.`,
        templateId: slugs[i % slugs.length],
        education: ["BS Cyber Security, FAST NUCES (2023 - 2027)"],
        experience: i % 2 ? [`${roles[k]} Intern, Tech Co (2025)`] : [],
        skills: skillSets[k],
        projects: ["ProFolio - full-stack resume builder"],
        isPublic: i % 2 === 0,
        tags: { connect: [{ name: tagNames[k] }, { name: tagNames[(k + 2) % tagNames.length] }] },
      },
      select: { id: true, isPublic: true },
    });
    if (r.isPublic) resumeIds.push(r.id);
  }

  // recruiter shortlists 3 public resumes (many-to-many User <-> Resume through Shortlist)
  const recruiter = users["recruiter@test.com"];
  for (const [n, resumeId] of resumeIds.slice(0, 3).entries()) {
    await prisma.shortlist.create({
      data: { recruiterId: recruiter.id, resumeId, note: ["Strong React skills", "Call for interview", "Good fit for internship"][n] },
    });
  }

  for (let i = 1; i <= 5; i++) {
    await prisma.contactMessage.create({
      data: { name: `Visitor ${i}`, email: `visitor${i}@example.com`, subject: "Feedback", message: "Great app, please add more templates!" },
    });
  }

  const counts = await Promise.all([
    prisma.user.count(), prisma.resume.count(), prisma.tag.count(),
    prisma.template.count(), prisma.shortlist.count(), prisma.contactMessage.count(),
  ]);
  console.log(
    `Seed complete: ${counts[0]} users, ${counts[1]} resumes, ${counts[2]} tags, ${counts[3]} templates, ` +
      `${counts[4]} shortlist entries, ${counts[5]} messages`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
