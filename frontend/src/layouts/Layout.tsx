import { Outlet } from "react-router-dom";
import { Header } from "../components/layout/Header.tsx";
import { Footer } from "../components/layout/Footer.tsx";
import { useAuth } from "@/auth/AuthContext.tsx";

export function Layout() {
  const { user, impersonating, returnToAdmin } = useAuth();

  return (
    <>
      <Header />
      {impersonating ? (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm">
          Вы вошли как {user?.name}.
          <button
            type="button"
            className="ml-3 font-semibold text-primary"
            onClick={() => returnToAdmin()}
          >
            Вернуться в админку
          </button>
        </div>
      ) : null}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}
