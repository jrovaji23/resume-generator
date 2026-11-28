import type { TemplateDraft } from "@/api/auth.ts";
import { getAuthToken } from "@/api/client.ts";
import { env } from "@/config/env.ts";

const STORAGE_KEY = "template_preview_draft";

export function rememberTemplatePreview(draft: TemplateDraft) {
  const body: TemplateDraft = {
    ...draft,
    margin_mm: Number(draft.margin_mm),
    band_top: Number(draft.band_top),
    band_bottom: Number(draft.band_bottom),
    sidebar_width: draft.sidebar_width ? Number(draft.sidebar_width) : null,
    sidebar_color: draft.sidebar_width ? draft.sidebar_color || "#1a4b8c" : null,
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(body));
}

export function readTemplatePreview(): TemplateDraft | null {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as TemplateDraft;
  } catch {
    return null;
  }
}

export function openTemplatePreview(draft: TemplateDraft) {
  rememberTemplatePreview(draft);
  const preview = window.open(
    `/admin/templates/preview?at=${Date.now()}`,
    "resume-template-preview",
  );

  if (!preview) {
    throw new Error("Браузер не открыл окно предпросмотра.");
  }

  preview.focus();
}

export async function fetchTemplatePreview(draft: TemplateDraft): Promise<Blob> {
  const token = getAuthToken();
  const response = await fetch(`${env.apiBaseUrl}/admin/templates/preview`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/pdf",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({
      html: draft.html,
      margin_mm: Number(draft.margin_mm),
      font: draft.font,
      band_top: Number(draft.band_top),
      band_bottom: Number(draft.band_bottom),
      sidebar_width: draft.sidebar_width,
      sidebar_color: draft.sidebar_width ? draft.sidebar_color : null,
    }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    const message =
      data && typeof data === "object" && "message" in data
        ? String(data.message)
        : "Не удалось собрать предпросмотр";
    throw new Error(message);
  }

  const bytes = await response.arrayBuffer();
  return new Blob([bytes], { type: "application/pdf" });
}
