import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, ExternalLink, Star } from "lucide-react";
import { getUniversityById } from "../services/api";
import { Page, fadeUp, staggerContainer } from "../components/Motion";

export default function UniversityDetail() {
  const { id } = useParams();
  const [university, setUniversity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadUniversity() {
      try {
        const data = await getUniversityById(id);
        setUniversity(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadUniversity();
  }, [id]);

  if (loading) {
    return <div className="status-card loading-pulse">Загрузка университета...</div>;
  }

  if (error) {
    return <div className="alert">{error}</div>;
  }

  if (!university) {
    return <div className="empty">Университет не найден.</div>;
  }

  return (
    <Page className="university-detail">
      <Link className="ghost-link" to="/universities">
        <ArrowLeft size={18} />
        Назад к вузам
      </Link>

      <div className="detail-hero">
        <motion.img src={university.imageUrl} alt={university.name} initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.45 }} />
        <motion.div className="detail-hero-copy" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.08 }}>
          <p className="eyebrow">{university.city}</p>
          <h1>{university.name}</h1>
          <p>{university.description}</p>
          <div className="detail-stats">
            <span>
              <Star size={17} fill="currentColor" />
              {university.rating}/5
            </span>
            <span>{university.hasDormitory ? "Есть общежитие" : "Без общежития"}</span>
          </div>
        </motion.div>
      </div>

      <div className="detail-grid">
        <motion.section className="detail-section" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.1 }}>
          <h2>Специальности</h2>
          <div className="tag-row large">
            {university.specialties.map((specialty) => (
              <span key={specialty}>{specialty}</span>
            ))}
          </div>
        </motion.section>

        <motion.section className="detail-section" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, delay: 0.16 }}>
          <h2>Форматы и уровни</h2>
          <div className="facts">
            <span>Форматы: {university.formats.join(", ")}</span>
            <span>Уровни: {university.levels.join(", ")}</span>
            <span>Город: {university.city}</span>
          </div>
        </motion.section>
      </div>

      <motion.section className="detail-section" initial="hidden" animate="visible" variants={staggerContainer}>
        <h2>Кампус</h2>
        <div className="image-gallery">
          {university.galleryImages.map((image) => (
            <motion.img key={image} src={image} alt={`${university.name} campus`} variants={fadeUp} />
          ))}
        </div>
      </motion.section>

      <motion.section className="detail-section" initial="hidden" animate="visible" variants={staggerContainer}>
        <h2>Общежитие</h2>
        <div className="image-gallery dormitory">
          {university.dormitoryImages.map((image) => (
            <motion.img key={image} src={image} alt={`${university.name} dormitory`} variants={fadeUp} />
          ))}
        </div>
      </motion.section>

      <a className="primary-button detail-site-button" href={university.website} target="_blank" rel="noreferrer">
        Официальный сайт университета
        <ExternalLink size={18} />
      </a>
    </Page>
  );
}
