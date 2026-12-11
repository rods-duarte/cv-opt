import { ApplicationStatus } from "@/constants/applicationStatus";

export { ApplicationStatus };

export interface ProfileExperienceItem {
  job_title: string;
  company: string;
  start_date: string;
  end_date?: string;
  description: string;
}

export interface ExperienceItem {
  title: string;
  company: string;
  location?: string;
  period?: string;
  description: string;
}

export interface SkillCategory {
  category: string;
  list: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  description?: string;
}

export interface ProjectsItem {
  name: string;
  description: string;
  technologies: string[];
  url?: string;
}

export interface CoursesItem {
  name: string;
  institution: string;
  period: string;
  description?: string;
}

export interface UserData {
  name: string;
  email: string;
  phone?: string;
  summary?: string;
  github?: string;
  location?: string;
  skills: string[];
  experience: ProfileExperienceItem[];
  education: EducationItem[];
  courses: CoursesItem[];
  projects: ProjectsItem[];
}

export interface Resume {
  id?: number;
  user_id?: number;
  name: string;
  email?: string;
  phone?: string;
  summary?: string;
  github?: string;
  location?: string;
  skills: SkillCategory[];
  experience: ExperienceItem[];
  education: EducationItem[];
  courses: CoursesItem[];
  projects: ProjectsItem[];
  created_at?: string;
  updated_at?: string;
}

export interface AIInsights {
  match_score: number | null;
  matched_skills: string[];
  missing_skills: string[];
  tailoring_notes: string[];
  usage?: Record<string, unknown> | null;
  model_used?: string | null;
}

export interface JobApplication {
  id: number;
  resume_id: number;
  user_id: number;
  company_name: string | null;
  job_title: string | null;
  required_skills: string[] | null;
  preferred_skills: string[] | null;
  location: string | null;
  experience_level: string | null;
  employment_type: string | null;
  description: string | null;
  status: ApplicationStatus;
  created_at: string;
  updated_at: string | null;
  resume: Resume | null;
  ai_insights?: AIInsights | null;
}

export interface ReoptimizeJobApplicationPayload {
  instructions?: string;
  language?: "pt-BR" | "en-US" | "es";
}

export interface UpdateJobApplicationPayload {
  company_name?: string | null;
  job_title?: string | null;
  required_skills?: string[] | null;
  preferred_skills?: string[] | null;
  location?: string | null;
  experience_level?: string | null;
  employment_type?: string | null;
  description?: string | null;
  status?: ApplicationStatus;
  resume?: Resume;
}