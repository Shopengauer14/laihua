import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="status-card">Загрузка...</div>;
  }

  if (!user) {
    const needsUniversitiesMessage = location.pathname.startsWith("/universities");

    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          message: needsUniversitiesMessage ? "Чтобы посмотреть список вузов, войдите в аккаунт." : ""
        }}
      />
    );
  }

  if (role && user.role !== role) {
    return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
  }

  return children;
}
