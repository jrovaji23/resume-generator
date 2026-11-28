import { apiClient, getAuthToken } from "@/api/client";
import { env } from "@/config/env";
import type {
  CreateResumeRequest,
  CreateResumeResponse,
  Resume,
  ResumeTemplate,
} from "@/types/resume.ts";

export const resumeApi = {
  getAll: (data: { per_page: number }) =>
    apiClient.get<{ data: Resume[] }>(`/resume?per_page=${data.per_page}`),
  createResume: (data: CreateResumeRequest) =>
    apiClient.post<CreateResumeResponse>("/resume", data),
  getTemplates: () => apiClient.get<{ data: ResumeTemplate[] }>("/templates"),
};

export async function downloadResumePdf(id: number, filename: string) {
  const token = getAuthToken();
  const response = await fetch(`${env.apiBaseUrl}/resume/${id}/pdf`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!response.ok) {
    throw new Error("Не удалось скачать PDF");
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
