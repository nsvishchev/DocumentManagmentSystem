import { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";
const TOKEN_KEY = "docflow_token";
const USER_KEY = "docflow_user";
const ROLE_KEY = "docflow_role";

const statusLabels = {
  DRAFT: "Черновик",
  IN_REVIEW: "На согласовании",
  APPROVED: "Утвержден",
  REJECTED: "Отклонен"
};

const statusOptions = Object.keys(statusLabels);

export default function App() {
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [createForm, setCreateForm] = useState({ title: "", description: "" });
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || "");
  const [username, setUsername] = useState(localStorage.getItem(USER_KEY) || "");
  const [role, setRole] = useState(localStorage.getItem(ROLE_KEY) || "");
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const isPrivileged = role === "ROLE_ADMIN" || role === "ROLE_MANAGER";

  const stats = useMemo(() => {
    const total = documents.length;
    const approved = documents.filter((doc) => doc.status === "APPROVED").length;
    const inReview = documents.filter((doc) => doc.status === "IN_REVIEW").length;
    return { total, approved, inReview };
  }, [documents]);

  useEffect(() => {
    if (!token) {
      setDocuments([]);
      return;
    }
    loadDocuments();
  }, [token]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(loginForm)
      });
      if (!res.ok) {
        throw new Error("Неверный логин или пароль");
      }
      const data = await res.json();
      setToken(data.token);
      setUsername(data.username);
      setRole(data.role);
      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(USER_KEY, data.username);
      localStorage.setItem(ROLE_KEY, data.role);
      setMessage(`Добро пожаловать, ${data.username}`);
      setLoginForm({ username: "", password: "" });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setToken("");
    setUsername("");
    setRole("");
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(ROLE_KEY);
  };

  const loadDocuments = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/documents`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        throw new Error("Не удалось загрузить документы");
      }
      const data = await res.json();
      setDocuments(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!createForm.title.trim()) {
      setError("Название обязательно");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/documents`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(createForm)
      });
      if (!res.ok) {
        throw new Error("Не удалось создать документ");
      }
      const doc = await res.json();
      setDocuments((prev) => [doc, ...prev]);
      setCreateForm({ title: "", description: "" });
      setMessage("Документ создан");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE}/api/documents/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status })
      });
      if (!res.ok) {
        throw new Error("Не удалось изменить статус");
      }
      const updated = await res.json();
      setDocuments((prev) => prev.map((doc) => (doc.id === updated.id ? updated : doc)));
      setMessage("Статус обновлен");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="grain" aria-hidden="true" />
      <header className="topbar">
        <div className="brand">DocFlow</div>
        <div className="topbar-actions">
          {token ? (
            <>
              <span className="user-pill">
                {username} · {role.replace("ROLE_", "")}
              </span>
              <button className="ghost" onClick={handleLogout}>
                Выход
              </button>
            </>
          ) : (
            <span className="hint">Демо-доступ: admin/admin123</span>
          )}
        </div>
      </header>

      <main className="layout">
        <section className="hero">
          <div className="hero-text">
            <p className="eyebrow">Документооборот</p>
            <h1>
              Минималистичная система
              <span> контроля документов</span>
            </h1>
            <p className="subline">
              Создавайте, согласовывайте и фиксируйте статус документов в одном
              пространстве. Чистая архитектура, строгий контроль доступа, JWT-сессии.
            </p>
            <div className="hero-actions">
              <button className="primary" onClick={token ? loadDocuments : undefined}>
                {token ? "Обновить" : "Сначала войдите"}
              </button>
              <div className="meta">
                {token ? "Доступ открыт" : "Доступ по роли"}
              </div>
            </div>
          </div>
          <div className="hero-panel">
            <div className="panel-card">
              <p className="panel-title">Сводка</p>
              <div className="panel-metrics">
                <div>
                  <div className="metric">{stats.total}</div>
                  <div className="metric-label">Документы</div>
                </div>
                <div>
                  <div className="metric">{stats.inReview}</div>
                  <div className="metric-label">На проверке</div>
                </div>
                <div>
                  <div className="metric">{stats.approved}</div>
                  <div className="metric-label">Утверждено</div>
                </div>
              </div>
              <div className="panel-note">
                Доступ: {token ? role.replace("ROLE_", "") : "—"}
              </div>
            </div>
            <div className="panel-card muted">
              <p className="panel-title">Контур безопасности</p>
              <p className="panel-text">
                JWT токены, роль, изоляция данных. Администратор видит все документы,
                остальные — только свои.
              </p>
            </div>
          </div>
        </section>

        <section className="grid">
          <div className="card">
            <div className="card-header">
              <h2>Вход</h2>
              <p>Публичный доступ только к авторизации.</p>
            </div>
            <form className="form" onSubmit={handleLogin}>
              <label>
                Логин
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, username: event.target.value }))
                  }
                  placeholder="admin"
                  disabled={!!token}
                />
              </label>
              <label>
                Пароль
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(event) =>
                    setLoginForm((prev) => ({ ...prev, password: event.target.value }))
                  }
                  placeholder="admin123"
                  disabled={!!token}
                />
              </label>
              <button className="primary" type="submit" disabled={loading || !!token}>
                {token ? "Активно" : "Войти"}
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-header">
              <h2>Новый документ</h2>
              <p>Создавайте черновики и отправляйте на согласование.</p>
            </div>
            <form className="form" onSubmit={handleCreate}>
              <label>
                Название
                <input
                  type="text"
                  value={createForm.title}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, title: event.target.value }))
                  }
                  placeholder="Например: Политика безопасности"
                  disabled={!token}
                />
              </label>
              <label>
                Описание
                <textarea
                  rows="3"
                  value={createForm.description}
                  onChange={(event) =>
                    setCreateForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                  placeholder="Кратко о сути документа"
                  disabled={!token}
                />
              </label>
              <button className="primary" type="submit" disabled={!token || loading}>
                Создать
              </button>
            </form>
          </div>
        </section>

        <section className="card list">
          <div className="card-header">
            <h2>Документы</h2>
            <p>Живой список, синхронизированный с сервером.</p>
          </div>
          <div className="toolbar">
            <button className="ghost" onClick={loadDocuments} disabled={!token || loading}>
              Обновить список
            </button>
            <div className="status-line">
              {loading ? "Обработка запроса..." : message || "Готово"}
            </div>
          </div>
          {error && <div className="alert">{error}</div>}
          <div className="doc-grid">
            {documents.map((doc) => (
              <article key={doc.id} className="doc-card">
                <div className="doc-top">
                  <div>
                    <p className="doc-id">#{doc.id}</p>
                    <h3>{doc.title}</h3>
                    <p className="doc-desc">{doc.description || "Без описания"}</p>
                  </div>
                  <span className={`badge ${doc.status.toLowerCase()}`}>{statusLabels[doc.status]}</span>
                </div>
                <div className="doc-meta">
                  <span>Автор: {doc.owner}</span>
                  <span>Создан: {new Date(doc.createdAt).toLocaleDateString("ru-RU")}</span>
                </div>
                {isPrivileged && (
                  <div className="doc-actions">
                    <label>
                      Статус
                      <select
                        value={doc.status}
                        onChange={(event) => handleStatusChange(doc.id, event.target.value)}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {statusLabels[status]}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>
                )}
              </article>
            ))}
            {!documents.length && (
              <div className="empty">
                Пока нет документов. Войдите и создайте первый.
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>Нижний колонтитул · Nikita Svishchev</span>
      </footer>
    </div>
  );
}
