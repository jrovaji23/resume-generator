import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { adminApi } from "@/api/auth.ts";
import { ApiError } from "@/api/client.ts";
import { InputGroup } from "@/components/ui/InputGroup.tsx";

interface Item {
  id: number;
  name: string;
}

interface Props {
  kind: "positions" | "skills";
  title: string;
  description: string;
  placeholder: string;
  deleteText: string;
}

function messageFrom(error: unknown, fallback: string) {
  if (error instanceof ApiError && error.data && typeof error.data === "object" && "errors" in error.data) {
    const errors = (error.data as { errors: Record<string, string | string[]> }).errors;
    const first = Object.values(errors)[0];
    return Array.isArray(first) ? first[0] : first || fallback;
  }

  return fallback;
}

export function AdminDictionaryPage({
  kind,
  title,
  description,
  placeholder,
  deleteText,
}: Props) {
  const [items, setItems] = useState<Item[]>([]);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);

  async function load() {
    try {
      setError("");
      const response = await adminApi.dictionary.list(kind);
      setItems(response.data);
    } catch {
      setError("Не удалось загрузить список");
    }
  }

  useEffect(() => {
    load();
    // Список читается при открытии раздела.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  async function createItem() {
    const nextName = name.trim();

    if (nextName === "") {
      toast.error("Введите название");
      return;
    }

    setPending(true);

    try {
      await adminApi.dictionary.create(kind, nextName);
      setName("");
      await load();
      toast.success("Добавлено");
    } catch (caught) {
      toast.error(messageFrom(caught, "Не удалось добавить"));
    } finally {
      setPending(false);
    }
  }

  async function saveItem(id: number) {
    const nextName = draft.trim();

    if (nextName === "") {
      toast.error("Введите название");
      return;
    }

    setPending(true);

    try {
      await adminApi.dictionary.update(kind, id, nextName);
      setEditingId(null);
      await load();
      toast.success("Сохранено");
    } catch (caught) {
      toast.error(messageFrom(caught, "Не удалось сохранить"));
    } finally {
      setPending(false);
    }
  }

  async function removeItem(item: Item) {
    if (!window.confirm(deleteText)) {
      return;
    }

    setPending(true);

    try {
      await adminApi.dictionary.remove(kind, item.id);
      if (editingId === item.id) {
        setEditingId(null);
      }
      await load();
      toast.success("Удалено");
    } catch {
      toast.error("Не удалось удалить");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
      <h1>{title}</h1>
      <p className="mt-1 text-sm text-text/65">{description}</p>
      <form
        className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end"
        onSubmit={(event) => {
          event.preventDefault();
          createItem();
        }}
      >
        <InputGroup
          label="Новое название"
          placeholder={placeholder}
          value={name}
          onChange={setName}
        />
        <button type="submit" className="btn-primary" disabled={pending}>
          Добавить
        </button>
      </form>
      {error ? (
        <p className="mt-4 text-sm text-red-600">{error}</p>
      ) : items.length === 0 ? (
        <p className="mt-4 text-sm text-text/65">Список пуст</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-text/55">
                <th className="px-2 py-2 font-medium">ID</th>
                <th className="px-2 py-2 font-medium">Название</th>
                <th className="px-2 py-2 font-medium" />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-slate-100">
                  <td className="px-2 py-3">{item.id}</td>
                  <td className="px-2 py-3">
                    {editingId === item.id ? (
                      <input
                        className="w-full rounded-lg border border-slate-200 px-3 py-2"
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                      />
                    ) : (
                      item.name
                    )}
                  </td>
                  <td className="px-2 py-3 text-right whitespace-nowrap">
                    {editingId === item.id ? (
                      <button
                        type="button"
                        className="font-semibold text-primary"
                        disabled={pending}
                        onClick={() => saveItem(item.id)}
                      >
                        Сохранить
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="font-semibold text-primary"
                        onClick={() => {
                          setEditingId(item.id);
                          setDraft(item.name);
                        }}
                      >
                        Изменить
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn-ghost ml-4"
                      disabled={pending}
                      onClick={() => removeItem(item)}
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
