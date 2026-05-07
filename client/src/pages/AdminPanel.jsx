import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { apiRequest } from "../services/api";
import { Page } from "../components/Motion";

export default function AdminPanel() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [city, setCity] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadStudents() {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (city) params.set("city", city);
      if (specialty) params.set("specialty", specialty);
      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await apiRequest(`/admin/students${query}`);
      setStudents(data);
      setSelected(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
  }, []);

  const filters = useMemo(() => {
    return {
      cities: [...new Set(students.map((student) => student.city))],
      specialties: [...new Set(students.map((student) => student.specialty))]
    };
  }, [students]);

  async function openStudent(id) {
    const data = await apiRequest(`/admin/students/${id}`);
    setSelected(data);
  }

  return (
    <Page className="admin-page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Админ-панель</p>
          <h1>Заявки студентов в Китай</h1>
        </div>
        <span className="badge">admin</span>
      </div>

      <div className="admin-layout">
        <motion.div className="table-panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          <div className="filters">
            <label className="search-field">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Имя, email, город, специальность, вуз, HSK, IELTS, CSCA"
              />
            </label>
            <select value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="">Все города</option>
              {filters.cities.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <select value={specialty} onChange={(event) => setSpecialty(event.target.value)}>
              <option value="">Все специальности</option>
              {filters.specialties.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
            <button className="primary-button small" type="button" onClick={loadStudents}>
              Применить
            </button>
          </div>

          {error && <div className="alert">{error}</div>}
          {loading ? (
            <div className="status-card loading-pulse">Загрузка студентов...</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Имя</th>
                    <th>Email</th>
                    <th>Город</th>
                    <th>Специальность</th>
                    <th>Формат</th>
                    <th>Уровень</th>
                    <th>Балл</th>
                    <th>HSK</th>
                    <th>IELTS</th>
                    <th>CSCA</th>
                    <th>Рекомендация</th>
                    <th>Дата</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} onClick={() => openStudent(student.id)}>
                      <td>{student.firstName} {student.lastName}</td>
                      <td>{student.email}</td>
                      <td>{student.city}</td>
                      <td>{student.specialty}</td>
                      <td>{student.studyFormat}</td>
                      <td>{student.studyLevel}</td>
                      <td>{student.examScore}</td>
                      <td>{student.hasHsk === "да" ? `${student.hskLevel} / ${student.hskScore}` : "нет"}</td>
                      <td>{student.hasIelts === "да" ? student.ieltsScore : "нет"}</td>
                      <td>{student.cscaStatus}</td>
                      <td>{student.recommendedUniversity}</td>
                      <td>{new Date(student.createdAt).toLocaleDateString("ru-RU")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!students.length && <div className="empty">Студенты не найдены.</div>}
            </div>
          )}
        </motion.div>

        <motion.aside className="detail-panel" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.08 }}>
          {selected ? (
            <>
              <h2>{selected.firstName} {selected.lastName}</h2>
              <p className="muted">{selected.email}</p>
              <div className="detail-list">
                <span>Город в Китае: {selected.city}</span>
                <span>Специальность: {selected.specialty}</span>
                <span>Формат: {selected.studyFormat}</span>
                <span>Уровень: {selected.studyLevel}</span>
                <span>Балл: {selected.examScore}</span>
                <span>HSK: {selected.hasHsk === "да" ? `${selected.hskLevel}, ${selected.hskScore} баллов` : "нет"}</span>
                <span>IELTS: {selected.hasIelts === "да" ? selected.ieltsScore : "нет"}</span>
                <span>CSCA: {selected.cscaStatus}</span>
                <span>Пожелания: {selected.preferences || "не указаны"}</span>
              </div>
              <div className="recommendation-mini">
                <h3>{selected.recommendedUniversity}</h3>
                <p>{selected.recommendation?.reason}</p>
                <p className="muted">Score: {selected.recommendation?.score}</p>
              </div>
            </>
          ) : (
            <p className="muted">Выберите студента в таблице, чтобы открыть подробную карточку.</p>
          )}
        </motion.aside>
      </div>
    </Page>
  );
}
