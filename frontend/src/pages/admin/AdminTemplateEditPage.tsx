import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { adminApi, type TemplateDraft } from "@/api/auth.ts";
import { ApiError } from "@/api/client.ts";
import { openTemplatePreview, rememberTemplatePreview } from "@/pages/admin/templatePreview.ts";

const STARTER_HTML = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="utf-8">
    <style>
        body { font-family: dejavusans, sans-serif; font-size: 12pt; color: #1a1a2e; }
        h1 { font-size: 22pt; margin: 0 0 8px; }
        h2 { font-size: 14pt; color: #1a4b8c; margin: 14px 0 6px; }
        p { margin: 0 0 6px; }
    </style>
</head>
<body>
    <h1>{{ $resume['name'] }}</h1>
    @if ($resume['position'])
        <p>{{ $resume['position'] }}</p>
    @endif
    <p>{{ $resume['city'] }} · {{ $resume['phone'] }} · {{ $resume['email'] }}</p>
    @if ($resume['summary'])
        <h2>О себе</h2>
        <p>{!! nl2br(e($resume['summary'])) !!}</p>
    @endif
</body>
</html>
`;

const EMPTY_DRAFT: TemplateDraft = {
  name: "",
  slug: "",
  description: "",
  html: STARTER_HTML,
  is_active: true,
  margin_mm: 14,
  font: "dejavusans",
  band_top: 0,
  band_bottom: 0,
  sidebar_width: null,
  sidebar_color: null,
};

export function AdminTemplateEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const creating = id === "new";
  const templateId = creating ? null : Number(id);
  const [draft, setDraft] = useState<TemplateDraft>(EMPTY_DRAFT);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!creating);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (loading) {
      return;
    }

    rememberTemplatePreview(draft);
  }, [draft, loading]);

  useEffect(() => {
    if (creating) {
      return;
    }

    if (!templateId || !Number.isFinite(templateId)) {
      setError("Шаблон не найден");
      setLoading(false);
      return;
    }

    adminApi
      .template(templateId)
      .then((response) => {
        const next: TemplateDraft = {
          name: response.data.name,
          slug: response.data.slug,
          description: response.data.description,
          html: response.data.html,
          is_active: response.data.is_active,
          margin_mm: response.data.margin_mm,
          font: response.data.font,
          band_top: response.data.band_top,
          band_bottom: response.data.band_bottom,
          sidebar_width: response.data.sidebar_width,
          sidebar_color: response.data.sidebar_color,
        };
        setDraft(next);
      })
      .catch(() => setError("Не удалось открыть шаблон"))
      .finally(() => setLoading(false));
  }, [creating, templateId]);

  function patch(values: Partial<TemplateDraft>) {
    setDraft((current) => ({ ...current, ...values }));
  }

  function refreshPreview() {
    try {
      openTemplatePreview(draft);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Не удалось открыть предпросмотр");
    }
  }

  async function save() {
    setPending(true);
    setError("");
    const body: TemplateDraft = {
      ...draft,
      margin_mm: Number(draft.margin_mm),
      band_top: Number(draft.band_top),
      band_bottom: Number(draft.band_bottom),
      sidebar_width: draft.sidebar_width ? Number(draft.sidebar_width) : null,
      sidebar_color: draft.sidebar_width ? draft.sidebar_color || "#1a4b8c" : null,
    };

    try {
      if (creating) {
        const created = await adminApi.createTemplate(body);
        toast.success("Шаблон создан");
        navigate(`/admin/templates/${created.data.id}`, { replace: true });
        return;
      }

      await adminApi.updateTemplate(templateId as number, body);
      toast.success("Шаблон сохранён");
    } catch (caught) {
      if (caught instanceof ApiError && caught.data && typeof caught.data === "object" && "errors" in caught.data) {
        const errors = (caught.data as { errors: Record<string, string | string[]> }).errors;
        const first = Object.values(errors)[0];
        setError(Array.isArray(first) ? first[0] : first || "Не удалось сохранить");
      } else {
        setError("Не удалось сохранить");
      }
    } finally {
      setPending(false);
    }
  }

  if (loading) {
    return <p className="text-text/60">Загрузка...</p>;
  }

  const sidebarOn = draft.sidebar_width !== null;

  return (
    <section className="flex flex-col gap-4">
      <div>
        <Link to="/admin/templates" className="text-sm font-semibold text-primary">
          К списку шаблонов
        </Link>
        <h1 className="mt-2">{creating ? "Новый шаблон" : draft.name || "Шаблон"}</h1>
        <p className="mt-1 text-sm text-text/65">
          Разметка — HTML с условиями и циклами Blade. В ней доступны данные резюме и размеры листа:
          {" {{ $sheet }}"}, {" {{ $top }}"}, {" {{ $middle }}"} и {" {{ $bottom }}"}. Предпросмотр
          открывается отдельной страницей и каждый раз собирается заново по текущей разметке.
        </p>
      </div>
      <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
        <label className="text-sm">
          Название
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.name}
            onChange={(event) => patch({ name: event.target.value })}
          />
        </label>
        <label className="text-sm">
          Код
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.slug}
            onChange={(event) => patch({ slug: event.target.value })}
          />
        </label>
        <label className="text-sm sm:col-span-2">
          Описание
          <input
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.description}
            onChange={(event) => patch({ description: event.target.value })}
          />
        </label>
        <label className="text-sm">
          Поля страницы, мм
          <input
            type="number"
            min={0}
            max={40}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.margin_mm}
            onChange={(event) => patch({ margin_mm: Number(event.target.value) })}
          />
        </label>
        <label className="text-sm">
          Шрифт
          <select
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.font}
            onChange={(event) => patch({ font: event.target.value as TemplateDraft["font"] })}
          >
            <option value="dejavusans">Без засечек</option>
            <option value="dejavuserif">С засечками</option>
          </select>
        </label>
        <label className="text-sm">
          Верхняя полоса, мм
          <input
            type="number"
            min={0}
            max={80}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.band_top}
            onChange={(event) => patch({ band_top: Number(event.target.value) })}
          />
        </label>
        <label className="text-sm">
          Нижняя полоса, мм
          <input
            type="number"
            min={0}
            max={80}
            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
            value={draft.band_bottom}
            onChange={(event) => patch({ band_bottom: Number(event.target.value) })}
          />
        </label>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input
            type="checkbox"
            checked={sidebarOn}
            onChange={(event) =>
              patch(
                event.target.checked
                  ? { sidebar_width: draft.sidebar_width || 71.4, sidebar_color: draft.sidebar_color || "#1a4b8c" }
                  : { sidebar_width: null, sidebar_color: null },
              )
            }
          />
          Цветная полоса слева на всю страницу
        </label>
        {sidebarOn ? (
          <>
            <label className="text-sm">
              Ширина полосы, мм
              <input
                type="number"
                min={1}
                max={120}
                step={0.1}
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2"
                value={draft.sidebar_width ?? ""}
                onChange={(event) => patch({ sidebar_width: Number(event.target.value) })}
              />
            </label>
            <label className="text-sm">
              Цвет полосы
              <input
                type="color"
                className="mt-1 h-10 w-full rounded-lg border border-slate-200 bg-white px-2"
                value={draft.sidebar_color || "#1a4b8c"}
                onChange={(event) => patch({ sidebar_color: event.target.value })}
              />
            </label>
          </>
        ) : null}
      </div>
      <textarea
        className="h-[70vh] w-full rounded-xl border border-slate-200 bg-white p-4 font-mono text-xs leading-5"
        value={draft.html}
        spellCheck={false}
        onChange={(event) => patch({ html: event.target.value })}
      />
      <div className="flex flex-wrap gap-3">
        <button type="button" className="btn-primary" disabled={pending} onClick={save}>
          {creating ? "Создать" : "Сохранить"}
        </button>
        <button type="button" className="btn-secondary" disabled={pending} onClick={refreshPreview}>
          Обновить предпросмотр
        </button>
      </div>
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </section>
  );
}
