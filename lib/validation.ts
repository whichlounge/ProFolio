import { z } from "zod";

const req = (field: string) => ({ required_error: `${field} is required`, invalid_type_error: `${field} is required` });

export const firstError = (e: z.ZodError) => e.issues[0]?.message ?? "Invalid input";

const list = z.array(z.string().trim().max(500, "Item is too long")).max(50).default([]);

export const resumeSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required").max(100),
  email: z.string().trim().email("Please enter a valid email address").max(200),
  phone: z.string().trim().max(40).default(""),
  address: z.string().trim().max(200).default(""),
  jobTitle: z.string().trim().max(100).default(""),
  summary: z.string().trim().max(2000, "Summary is too long").default(""),
  templateId: z.string().regex(/^[a-z0-9-]{2,30}$/, "Invalid template").default("modern"),
  profilePhoto: z
    .string()
    .max(3_000_000, "Image is too large")
    .refine((v) => v === "" || v.startsWith("data:image/"), "Invalid image")
    .default(""),
  education: list,
  experience: list,
  skills: list,
  projects: list,
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  isPublic: z.boolean().default(false),
});

export const registerSchema = z.object({
  name: z.string(req("Name")).trim().min(1, "Name is required").min(2, "Name must be at least 2 characters").max(60),
  email: z.string(req("Email")).trim().toLowerCase().min(1, "Email is required").email("Please enter a valid email address"),
  password: z
    .string(req("Password"))
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(/[A-Za-z]/, "Password needs at least one letter")
    .regex(/\d/, "Password needs at least one number"),
  // self-registration can only pick USER or RECRUITER, never ADMIN
  accountType: z.enum(["USER", "RECRUITER"], { message: "Invalid account type" }).default("USER"),
});

export const loginSchema = z.object({
  email: z.string(req("Email")).trim().toLowerCase().min(1, "Email is required").email("Please enter a valid email address"),
  password: z.string(req("Password")).min(1, "Password is required"),
});

export const contactSchema = z.object({
  name: z.string(req("Name")).trim().min(1, "Name is required").max(100),
  email: z.string(req("Email")).trim().min(1, "Email is required").email("Please enter a valid email address"),
  subject: z.string().trim().max(150).default(""),
  message: z.string(req("Message")).trim().min(1, "Message is required").min(5, "Message is too short").max(3000),
});

export const roleSchema = z.object({ role: z.enum(["USER", "RECRUITER", "ADMIN"], { message: "Role must be USER, RECRUITER or ADMIN" }) });
export const tagSchema = z.object({ name: z.string().trim().toLowerCase().min(1, "Tag name is required").max(30) });
export const shortlistSchema = z.object({
  resumeId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid resume id"),
  note: z.string().trim().max(300, "Note is too long").default(""),
});
