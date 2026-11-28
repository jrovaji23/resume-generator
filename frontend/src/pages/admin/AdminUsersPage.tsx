import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApi } from "@/api/auth.ts";
import { useAuth } from "@/auth/AuthContext.tsx";

interface AccountRow {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
}

export function AdminUsersPage() {
  const { user, loginAs } = useAuth();
  const [accounts, setAccounts] = useState<AccountRow[]>([]);
  const [error, setError] = useState("");
  const [loadingLoginId, setLoadingLoginId] = useState<number | null>(null);

  useEffect(() => {
    adminApi
      .users()
      .then((response) => setAccounts(response.data))
      .catch(() => setError("Не удалось загрузить пользователей"));
  }, []);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h1>Пользователи</h1>
      <p className="mt-1 text-sm text-text/65">
        Кнопка «Логин» открывает приложение от имени выбранного аккаунта.
      </p>
      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-text/55">
                <th className="px-2 py-2 font-medium">ID</th>
                <th className="px-2 py-2 font-medium">Имя</th>
                <th className="px-2 py-2 font-medium">Почта</th>
                <th className="px-2 py-2 font-medium">Роль</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => (
                <tr key={account.id} className="border-b border-slate-100">
                  <td className="px-2 py-3">{account.id}</td>
                  <td className="px-2 py-3">{account.name}</td>
                  <td className="px-2 py-3">{account.email}</td>
                  <td className="px-2 py-3">
                    {account.role === "admin" ? "админ" : "пользователь"}
                  </td>
                  <td className="px-2 py-3 text-right">
                    {account.id === user?.id ? (
                      <span className="text-text/45">Это вы</span>
                    ) : (
                      <button
                        type="button"
                        className="font-semibold text-primary disabled:opacity-60"
                        disabled={loadingLoginId === account.id}
                        onClick={async () => {
                          setLoadingLoginId(account.id);
                          try {
                            await loginAs(account.id);
                          } catch {
                            toast.error("Не удалось войти под этим аккаунтом");
                            setLoadingLoginId(null);
                          }
                        }}
                      >
                        {loadingLoginId === account.id ? "Вход..." : "Логин"}
                      </button>
                    )}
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
