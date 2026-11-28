import { Link } from "react-router-dom";
import { useAuth } from "@/auth/AuthContext.tsx";
import "./Header.scss";

export function Header() {
  const { user, ready, logout } = useAuth();

  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo">
          Resume Generator
        </Link>

        <nav className="header__nav">
          <Link to="/" className="header__link">
            Главная
          </Link>
          {ready && user ? (
            <Link to="/create" className="header__link">
              Анкета
            </Link>
          ) : null}
          {ready && user?.role === "admin" ? (
            <Link to="/admin" className="header__link">
              Админка
            </Link>
          ) : null}
          {ready && user ? (
            <button type="button" className="header__link" onClick={() => logout()}>
              Выйти
            </button>
          ) : null}
          {ready && !user ? (
            <>
              <Link to="/login" className="header__link">
                Вход
              </Link>
              <Link to="/register" className="header__link">
                Регистрация
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
