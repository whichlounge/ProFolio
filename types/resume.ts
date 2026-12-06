export interface ResumeRecord {
  id: string;
  name: string;
  role: string;
  template: string;
  status: "Completed" | "Draft";
  updatedAt: string;
  initials: string;
  color: string;
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  jobTitle: string;
  summary: string;
  templateId?: string;
  profilePhoto?: string;
  education: string[];
  experience: string[];
  skills: string[];
  projects: string[];
  tags: string[];
  isPublic?: boolean;
}
