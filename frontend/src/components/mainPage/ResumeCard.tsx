import { useState } from "react";
import toast from "react-hot-toast";
import type { Resume } from "@/types/resume.ts";
import { downloadResumePdf } from "@/api/resume.ts";

export function ResumeCard(props: { resume: Resume }) {
  const { resume } = props;
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    setIsDownloading(true);

    try {
      await downloadResumePdf(resume.id, `resume-${resume.id}.pdf`);
    } catch {
      toast.error("Не удалось скачать PDF");
    } finally {
      setIsDownloading(false);
    }
  }

  return (
    <article className="flex h-full flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 transition-transform hover:-translate-y-0.5">
      <div>
        <h3 className="break-words text-lg">{resume.name}</h3>
        <p className="mt-1 text-sm text-text/70">
          {resume.position?.name ?? "Должность не указана"}
          {resume.city ? ` · ${resume.city}` : ""}
        </p>
      </div>

      {resume.skills?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {resume.skills.map((skill) => (
            <span
              key={skill.id}
              className="rounded-full bg-primary-light px-2.5 py-1 text-xs font-medium text-primary"
            >
              {skill.name}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-text/45">{resume.created_at}</p>
        {resume.template ? (
          <button
            type="button"
            className="text-sm font-semibold text-primary disabled:opacity-60"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            {isDownloading ? "Скачивание..." : "Скачать PDF"}
          </button>
        ) : null}
      </div>
    </article>
  );
}
