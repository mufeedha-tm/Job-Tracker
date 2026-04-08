import { apiRequest } from "../../lib/api";
import type {
  Application,
  ApplicationFormValues,
  ApplicationStatus,
  ParsedJobInsights
} from "./application-types";

export function listApplications(token: string) {
  return apiRequest<{ applications: Application[] }>("/applications", { token });
}

export function createApplication(token: string, payload: ApplicationFormValues) {
  return apiRequest<{ application: Application }>("/applications", {
    method: "POST",
    token,
    body: payload
  });
}

export function updateApplication(token: string, id: string, payload: ApplicationFormValues) {
  return apiRequest<{ application: Application }>(`/applications/${id}`, {
    method: "PATCH",
    token,
    body: payload
  });
}

export function updateApplicationStatus(token: string, id: string, status: ApplicationStatus) {
  return apiRequest<{ application: Application }>(`/applications/${id}/status`, {
    method: "PATCH",
    token,
    body: { status }
  });
}

export function deleteApplication(token: string, id: string) {
  return apiRequest<void>(`/applications/${id}`, {
    method: "DELETE",
    token
  });
}

export function parseJobDescription(token: string, jobDescription: string) {
  return apiRequest<ParsedJobInsights>("/ai/parse", {
    method: "POST",
    token,
    body: { jobDescription }
  });
}
