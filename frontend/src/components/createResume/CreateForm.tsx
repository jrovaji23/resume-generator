import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { SelectOption } from "@/types/app.ts";
import type { EducationItem, ExperienceItem } from "@/types/resume.ts";
import { FormSection } from "@/components/createResume/FormSection.tsx";
import { InputGroup } from "@/components/ui/InputGroup.tsx";
import { InputMultiSelect } from "@/components/ui/InputMultiSelect.tsx";
import { InputTextarea } from "@/components/ui/InputTextarea.tsx";
import { PhoneInput } from "@/components/ui/PhoneInput.tsx";
import { PositionChoice } from "@/components/ui/PositionChoice.tsx";
import { listItemsApi } from "@/api/listItems.ts";
import { downloadResumePdf, resumeApi } from "@/api/resume.ts";
import { ApiError } from "@/api/client.ts";
import type { Resume, ResumeTemplate } from "@/types/resume.ts";

type FormState = {
  name: string;
  email: string;
  phone: string;
  city: string;
  position_id: number | null;
  position_custom: string;
  position_other: boolean;
  template_id: number | null;
  skill_ids: number[];
  summary: string;
  photo: string;
  experience: ExperienceItem[];
  education: EducationItem[];
};

const emptyExperience = (): ExperienceItem => ({
  company: "",
  role: "",
  period: "",
  description: "",
  position_id: null,
  position_other: false,
});

const emptyEducation = (): EducationItem => ({
  institution: "",
  specialty: "",
  period: "",
});

const initialFormState: FormState = {
  name: "",
  email: "",
  phone: "",
  city: "",
  position_id: null,
  position_custom: "",
  position_other: false,
  template_id: null,
  skill_ids: [],
  summary: "",
  photo: "",
  experience: [],
  education: [],
};

type ValidationErrors = Record<string, string>;

function flattenErrors(raw: Record<string, string | string[]>): ValidationErrors {
  return Object.fromEntries(
    Object.entries(raw).map(([key, value]) => [
      key,
      Array.isArray(value) ? value[0] : value,
    ]),
  );
}

export function CreateForm() {
  const [form, setForm] = useState<FormState>(initialFormState);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const [positionOptions, setPositionOptions] = useState<SelectOption[]>([]);
  const [positionsLoading, setPositionsLoading] = useState(true);
  const [positionsLoadError, setPositionsLoadError] = useState("");

  const [skillOptions, setSkillOptions] = useState<SelectOption[]>([]);
  const [skillsLoading, setSkillsLoading] = useState(true);
  const [skillsLoadError, setSkillsLoadError] = useState("");

  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [templatesError, setTemplatesError] = useState("");
  const [savedResume, setSavedResume] = useState<Resume | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);

  function setField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function updateExperience(index: number, patch: Partial<ExperienceItem>) {
    setForm((prev) => ({
      ...prev,
      experience: prev.experience.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function updateEducation(index: number, patch: Partial<EducationItem>) {
    setForm((prev) => ({
      ...prev,
      education: prev.education.map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...patch } : item,
      ),
    }));
  }

  function resetForm() {
    setForm(initialFormState);
    setErrors({});
  }

  async function loadPositions() {
    setPositionsLoading(true);
    setPositionsLoadError("");

    try {
      setPositionOptions(await listItemsApi.getPositionsList());
    } catch {
      setPositionsLoadError("Не удалось загрузить список должностей");
    } finally {
      setPositionsLoading(false);
    }
  }

  async function loadSkills() {
    setSkillsLoading(true);
    setSkillsLoadError("");

    try {
      setSkillOptions(await listItemsApi.getSkillsList());
    } catch {
      setSkillsLoadError("Не удалось загрузить список навыков");
    } finally {
      setSkillsLoading(false);
    }
  }

  async function handleSave() {
    const clientErrors: ValidationErrors = {};

    if (form.position_other) {
      if (form.position_custom.trim() === "") {
        clientErrors.position_custom = "Введите свою должность";
      }
    } else if (form.position_id === null) {
      clientErrors.position_id = "Выберите должность";
    }

    if (form.template_id === null) {
      clientErrors.template_id = "Выберите шаблон";
    }

    if (Object.keys(clientErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...clientErrors }));
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await resumeApi.createResume({
        name: form.name,
        email: form.email,
        phone: form.phone,
        city: form.city,
        position_id: form.position_other ? null : form.position_id,
        position_custom: form.position_other ? form.position_custom.trim() : null,
        template_id: form.template_id as number,
        skill_ids: form.skill_ids,
        summary: form.summary,
        photo: form.photo || null,
        experience: form.experience.map((item) => ({
          company: item.company,
          role: item.role,
          period: item.period,
          description: item.description,
          position_id: item.position_other ? null : (item.position_id ?? null),
        })),
        education: form.education,
      });

      toast.success(response.message ?? "Резюме создано");
      setSavedResume(response.data);
      resetForm();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.data &&
        typeof error.data === "object" &&
        "errors" in error.data
      ) {
        setErrors(
          flattenErrors(
            (error.data as { errors: Record<string, string | string[]> }).errors,
          ),
        );
        toast.error("Проверьте заполнение анкеты");
        return;
      }

      toast.error("Не удалось создать резюме");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function loadTemplates() {
    setTemplatesLoading(true);
    setTemplatesError("");

    try {
      const response = await resumeApi.getTemplates();
      setTemplates(response.data);
    } catch {
      setTemplatesError("Не удалось загрузить шаблоны");
    } finally {
      setTemplatesLoading(false);
    }
  }

  async function handleDownload() {
    if (!savedResume) {
      return;
    }

    setIsDownloading(true);

    try {
      await downloadResumePdf(savedResume.id, `resume-${savedResume.id}.pdf`);
    } catch {
      toast.error("Не удалось скачать PDF");
    } finally {
      setIsDownloading(false);
    }
  }

  useEffect(() => {
    loadPositions();
    loadSkills();
    loadTemplates();
  }, []);

  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      setErrors({});
    }
    // Ошибки сбрасываются при следующем изменении анкеты.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form]);

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(event) => {
        event.preventDefault();
        handleSave();
      }}
    >
      <div className="px-1">
        <p className="text-sm font-semibold tracking-wide text-primary uppercase">
          Новое резюме
        </p>
        <h1 className="mt-2">Анкета</h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-text/70">
          Поля со звёздочкой обязательны. В конце выберите шаблон: сервер сразу
          соберёт PDF.
        </p>
      </div>

      {savedResume && (
        <div className="stack-actions flex flex-col items-stretch gap-3 rounded-2xl bg-primary-light px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm">
            PDF для «{savedResume.name}» готов. Шаблон: {savedResume.template?.name}.
          </p>
          <button
            type="button"
            className="btn-primary"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            {isDownloading ? "Скачивание..." : "Скачать PDF"}
          </button>
        </div>
      )}

      <FormSection title="Личные данные" hint="Эти сведения попадут в шапку резюме. Фото можно не добавлять.">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <p className="font-medium">Фото</p>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              {form.photo ? (
                <img
                  src={form.photo}
                  alt="Предпросмотр фото"
                  className="h-20 w-20 rounded-xl object-cover"
                />
              ) : (
                <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-primary-light text-xs text-primary">
                  Нет фото
                </span>
              )}
              <div className="flex flex-col items-start gap-2">
                <label className="btn-secondary">
                  {form.photo ? "Заменить фото" : "Выбрать фото"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      event.target.value = "";

                      if (!file) {
                        return;
                      }

                      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                        setErrors((prev) => ({
                          ...prev,
                          photo: "Формат JPG, PNG или WEBP.",
                        }));
                        return;
                      }

                      if (file.size > 2 * 1024 * 1024) {
                        setErrors((prev) => ({
                          ...prev,
                          photo: "Фото должно быть не больше 2 МБ.",
                        }));
                        return;
                      }

                      const reader = new FileReader();
                      reader.onload = () => setField("photo", String(reader.result ?? ""));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {form.photo ? (
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={() => setField("photo", "")}
                  >
                    Убрать фото
                  </button>
                ) : null}
              </div>
            </div>
            {errors.photo ? <p className="mt-2 text-sm text-red-600">{errors.photo}</p> : null}
          </div>
          <InputGroup
            label="Имя и фамилия"
            placeholder="Юлия Юрова"
            errorMessage={errors.name}
            value={form.name}
            onChange={(value) => setField("name", value)}
            required
          />
          <InputGroup
            label="Город"
            placeholder="Гродно"
            errorMessage={errors.city}
            value={form.city}
            onChange={(value) => setField("city", value)}
            required
          />
          <InputGroup
            type="email"
            label="Электронная почта"
            placeholder="name@example.com"
            errorMessage={errors.email}
            value={form.email}
            onChange={(value) => setField("email", value)}
            required
          />
          <PhoneInput
            label="Телефон"
            errorMessage={errors.phone}
            value={form.phone}
            onChange={(value) => setField("phone", value)}
            required
          />
          <div className="md:col-span-2">
            <PositionChoice
              label="Желаемая должность"
              options={positionOptions}
              loading={positionsLoading}
              loadError={positionsLoadError}
              required
              positionId={form.position_id}
              other={form.position_other}
              customText={form.position_custom}
              errorMessage={errors.position_id}
              customError={errors.position_custom}
              onChange={(next) =>
                setForm((prev) => ({
                  ...prev,
                  position_id: next.positionId,
                  position_other: next.other,
                  position_custom: next.customText,
                }))
              }
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="О себе"
        hint="Короткий абзац: чем занимаетесь и какую работу ищете. Можно оставить пустым."
      >
        <InputTextarea
          autoResize={false}
          rows={5}
          label="Текст"
          placeholder="Разрабатываю интерфейсы и хочу позицию frontend-разработчика"
          errorMessage={errors.summary}
          value={form.summary}
          onChange={(value) => setField("summary", value)}
        />
      </FormSection>

      <FormSection title="Навыки" hint="Отметьте то, что уже умеете. Список задан в системе.">
        <InputMultiSelect
          label="Навыки"
          placeholder="Выберите навыки"
          options={skillOptions}
          value={form.skill_ids}
          loading={skillsLoading}
          required
          errorMessage={errors.skill_ids || skillsLoadError}
          onChange={(value) => setField("skill_ids", (value as number[]) ?? [])}
        />
      </FormSection>

      <FormSection
        title="Опыт работы"
        hint="Каждое место работы — отдельный блок: компания, должность, период и чем занимались."
      >
        {form.experience.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-primary-light/40 p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="font-semibold">Место работы {index + 1}</p>
              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  setField(
                    "experience",
                    form.experience.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
              >
                Удалить
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <InputGroup
                label="Компания"
                placeholder="Название компании"
                value={item.company}
                errorMessage={errors[`experience.${index}.company`]}
                onChange={(value) => updateExperience(index, { company: value })}
                required
              />
              <PositionChoice
                  label="Должность"
                  options={positionOptions}
                  loading={positionsLoading}
                  loadError={positionsLoadError}
                  required
                  positionId={item.position_id ?? null}
                  other={Boolean(item.position_other)}
                  customText={item.position_other ? item.role : ""}
                  errorMessage={
                    item.position_other ? undefined : errors[`experience.${index}.role`]
                  }
                  customError={
                    item.position_other ? errors[`experience.${index}.role`] : undefined
                  }
                  onChange={(next) =>
                    updateExperience(index, {
                      position_id: next.positionId,
                      position_other: next.other,
                      role: next.other ? next.customText : next.label,
                    })
                  }
                />
              <div className="md:col-span-2">
                <InputGroup
                  label="Период"
                  placeholder="2023 — н. в."
                  value={item.period}
                  errorMessage={errors[`experience.${index}.period`]}
                  onChange={(value) => updateExperience(index, { period: value })}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <InputTextarea
                  autoResize={false}
                  rows={3}
                  label="Обязанности"
                  placeholder="Что делали на этой позиции"
                  value={item.description}
                  errorMessage={errors[`experience.${index}.description`]}
                  onChange={(value) => updateExperience(index, { description: value })}
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setField("experience", [...form.experience, emptyExperience()])}
        >
          Добавить место работы
        </button>
      </FormSection>

      <FormSection
        title="Образование"
        hint="Учебное заведение, специальность и годы обучения."
      >
        {form.education.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-primary-light/40 p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="font-semibold">Место учёбы {index + 1}</p>
              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  setField(
                    "education",
                    form.education.filter((_, itemIndex) => itemIndex !== index),
                  )
                }
              >
                Удалить
              </button>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <InputGroup
                label="Учебное заведение"
                placeholder="ГрГУ им. Янки Купалы"
                value={item.institution}
                errorMessage={errors[`education.${index}.institution`]}
                onChange={(value) => updateEducation(index, { institution: value })}
                required
              />
              <InputGroup
                label="Специальность"
                placeholder="Управление информационными ресурсами"
                value={item.specialty}
                errorMessage={errors[`education.${index}.specialty`]}
                onChange={(value) => updateEducation(index, { specialty: value })}
                required
              />
              <div className="md:col-span-2">
                <InputGroup
                  label="Период"
                  placeholder="2022 — 2026"
                  value={item.period}
                  errorMessage={errors[`education.${index}.period`]}
                  onChange={(value) => updateEducation(index, { period: value })}
                  required
                />
              </div>
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn-secondary"
          onClick={() => setField("education", [...form.education, emptyEducation()])}
        >
          Добавить место учёбы
        </button>
      </FormSection>

      <FormSection
        title="Шаблон"
        hint="Один и тот же набор данных можно оформить по-разному."
      >
        {templatesLoading ? (
          <p className="text-sm text-text/60">Загрузка шаблонов...</p>
        ) : templatesError ? (
          <p className="text-sm text-red-600">{templatesError}</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((template) => {
              const selected = form.template_id === template.id;

              return (
                <button
                  key={template.id}
                  type="button"
                  onClick={() => setField("template_id", template.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selected
                      ? "border-primary bg-primary-light"
                      : "border-slate-200 bg-white hover:border-primary/40"
                  }`}
                >
                  <span
                    className={`mb-3 block h-14 rounded-lg ${
                      template.slug === "modern"
                        ? "bg-gradient-to-r from-primary from-35% to-primary-light to-35%"
                        : template.slug === "compact"
                          ? "bg-[repeating-linear-gradient(180deg,#d7e3f5,#d7e3f5_4px,#f5f7fb_4px,#f5f7fb_8px)]"
                          : "bg-white shadow-[inset_0_0_0_1px_rgba(26,75,140,0.25)]"
                    }`}
                  />
                  <span className="block font-semibold">{template.name}</span>
                  <span className="mt-1 block text-sm leading-snug text-text/70">
                    {template.description}
                  </span>
                </button>
              );
            })}
          </div>
        )}
        {errors.template_id && (
          <p className="text-sm text-red-600">{errors.template_id}</p>
        )}
      </FormSection>

      <div className="stack-actions flex flex-wrap gap-3">
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {isSubmitting ? "Сохранение..." : "Сохранить резюме"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={resetForm}
          disabled={isSubmitting}
        >
          Сбросить
        </button>
      </div>
    </form>
  );
}
