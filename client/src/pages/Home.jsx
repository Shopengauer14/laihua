import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, ClipboardList, Landmark, Sparkles, UserPlus } from "lucide-react";
import { Page, fadeUp, staggerContainer } from "../components/Motion";

export default function Home() {
  return (
    <Page className="home">
      <div className="hero china-hero">
        <motion.div className="hero-copy" initial="hidden" animate="visible" variants={staggerContainer}>
          <p className="eyebrow">Поступление в Китай</p>
          <motion.h1 variants={fadeUp}>laihua 来华</motion.h1>
          <motion.p variants={fadeUp}>
            Сервис помогает студенту подобрать китайский университет по специальности,
            городу, формату обучения, академическому баллу и языковым требованиям HSK,
            IELTS и CSCA.
          </motion.p>
          <motion.div className="hero-actions" variants={fadeUp}>
            <Link className="primary-button" to="/register">
              Зарегистрироваться
              <ArrowRight size={18} />
            </Link>
            <Link className="secondary-button strong" to="/universities">
              Вузы
              <Landmark size={18} />
            </Link>
            <Link className="secondary-button" to="/login">
              Войти
            </Link>
          </motion.div>
        </motion.div>
        <motion.div className="hero-panel" initial="hidden" animate="visible" variants={staggerContainer}>
          <motion.div variants={fadeUp}>
            <span className="metric">15</span>
            <p>китайских университетов</p>
          </motion.div>
          <motion.div variants={fadeUp}>
            <span className="metric">HSK</span>
            <p>учет языковых требований</p>
          </motion.div>
          <motion.div variants={fadeUp}>
            <span className="metric">CSCA</span>
            <p>статус для программ, где он нужен</p>
          </motion.div>
        </motion.div>
      </div>

      <div className="section-heading">
        <h2>Как это работает</h2>
      </div>

      <motion.div className="steps" initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} variants={staggerContainer}>
        <motion.article className="card" variants={fadeUp}>
          <UserPlus />
          <h3>1. Зарегистрируйтесь</h3>
          <p>Создайте аккаунт студента и заполните базовую анкету.</p>
        </motion.article>
        <motion.article className="card" variants={fadeUp}>
          <ClipboardList />
          <h3>2. Укажите цели</h3>
          <p>Выберите специальность, город Китая, уровень обучения и сертификаты.</p>
        </motion.article>
        <motion.article className="card" variants={fadeUp}>
          <Landmark />
          <h3>3. Получите подбор</h3>
          <p>Сервис покажет китайский университет и объяснит, что усиливает заявку.</p>
        </motion.article>
      </motion.div>

      <div className="china-note">
        <Sparkles size={20} />
        <span>Рекомендации тестовые и подходят для MVP. Реальные требования вузов нужно проверять перед подачей.</span>
      </div>
    </Page>
  );
}
