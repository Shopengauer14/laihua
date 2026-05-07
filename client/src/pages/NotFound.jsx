import React from "react";
import { Link } from "react-router-dom";
import { Page } from "../components/Motion";

export default function NotFound() {
  return (
    <Page className="not-found">
      <h1>404</h1>
      <p>Страница не найдена.</p>
      <Link className="primary-button" to="/">
        На главную
      </Link>
    </Page>
  );
}
