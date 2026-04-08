export const STATUSES = [
  "Applied",
  "Phone Screen",
  "Interview",
  "Offer",
  "Rejected"
] as const;

export type ApplicationStatus = (typeof STATUSES)[number];

export interface Application {
  id: string;
  company: string;
  role: string;
  jobDescription: string;
  jdLink: string;
  notes: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryRange: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  resumeSuggestions: string[];
  lastFollowUpDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ParsedJobInsights {
  company: string;
  role: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  resumeSuggestions: string[];
}

export interface ApplicationFormValues {
  company: string;
  role: string;
  jobDescription: string;
  jdLink: string;
  notes: string;
  dateApplied: string;
  status: ApplicationStatus;
  salaryRange: string;
  requiredSkills: string[];
  niceToHaveSkills: string[];
  seniority: string;
  location: string;
  resumeSuggestions: string[];
  lastFollowUpDate: string;
}
