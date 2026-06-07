import { useState } from "react";
import { authService } from "../../services/authService";
import "../css/AuthModal.css";

function AuthModal({ onClose, onAuthSuccess }) {
  const [isLoginMode, setIsLoginMode] = useState(true); // true — вход, false — регистрация
  const [email, setEmail] = useState("adminAppExmpl@example.com");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState(""); // Новый стейт для имени пользователя
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (isLoginMode) {
        // --- РЕЖИМ ВХОДА ---
        const response = await authService.login({ email, password });

        if (response && response.token) {
          onAuthSuccess(response.user, response.token);
        } else {
          throw new Error("Неверный формат ответа при входе");
        }
      } else {
        // --- РЕЖИМ РЕГИСТРАЦИИ ---
        // Теперь передаем на бэкенд все три поля, включая fullName
        const response = await authService.register({
          email,
          password,
          fullName,
        });

        if (response && response.message) {
          alert("Регистрация завершена! Теперь войдите в аккаунт.");
          setIsLoginMode(true); // Переключаем в режим Входа
          setPassword(""); // Очищаем пароль для безопасности
        } else {
          throw new Error("Не удалось завершить регистрацию");
        }
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Ошибка аутентификации. Проверьте данные.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="close-btn" onClick={onClose}>
          ×
        </button>

        <h2>{isLoginMode ? "Вход" : "Регистрация"}</h2>

        {error && <div className="error-message-box">⚠️ {error}</div>}

        <form onSubmit={handleSubmit}>
          {/* Поле "Имя" рендерится ТОЛЬКО в режиме регистрации */}
          {!isLoginMode && (
            <div className="input-group">
              <label>Имя пользователя</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Например, Иван Иванов"
                required
                disabled={isSubmitting}
              />
            </div>
          )}

          <div className="input-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <div className="input-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isSubmitting}
            />
          </div>

          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting
              ? "Обработка..."
              : isLoginMode
                ? "Войти"
                : "Зарегистрироваться"}
          </button>
        </form>

        <div className="modal-footer-links">
          <button
            className="link-btn"
            type="button"
            onClick={() => {
              setIsLoginMode(!isLoginMode);
              setError(null);
            }}
          >
            {isLoginMode ? "Зарегистрироваться" : "Уже есть аккаунт? Войти"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;
