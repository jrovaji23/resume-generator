import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { adminApi, type AdminTemplateRow } from "@/api/auth.ts";

export function AdminTemplatesPage() {
  const [templates, setTemplates] = useState<AdminTemplateRow[]>([]);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<number | null>(null);

  async function load() {
    try {
      setError("");
      const response = await adminApi.templates();
      setTemplates(response.data);
    } catch {
      setError("Не удалось загрузить шаблоны");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function toggle(template: AdminTemplateRow) {
    setPendingId(template.id);

    try {
      await adminApi.updateTemplate(template.id, { is_active: !template.is_active });
      await load();
    } catch {
      toast.error("Не удалось изменить доступность");
    } finally {
      setPendingId(null);
    }
  }

  async function remove(template: AdminTemplateRow) {
    const confirmed = window.confirm(
      `Удалить шаблон «${template.name}»? Резюме, которые его использовали, нельзя будет скачать заново.`,
    );
    if (!confirmed) {
      return;
    }

    setPendingId(template.id);

    try {
      await adminApi.removeTemplate(template.id);
      await load();
    } catch {
      toast.error("Не удалось удалить шаблон");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1>Шаблоны</h1>
          <p className="mt-1 text-sm text-text/65">
            Макеты хранятся в базе. Выключенный шаблон нельзя выбрать в анкете.
          </p>
        </div>
        <Link to="/admin/templates/new" className="btn-primary">
          Новый шаблон
        </Link>
      </div>
      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-text/55">
                <th className="px-2 py-2 font-medium">Название</th>
                <th className="px-2 py-2 font-medium">Код</th>
                <th className="px-2 py-2 font-medium">Описание</th>
                <th className="px-2 py-2 font-medium">Статус</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {templates.map((template) => (
                <tr key={template.id} className="border-b border-slate-100">
                  <td className="px-2 py-3 font-medium">{template.name}</td>
                  <td className="px-2 py-3">{template.slug}</td>
                  <td className="px-2 py-3 text-text/70">{template.description}</td>
                  <td className="px-2 py-3">{template.is_active ? "включён" : "выключен"}</td>
                  <td className="px-2 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      className="font-semibold text-primary disabled:opacity-60"
                      disabled={pendingId === template.id}
                      onClick={() => toggle(template)}
                    >
                      {template.is_active ? "Выключить" : "Включить"}
                    </button>
                    <Link
                      to={`/admin/templates/${template.id}`}
                      className="ml-4 font-semibold text-primary"
                    >
                      Редактировать
                    </Link>
                    <button
                      type="button"
                      className="ml-4 font-semibold text-red-600 disabled:opacity-60"
                      disabled={pendingId === template.id}
                      onClick={() => remove(template)}
                    >
                      Удалить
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
