import { useState, useEffect, useCallback } from "react";
import { productsService } from "./services/productsService"; // Импортируем сервис товаров и категорий
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ProductCard from "./components/ProductCard";
import AdminPanel from "./components/adminPanel/AdminPanel";
import AuthModal from "./components/adminPanel/AuthModal";
import Footer from "./components/Footer"; // Наш будущий подвал сайта
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);

  // Состояния для контроля за ходом запросов к API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Состояние пользователя (ленивая инициализация, чтобы не читать диск при каждом рендере)
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null,
  );
  const [showAuthModal, setShowAuthModal] = useState(false);

  // 1. Загрузка категорий с сервера при первом запуске приложения
  useEffect(() => {
    productsService
      .getCategories()
      .then((data) => setCategories(data))
      .catch((err) => {
        console.error("Ошибка загрузки категорий:", err.message);
        setError("Не удалось загрузить меню категорий. Проверьте бэкенд.");
        setCategories([]); // Затыкаем ошибку пустым массивом
        setLoading(false); // Снимаем бесконечную загрузку витрины
      });
  }, []);

  // 2. Функция загрузки товаров, переписанная под новый сервис
  // Обернута в useCallback, чтобы ссылка на функцию не менялась и не вызывала бесконечный рендер
  const fetchProducts = useCallback(() => {
    setLoading(true);
    setError(null); // Сбрасываем старые ошибки перед новым запросом

    productsService
      .getProducts(selectedSubCategory)
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Ошибка загрузки товаров:", err.message);
        setError(err.message || "Ошибка подключения к серверу");
        setLoading(false);
      });
  }, [selectedSubCategory]);

  // 3. Отслеживаем изменение выбранной подкатегории и перезапускаем загрузку товаров
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Действия при успешном входе
  const handleAuthSuccess = (userData, tokenData) => {
    localStorage.setItem("token", tokenData);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
    setShowAuthModal(false);
  };

  // Выход из системы
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Вспомогательная функция, которая рендерит Тело сайта в зависимости от ответа API
  const renderMainContent = () => {
    if (loading) {
      return <p className="status-message">Загрузка...</p>;
    }

    if (error) {
      return (
        <div className="status-message error">
          <p>❌ Ошибка: {error}</p>
          <button onClick={fetchProducts} className="retry-btn">
            Повторить попытку
          </button>
        </div>
      );
    }

    if (products.length === 0) {
      return (
        <p className="status-message">📦 В этой категории пока нет товаров.</p>
      );
    }

    return (
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    );
  };

  return (
    <div className="app-container">
      {/* ВЕРХНЯЯ ЧАСТЬ: Шапка сайта со входом */}
      <Header
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setShowAuthModal(true)}
      />

      {/* ТЕЛО САЙТА: Основная рабочая зона */}
      <div className="main-layout">
        <Sidebar
          categories={categories}
          selectedSub={selectedSubCategory}
          onSelectSub={setSelectedSubCategory}
        />

        <main className="content">
          {/* Админ-панель: теперь прокидывать token в пропсы не нужно! 
              Наш apiClient сам возьмет его из localStorage при отправке запросов */}
          {user?.role === "Admin" && (
            <AdminPanel
              categories={categories}
              onProductAdded={fetchProducts}
            />
          )}

          <h2>Витрина маркетплейса</h2>

          {/* Рендерим динамическую часть тела сайта */}
          {renderMainContent()}
        </main>
      </div>

      {/* НИЖНЯЯ ЧАСТЬ: Подвал сайта */}
      <Footer />

      {/* Модальное окно авторизации */}
      {showAuthModal && (
        <AuthModal
          onClose={() => setShowAuthModal(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      )}
    </div>
  );
}

export default App;
