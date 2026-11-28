import type { ApiResponse } from "@/types/app.ts";

export interface ExperienceItem {
  company: string;
  role: string;
  period: string;
  description: string;
  position_id?: number | null;
  position_other?: boolean;
}

export interface EducationItem {
  institution: string;
  specialty: string;
  period: string;
}

export interface Resume {
  id: number;
  user_id?: number | null;
  has_photo?: boolean;
  user?: {
    id: number;
    name: string;
    email: string;
  } | null;
  created_at: string;
  updated_at?: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string | null;
  summary: string | null;
  skills: {
    id: number;
    name: string;
  }[];
  experience: ExperienceItem[];
  education: EducationItem[];
  position: {
    id: number | null;
    name: string;
  } | null;
  template: {
    id: number;
    slug: string;
    name: string;
  } | null;
}

export interface ResumeTemplate {
  id: number;
  slug: "classic" | "modern" | "compact" | string;
  name: string;
  description: string;
}

export interface CreateResumeRequest {
  name: string;
  email: string;
  phone: string;
  city: string;
  position_id: number | null;
  position_custom?: string | null;
  template_id: number;
  skill_ids: number[];
  summary?: string;
  photo?: string | null;
  experience?: ExperienceItem[];
  education?: EducationItem[];
}

export type CreateResumeResponse = ApiResponse<Resume>;
