import { apiClient } from "@/api/client";
import type { AuthResponse, AuthUser } from "@/types/auth.ts";
import type { Resume } from "@/types/resume.ts";

export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => apiClient.post<AuthResponse>("/register", body),

  login: (body: { email: string; password: string }) =>
    apiClient.post<AuthResponse>("/login", body),

  me: () => apiClient.get<{ user: AuthUser }>("/me"),

  logout: () => apiClient.post<{ message: string }>("/logout"),
};

export const adminApi = {
  users: () =>
    apiClient.get<{
      data: Array<{
        id: number;
        name: string;
        email: string;
        role: string;
        created_at: string;
      }>;
    }>("/admin/users"),

  loginAs: (userId: number) =>
    apiClient.post<AuthResponse>(`/admin/users/${userId}/login`),

  resumes: (filters: { userId: string; positionId: number | null }) => {
    const params = new URLSearchParams({ per_page: "50" });

    if (filters.userId.trim() !== "") {
      params.set("user_id", filters.userId.trim());
    }

    if (filters.positionId !== null) {
      params.set("position_id", String(filters.positionId));
    }

    return apiClient.get<{ data: Resume[] }>(`/admin/resumes?${params.toString()}`);
  },

  dictionary: {
    list: (kind: "positions" | "skills") =>
      apiClient.get<{ data: Array<{ id: number; name: string }> }>(`/admin/${kind}`),

    create: (kind: "positions" | "skills", name: string) =>
      apiClient.post<{ data: { id: number; name: string } }>(`/admin/${kind}`, { name }),

    update: (kind: "positions" | "skills", id: number, name: string) =>
      apiClient.patch<{ data: { id: number; name: string } }>(`/admin/${kind}/${id}`, { name }),

    remove: (kind: "positions" | "skills", id: number) =>
      apiClient.delete<{ message: string }>(`/admin/${kind}/${id}`),
  },

  templates: () =>
    apiClient.get<{ data: AdminTemplateRow[] }>("/admin/templates"),

  template: (id: number) =>
    apiClient.get<{ data: AdminTemplate }>("/admin/templates/" + id),

  createTemplate: (body: TemplateDraft) =>
    apiClient.post<{ data: AdminTemplate }>("/admin/templates", body),

  updateTemplate: (id: number, body: Partial<TemplateDraft>) =>
    apiClient.patch<{ data: AdminTemplate }>(`/admin/templates/${id}`, body),

  removeTemplate: (id: number) =>
    apiClient.delete<{ message: string }>(`/admin/templates/${id}`),
};

export interface AdminTemplateRow {
  id: number;
  slug: string;
  name: string;
  description: string;
  is_active: boolean;
  updated_at: string | null;
}

export interface AdminTemplate extends AdminTemplateRow {
  html: string;
  margin_mm: number;
  font: "dejavusans" | "dejavuserif";
  band_top: number;
  band_bottom: number;
  sidebar_width: number | null;
  sidebar_color: string | null;
}

export interface TemplateDraft {
  name: string;
  slug: string;
  description: string;
  html: string;
  is_active: boolean;
  margin_mm: number;
  font: "dejavusans" | "dejavuserif";
  band_top: number;
  band_bottom: number;
  sidebar_width: number | null;
  sidebar_color: string | null;
}
