import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { Page } from "../components/Motion";
import { chinaCities, cscaStatuses, hskLevels, specialties, studyFormats, studyLevels, yesNoOptions } from "../utils/options";

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  city: "Пекин",
  specialty: specialties[0],
  studyFormat: "очно",
  studyLevel: "бакалавриат",
  examScore: "",
  preferences: "",
  hasHsk: "нет",
  hskLevel: "HSK 4",
  hskScore: "",
  hasIelts: "нет",
  ieltsScore: "",
  cscaStatus: "не требуется"
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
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
      await register(form);
      setTimeout(() => navigate("/student"), 140);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Page className="auth-page wide">
      <motion.form className="form-card" onSubmit={handleSubmit} initial={{ opacity: 0, y: 18, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.35 }}>
        <h1>Регистрация студента</h1>
        <p className="muted">Заполните анкету для подбора китайского университета.</p>

        <AnimatePresence>
          {error && (
            <motion.div className="alert" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              {error}
            </motion.div>
          )}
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
            <input name="email" type="email" value={form.email} onChange={handleChange} required />
          </label>
          <label>
            Пароль
            <input name="password" type="password" minLength="6" value={form.password} onChange={handleChange} required />
          </label>
          <label>
            Желаемый город в Китае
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
            Формат обучения
            <select name="studyFormat" value={form.studyFormat} onChange={handleChange}>
              {studyFormats.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Уровень обучения
            <select name="studyLevel" value={form.studyLevel} onChange={handleChange}>
              {studyLevels.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Средний балл / экзамен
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
          <textarea
            name="preferences"
            value={form.preferences}
            onChange={handleChange}
            placeholder="Например: общежитие, бюджет, Шанхай, англоязычная программа"
            rows="4"
          />
        </label>

        <button className="primary-button full" type="submit" disabled={submitting}>
          {submitting ? "Создание..." : "Зарегистрироваться"}
        </button>
      </motion.form>
    </Page>
  );
}
