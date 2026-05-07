import React from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { GraduationCap, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  const dashboardPath = user?.role === "admin" ? "/admin" : "/student";

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <GraduationCap size={26} />
          <span>laihua 来华</span>
        </Link>

        <nav className="nav">
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/universities">Вузы</NavLink>
          {user ? (
            <>
              <NavLink to={dashboardPath}>Кабинет</NavLink>
              <button className="ghost-button" type="button" onClick={handleLogout}>
                <LogOut size={17} />
                Выйти
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Войти</NavLink>
              <Link className="primary-button small" to="/register">
                Регистрация
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
