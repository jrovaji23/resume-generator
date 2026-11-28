import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { resumeApi } from "@/api/resume.ts";
import { useAuth } from "@/auth/AuthContext.tsx";
import { ResumeCard } from "@/components/mainPage/ResumeCard.tsx";
import type { Resume } from "@/types/resume.ts";

const steps = [
  {
    icon: "pi pi-pencil",
    title: "Заполните анкету",
    text: "Имя, контакты, навыки, учёба и места работы — отдельными блоками.",
  },
  {
    icon: "pi pi-clone",
    title: "Выберите шаблон",
    text: "Оформление берётся из готового макета, вёрстку собирать не нужно.",
  },
  {
    icon: "pi pi-download",
    title: "Получите PDF",
    text: "Сервер подставит данные в шаблон и отдаст файл резюме.",
  },
];

export function HomePage() {
  const { user, ready } = useAuth();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [resumesLoading, setResumesLoading] = useState(false);
  const [resumesError, setResumesError] = useState("");

  useEffect(() => {
    if (!ready) {
      return;
    }

    if (!user) {
      setResumes([]);
      setResumesLoading(false);
      return;
    }

    const getResumes = async () => {
      try {
        setResumesLoading(true);
        setResumesError("");
        const response = await resumeApi.getAll({ per_page: 6 });
        setResumes(response.data || []);
      } catch (error) {
        console.error("Ошибка при загрузке резюме:", error);
        setResumesError("Не удалось загрузить список резюме");
      } finally {
        setResumesLoading(false);
      }
    };

    getResumes();
  }, [ready, user]);

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-8 px-4 py-8 sm:gap-10 sm:px-6 sm:py-12">
      <section className="grid items-center gap-6 rounded-3xl bg-primary-light px-4 py-8 sm:gap-8 sm:px-6 sm:py-10 md:grid-cols-[1.15fr_0.85fr] md:px-12 md:py-14">
        <div className="stack-actions flex flex-col items-start gap-5">
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Сервис для соискателя
          </p>
          <h1 className="max-w-xl leading-[1.15]">
            Резюме из анкеты, без ручной вёрстки
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-text/75 sm:text-lg">
            Один раз введите данные о себе. Приложение сохранит анкету и соберёт
            из неё документ по выбранному шаблону.
          </p>
          {user ? (
            <Link to="/create" className="btn-primary">
              Заполнить анкету
            </Link>
          ) : (
            <Link to="/login" className="btn-primary">
              Войти и заполнить
            </Link>
          )}
        </div>

        <article className="rounded-2xl bg-white p-4 shadow-[0_16px_40px_rgba(26,75,140,0.12)] sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wide text-primary uppercase">
              Пример структуры
            </p>
            <span className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary">
              Классический
            </span>
          </div>
          <h2 className="break-words text-2xl">Юлия Юрова</h2>
          <p className="mt-1 text-sm text-text/70">Frontend Developer · Гродно</p>
          <div className="mt-4 h-px bg-slate-200" />
          <p className="mt-4 text-sm leading-relaxed text-text/80">
            Кратко о себе, затем навыки, образование и места работы — в том
            порядке, в каком их увидит шаблон.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["React", "TypeScript", "Laravel"].map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-primary-light px-3 py-1 text-xs font-medium text-primary"
              >
                {skill}
              </span>
            ))}
          </div>
        </article>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step, index) => (
          <article
            key={step.title}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-light text-primary">
                <i className={step.icon} />
              </span>
              <span className="text-sm font-semibold text-text/45">
                0{index + 1}
              </span>
            </div>
            <h2 className="text-lg">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-text/70">{step.text}</p>
          </article>
        ))}
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2>{user ? "Ваши резюме" : "Резюме"}</h2>
          <p className="mt-1 text-sm text-text/60">
            {user
              ? "На карточке видны имя, должность, город и навыки. Контакты остаются в анкете."
              : "После входа здесь появятся резюме этого аккаунта."}
          </p>
        </div>

        {!ready || resumesLoading ? (
          <p className="py-8 text-center text-text/60">Загрузка...</p>
        ) : resumesError ? (
          <p className="py-8 text-center text-red-600">{resumesError}</p>
        ) : resumes.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes.map((resume) => (
              <ResumeCard key={resume.id} resume={resume} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <p className="text-text/70">
              {user ? "Пока нет созданных резюме" : "Войдите, чтобы сохранять резюме в своём аккаунте"}
            </p>
            <div className="stack-actions mt-4">
              <Link to={user ? "/create" : "/login"} className="btn-primary mx-auto">
                {user ? "Создать первое" : "Войти"}
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
