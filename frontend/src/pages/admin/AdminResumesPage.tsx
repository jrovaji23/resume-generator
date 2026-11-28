import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApi } from "@/api/auth.ts";
import { listItemsApi } from "@/api/listItems.ts";
import { downloadResumePdf } from "@/api/resume.ts";
import { InputGroup } from "@/components/ui/InputGroup.tsx";
import { InputSelect } from "@/components/ui/InputSelect.tsx";
import type { SelectOption } from "@/types/app.ts";
import type { Resume } from "@/types/resume.ts";

export function AdminResumesPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [error, setError] = useState("");
  const [positions, setPositions] = useState<SelectOption[]>([]);
  const [userId, setUserId] = useState("");
  const [positionId, setPositionId] = useState<number | null>(null);

  async function loadResumes(nextUserId = userId, nextPositionId = positionId) {
    try {
      setError("");
      const response = await adminApi.resumes({
        userId: nextUserId,
        positionId: nextPositionId,
      });
      setResumes(response.data);
    } catch {
      setError("Не удалось загрузить резюме");
    }
  }

  useEffect(() => {
    loadResumes();
    listItemsApi.getPositionsList().then(setPositions).catch(() => setPositions([]));
    // Фильтры применяются кнопкой «Показать».
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h1>Резюме</h1>
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <InputGroup
          label="ID пользователя"
          placeholder="Например, 2"
          value={userId}
          onChange={setUserId}
        />
        <InputSelect
          label="Должность"
          placeholder="Все должности"
          options={positions}
          value={positionId}
          onChange={(value) => setPositionId(typeof value === "number" ? value : null)}
        />
        <button type="button" className="btn-primary" onClick={() => loadResumes()}>
          Показать
        </button>
      </div>
      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : resumes.length === 0 ? (
        <p className="mt-4 text-sm text-text/65">Ничего не найдено</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-text/55">
                <th className="px-2 py-2 font-medium">ID</th>
                <th className="px-2 py-2 font-medium">Имя в резюме</th>
                <th className="px-2 py-2 font-medium">Пользователь</th>
                <th className="px-2 py-2 font-medium">Должность</th>
                <th className="px-2 py-2 font-medium">Шаблон</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {resumes.map((resume) => (
                <tr key={resume.id} className="border-b border-slate-100">
                  <td className="px-2 py-3">{resume.id}</td>
                  <td className="px-2 py-3">{resume.name}</td>
                  <td className="px-2 py-3">
                    {resume.user ? `${resume.user.id} · ${resume.user.email}` : "без аккаунта"}
                  </td>
                  <td className="px-2 py-3">{resume.position?.name ?? "—"}</td>
                  <td className="px-2 py-3">{resume.template?.name ?? "—"}</td>
                  <td className="px-2 py-3 text-right">
                    <button
                      type="button"
                      className="font-semibold text-primary"
                      onClick={() =>
                        downloadResumePdf(resume.id, `resume-${resume.id}.pdf`).catch(() =>
                          toast.error("Не удалось скачать PDF"),
                        )
                      }
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
