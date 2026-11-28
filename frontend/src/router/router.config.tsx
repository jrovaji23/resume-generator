import { Navigate } from "react-router-dom";
import { Layout } from "@/layouts/Layout.tsx";
import { AdminLayout } from "@/layouts/AdminLayout.tsx";
import { HomePage } from "@/pages/HomePage.tsx";
import { CreateResume } from "@/pages/CreateResume.tsx";
import { LoginPage } from "@/pages/LoginPage.tsx";
import { RegisterPage } from "@/pages/RegisterPage.tsx";
import { AdminUsersPage } from "@/pages/admin/AdminUsersPage.tsx";
import { AdminResumesPage } from "@/pages/admin/AdminResumesPage.tsx";
import { AdminDictionaryPage } from "@/pages/admin/AdminDictionaryPage.tsx";
import { AdminTemplatesPage } from "@/pages/admin/AdminTemplatesPage.tsx";
import { AdminTemplateEditPage } from "@/pages/admin/AdminTemplateEditPage.tsx";
import { AdminTemplatePreviewPage } from "@/pages/admin/AdminTemplatePreviewPage.tsx";
import { RequireAdmin, RequireAuth } from "@/components/auth/RequireAuth.tsx";

export const routes = [
  {
    path: "admin/templates/preview",
    element: (
      <RequireAdmin>
        <AdminTemplatePreviewPage />
      </RequireAdmin>
    ),
  },
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      {
        path: "create",
        element: (
          <RequireAuth>
            <CreateResume />
          </RequireAuth>
        ),
      },
      {
        path: "admin",
        element: (
          <RequireAdmin>
            <AdminLayout />
          </RequireAdmin>
        ),
        children: [
          { index: true, element: <Navigate to="users" replace /> },
          { path: "users", element: <AdminUsersPage /> },
          { path: "resumes", element: <AdminResumesPage /> },
          { path: "templates", element: <AdminTemplatesPage /> },
          { path: "templates/new", element: <AdminTemplateEditPage /> },
          { path: "templates/:id", element: <AdminTemplateEditPage /> },
          {
            path: "positions",
            element: (
              <AdminDictionaryPage
                kind="positions"
                title="Должности"
                description="Эти названия попадают в выпадающий список анкеты."
                placeholder="Например, Аналитик"
                deleteText="Удалить должность? В сохранённых резюме она исчезнет из списка, уже напечатанный текст в PDF останется."
              />
            ),
          },
          {
            path: "skills",
            element: (
              <AdminDictionaryPage
                kind="skills"
                title="Навыки"
                description="Эти названия можно отметить в анкете."
                placeholder="Например, Laravel"
                deleteText="Удалить навык? Он пропадёт из новых анкет и из уже сохранённых резюме."
              />
            ),
          },
        ],
      },
    ],
  },
];
