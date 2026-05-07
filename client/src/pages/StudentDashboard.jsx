import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Save } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import { chinaCities, cscaStatuses, hskLevels, specialties, studyFormats, studyLevels, yesNoOptions } from "../utils/options";
import { Page } from "../components/Motion";

export default function StudentDashboard() {
  const { user, setUser } = useAuth();
  const student = user?.student;
  const [form, setForm] = useState({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    city: student?.city || "Пекин",
    specialty: student?.specialty || specialties[0],
    studyFormat: student?.studyFormat || "очно",
    studyLevel: student?.studyLevel || "бакалавриат",
    examScore: student?.examScore || "",
    preferences: student?.preferences || "",
    hasHsk: student?.hasHsk || "нет",
    hskLevel: student?.hskLevel || "HSK 4",
    hskScore: student?.hskScore || "",
    hasIelts: student?.hasIelts || "нет",
    ieltsScore: student?.ieltsScore || "",
    cscaStatus: student?.cscaStatus || "не требуется"
  });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      city: user?.student?.city || "Пекин",
      specialty: user?.student?.specialty || specialties[0],
      studyFormat: user?.student?.studyFormat || "очно",
      studyLevel: user?.student?.studyLevel || "бакалавриат",
      examScore: user?.student?.examScore || "",
      preferences: user?.student?.preferences || "",
      hasHsk: user?.student?.hasHsk || "нет",
      hskLevel: user?.student?.hskLevel || "HSK 4",
      hskScore: user?.student?.hskScore || "",
      hasIelts: user?.student?.hasIelts || "нет",
      ieltsScore: user?.student?.ieltsScore || "",
      cscaStatus: user?.student?.cscaStatus || "не требуется"
    });
  }, [user]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = await apiRequest("/student/profile", {
        method: "PUT",
        body: JSON.stringify(form)
      });

      setUser({
        ...user,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        student: data.student
      });
      setMessage("Данные обновлены, рекомендация по китайскому университету пересчитана.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  const recommendation = user?.student?.recommendation;
  const university = recommendation?.university;

  return (
    <Page className="dashboard">
      <div className="page-title">
        <div>
          <p className="eyebrow">Личный кабинет</p>
          <h1>{user?.firstName} {user?.lastName}</h1>
        </div>
        <span className="badge">student</span>
      </div>

      <div className="dashboard-grid">
        <motion.form className="form-card profile-form" onSubmit={handleSubmit} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <h2>Анкета для Китая</h2>
          <AnimatePresence>
            {message && <motion.div className="success" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{message}</motion.div>}
            {error && <motion.div className="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{error}</motion.div>}
          </AnimatePresence>

          <div className="form-grid">
            <label>
              Имя
              <input name="firstName" value={form.firstName} onChange={handleChange} required />
            </label>
            <label>
              Фамилия
              <input name="lastName" value={form.lastName} onChange={handleChange} required />
            </label>
            <label>
              Email
              <input value={user?.email || ""} disabled />
            </label>
            <label>
              Город в Китае
              <select name="city" value={form.city} onChange={handleChange}>
                {chinaCities.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Специальность
              <select name="specialty" value={form.specialty} onChange={handleChange}>
                {specialties.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Формат
              <select name="studyFormat" value={form.studyFormat} onChange={handleChange}>
                {studyFormats.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Уровень
              <select name="studyLevel" value={form.studyLevel} onChange={handleChange}>
                {studyLevels.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label>
              Балл
              <input name="examScore" type="number" min="0" max="140" value={form.examScore} onChange={handleChange} required />
            </label>
            <label>
              Есть HSK
              <select name="hasHsk" value={form.hasHsk} onChange={handleChange}>
                {yesNoOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            {form.hasHsk === "да" && (
              <>
                <label>
                  Уровень HSK
                  <select name="hskLevel" value={form.hskLevel} onChange={handleChange}>
                    {hskLevels.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Балл HSK
                  <input name="hskScore" type="number" min="0" max="300" value={form.hskScore} onChange={handleChange} />
                </label>
              </>
            )}
            <label>
              Есть IELTS
              <select name="hasIelts" value={form.hasIelts} onChange={handleChange}>
                {yesNoOptions.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            {form.hasIelts === "да" && (
              <label>
                IELTS score
                <input name="ieltsScore" type="number" min="0" max="9" step="0.5" value={form.ieltsScore} onChange={handleChange} />
              </label>
            )}
            <label>
              CSCA
              <select name="cscaStatus" value={form.cscaStatus} onChange={handleChange}>
                {cscaStatuses.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
          </div>

          <label>
            Дополнительные пожелания
            <textarea name="preferences" value={form.preferences} onChange={handleChange} rows="4" />
          </label>

          <button className="primary-button" type="submit" disabled={saving}>
            <Save size={18} />
            {saving ? "Сохранение..." : "Сохранить изменения"}
          </button>
        </motion.form>

        <motion.aside className="recommendation-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.08 }}>
          <p className="eyebrow">Рекомендация laihua 来华</p>
          {university ? (
            <>
              <h2>{university.name}</h2>
              <p className="muted">{university.description}</p>
              <div className="facts">
                <span>Город: {university.city}</span>
                <span>Мин. балл: {university.minScore}</span>
                <span>Рейтинг: {university.rating}/5</span>
                <span>Общежитие: {university.hasDormitory ? "есть" : "нет"}</span>
                <span>Язык: {university.languageRequirements}</span>
                <span>CSCA: {university.requiresCSCA ? "может потребоваться" : "не требуется"}</span>
              </div>
              <p className="reason">{recommendation.reason}</p>
              <a className="secondary-button full" href={university.website} target="_blank" rel="noreferrer">
                Перейти на сайт университета
              </a>
            </>
          ) : (
            <p className="muted">Рекомендация появится после заполнения профиля.</p>
          )}
        </motion.aside>
      </div>
    </Page>
  );
}
