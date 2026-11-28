import { NavLink, Outlet } from "react-router-dom";

const links = [
  { to: "/admin/users", label: "Пользователи" },
  { to: "/admin/resumes", label: "Резюме" },
  { to: "/admin/templates", label: "Шаблоны" },
  { to: "/admin/positions", label: "Должности" },
  { to: "/admin/skills", label: "Навыки" },
];

export function AdminLayout() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-start">
      <aside className="lg:sticky lg:top-6 lg:w-56 lg:shrink-0">
        <p className="mb-3 text-sm font-semibold tracking-wide text-primary uppercase">
          Админка
        </p>
        <nav className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap ${
                  isActive ? "bg-primary !text-white" : "bg-white text-text shadow-[inset_0_0_0_1px_rgba(26,75,140,0.12)]"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
