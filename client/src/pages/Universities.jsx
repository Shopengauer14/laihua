import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, RotateCcw, Search, Star } from "lucide-react";
import { getUniversities } from "../services/api";
import { Page, fadeUp, staggerContainer } from "../components/Motion";

const initialFilters = {
  search: "",
  city: "",
  specialty: "",
  format: "",
  level: "",
  dormitory: "",
  rating: ""
};

function uniqueFromList(items, field) {
  return [...new Set(items.flatMap((item) => item[field] || []))].sort();
}

export default function Universities() {
  const [universities, setUniversities] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUniversities() {
      try {
        const data = await getUniversities();
        setUniversities(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUniversities();
  }, []);

  const filterOptions = useMemo(() => {
    return {
      cities: [...new Set(universities.map((item) => item.city))].sort(),
      specialties: uniqueFromList(universities, "specialties"),
      formats: uniqueFromList(universities, "formats"),
      levels: uniqueFromList(universities, "levels")
    };
  }, [universities]);

  const filteredUniversities = useMemo(() => {
    return universities.filter((university) => {
      const matchesSearch = filters.search
        ? university.name.toLowerCase().includes(filters.search.trim().toLowerCase())
        : true;
      const matchesCity = filters.city ? university.city === filters.city : true;
      const matchesSpecialty = filters.specialty ? university.specialties.includes(filters.specialty) : true;
      const matchesFormat = filters.format ? university.formats.includes(filters.format) : true;
      const matchesLevel = filters.level ? university.levels.includes(filters.level) : true;
      const matchesDormitory = filters.dormitory
        ? university.hasDormitory === (filters.dormitory === "yes")
        : true;
      const matchesRating = filters.rating ? university.rating >= Number(filters.rating) : true;

      return (
        matchesSearch &&
        matchesCity &&
        matchesSpecialty &&
        matchesFormat &&
        matchesLevel &&
        matchesDormitory &&
        matchesRating
      );
    });
  }, [universities, filters]);

  function updateFilter(event) {
    setFilters({ ...filters, [event.target.name]: event.target.value });
  }

  function resetFilters() {
    setFilters(initialFilters);
  }

  if (loading) {
    return <div className="status-card loading-pulse">Загрузка списка вузов...</div>;
  }

  return (
    <Page className="universities-page">
      <div className="page-title">
        <div>
          <p className="eyebrow">Каталог вузов</p>
          <h1>Китайские университеты</h1>
        </div>
        <span className="badge">{filteredUniversities.length} из {universities.length}</span>
      </div>

      {error && <div className="alert">{error}</div>}

      <motion.div className="university-filters" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
        <label className="search-field">
          <Search size={18} />
          <input
            name="search"
            value={filters.search}
            onChange={updateFilter}
            placeholder="Поиск по названию университета"
          />
        </label>
        <select name="city" value={filters.city} onChange={updateFilter}>
          <option value="">Все города</option>
          {filterOptions.cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
        <select name="specialty" value={filters.specialty} onChange={updateFilter}>
          <option value="">Все специальности</option>
          {filterOptions.specialties.map((specialty) => (
            <option key={specialty}>{specialty}</option>
          ))}
        </select>
        <select name="format" value={filters.format} onChange={updateFilter}>
          <option value="">Любой формат</option>
          {filterOptions.formats.map((format) => (
            <option key={format}>{format}</option>
          ))}
        </select>
        <select name="level" value={filters.level} onChange={updateFilter}>
          <option value="">Любой уровень</option>
          {filterOptions.levels.map((level) => (
            <option key={level}>{level}</option>
          ))}
        </select>
        <select name="dormitory" value={filters.dormitory} onChange={updateFilter}>
          <option value="">Общежитие: любое</option>
          <option value="yes">Есть общежитие</option>
          <option value="no">Без общежития</option>
        </select>
        <select name="rating" value={filters.rating} onChange={updateFilter}>
          <option value="">Любой рейтинг</option>
          <option value="5">5.0</option>
          <option value="4.8">от 4.8</option>
          <option value="4.5">от 4.5</option>
          <option value="4">от 4.0</option>
        </select>
        <button className="secondary-button reset-button" type="button" onClick={resetFilters}>
          <RotateCcw size={17} />
          Сбросить фильтры
        </button>
      </motion.div>

      <div className="filter-caption">
        <Filter size={17} />
        Фильтрация работает на странице без перезагрузки.
      </div>

      <motion.div className="universities-grid" initial="hidden" animate="visible" variants={staggerContainer}>
        <AnimatePresence mode="popLayout">
          {filteredUniversities.map((university) => (
          <motion.article className="university-card" key={university.id} layout variants={fadeUp} exit={{ opacity: 0, y: 10, scale: 0.98 }}>
            <img src={university.imageUrl} alt={university.name} />
            <div className="university-card-body">
              <div className="university-card-top">
                <span>{university.city}</span>
                <span className="rating-pill">
                  <Star size={15} fill="currentColor" />
                  {university.rating}
                </span>
              </div>
              <h2>{university.name}</h2>
              <p>{university.description}</p>
              <div className="tag-row">
                {university.formats.map((format) => (
                  <span key={format}>{format}</span>
                ))}
                {university.levels.map((level) => (
                  <span key={level}>{level}</span>
                ))}
                <span>{university.hasDormitory ? "общежитие есть" : "без общежития"}</span>
              </div>
              <Link className="primary-button full" to={`/universities/${university.id}`}>
                Подробнее
              </Link>
            </div>
          </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {!filteredUniversities.length && (
          <motion.div className="empty empty-state" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            По выбранным фильтрам вузы не найдены.
          </motion.div>
        )}
      </AnimatePresence>
    </Page>
  );
}
