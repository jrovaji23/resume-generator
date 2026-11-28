import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext.tsx";

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) {
    return <p className="py-16 text-center text-text/60">Загрузка...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

export function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();

  if (!ready) {
    return <p className="py-16 text-center text-text/60">Загрузка...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: "/admin" }} />;
  }

  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return children;
}
