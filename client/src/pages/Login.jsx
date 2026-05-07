import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Page } from "../components/Motion";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await login(form);
      setTimeout(() => navigate(location.state?.from || (user.role === "admin" ? "/admin" : "/student")), 140);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Page className="auth-page">
      <motion.form className="form-card" onSubmit={handleSubmit} initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35 }}>
        <h1>Вход</h1>
        <p className="muted">Войдите в аккаунт laihua 来华 как студент или администратор.</p>

        <AnimatePresence>
          {location.state?.message && (
            <motion.div className="notice" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              {location.state.message}
            </motion.div>
          )}
          {error && (
            <motion.div className="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required />
        </label>

        <label>
          Пароль
          <input name="password" type="password" value={form.password} onChange={handleChange} required />
        </label>

        <button className="primary-button full" type="submit" disabled={submitting}>
          {submitting ? "Вход..." : "Войти"}
        </button>

        <p className="muted center">
          Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
        </p>
      </motion.form>
    </Page>
  );
}
