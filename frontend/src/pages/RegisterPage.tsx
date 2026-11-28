import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ApiError } from "@/api/client.ts";
import { useAuth } from "@/auth/AuthContext.tsx";
import { InputGroup } from "@/components/ui/InputGroup.tsx";

function firstError(data: unknown, key: string) {
  if (!data || typeof data !== "object" || !("errors" in data)) {
    return "";
  }

  const value = (data as { errors: Record<string, string | string[]> }).errors[key];
  return Array.isArray(value) ? value[0] : value || "";
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setPending(true);
    setErrors({});

    try {
      await register(name, email, password, passwordConfirmation);
      toast.success("Аккаунт создан");
      navigate("/");
    } catch (error) {
      if (error instanceof ApiError) {
        setErrors({
          name: firstError(error.data, "name"),
          email: firstError(error.data, "email"),
          password: firstError(error.data, "password"),
        });
      }
      toast.error("Не удалось зарегистрироваться");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md px-4 py-8 sm:py-12">
      <form
        className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(26,75,140,0.04)] sm:p-6"
        onSubmit={(event) => {
          event.preventDefault();
          handleSubmit();
        }}
      >
        <div>
          <p className="text-sm font-semibold tracking-wide text-primary uppercase">
            Аккаунт
          </p>
          <h1 className="mt-2">Регистрация</h1>
        </div>
        <InputGroup
          label="Имя"
          placeholder="Юлия Юрова"
          value={name}
          errorMessage={errors.name}
          onChange={setName}
          required
        />
        <InputGroup
          type="email"
          label="Электронная почта"
          placeholder="name@example.com"
          value={email}
          errorMessage={errors.email}
          onChange={setEmail}
          required
        />
        <InputGroup
          type="password"
          label="Пароль"
          placeholder="Не короче 8 символов"
          value={password}
          errorMessage={errors.password}
          onChange={setPassword}
          required
        />
        <InputGroup
          type="password"
          label="Пароль ещё раз"
          placeholder="Повторите пароль"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          required
        />
        <button type="submit" className="btn-primary btn-block" disabled={pending}>
          {pending ? "Создание..." : "Создать аккаунт"}
        </button>
        <p className="text-sm text-text/70">
          Уже есть аккаунт?{" "}
          <Link to="/login" className="font-semibold text-primary">
            Войти
          </Link>
        </p>
      </form>
    </section>
  );
}
