import { useState, useEffect, useCallback } from "react";
import { categoriesService } from "./services/categoriesService";
import { productsService } from "./services/productsService";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import ProductCard from "./components/ProductCard";
import AdminPanel from "./components/adminPanel/AdminPanel";
import AuthModal from "./components/adminPanel/AuthModal";
import BodyContainer from "./components/BodyContainer";
import UserPanel from "./components/UserPanel";
import Footer from "./components/Footer";
import "./App.css";

function App() {
  const [categories, setCategories] = useState([]);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  //для передачи выбранной категории из шапки в тело сайта.
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  // Состояние для контроля за ходом запросов к API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Состояние пользователя
  const [user, setUser] = useState(
    () => JSON.parse(localStorage.getItem("user")) || null,
  );
  const [showAuthModal, setShowAuthModal] = useState(false);

  //загрузка категорий и подкатегорий
  useEffect(() => {
    setLoading(true);
    setError(null);

    categoriesService
      .getCategories()
      .then((data) => {
        setCategories(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Ошибка загрузки каталога:", err.message);
        setError("Не удалось загрузить меню каталога. Проверьте бэкенд.");
        setLoading(false);
      });
  }, []);

  const fetchProducts = useCallback(() => {
    setLoading(true);
    setError(null); // Сбрасываем старые ошибки перед новым запросом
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

  return (
    <div className="app-container">
      {/* ВЕРХНЯЯ ЧАСТЬ: Шапка сайта со входом */}
      <Header
        user={user}
        onLogout={handleLogout}
        onOpenAuth={() => setShowAuthModal(true)}
        categories={categories}
        selectedSub={selectedSubCategory}
        onSelectSub={setSelectedSubCategory}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
      />

      {/* ТЕЛО САЙТА: Основная рабочая зона */}
      <div className="main-layout">
        <main className="content">
          {user?.role === "Admin" ? (
            <AdminPanel
              categories={categories}
              onProductAdded={fetchProducts}
            />
          ) : user?.role === "User" ? (
            <UserPanel></UserPanel>
          ) : (
            <BodyContainer
              selectedSubCategory={selectedSubCategory}
              searchQuery={searchQuery}
            ></BodyContainer>
          )}
        </main>
      </div>

      <Footer />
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
