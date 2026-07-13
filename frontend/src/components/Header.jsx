import "./css/Header.css";
import CategoryCatalog from "./CategoryCatalog";

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  categories,
  selectedSub,
  onSelectSub,
  searchQuery,
  setSearchQuery,
}) {
  return (
    <header className="header">
      <div className="logo">HubStore</div>

      <CategoryCatalog
        categories={categories}
        selectedSub={selectedSub}
        onSelectSub={onSelectSub}
      />

      <div className="search-bar">
        <input
          type="text"
          placeholder="Я ищу..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <button>Найти</button>
      </div>
      <div className="auth-zone">
        {user ? (
          <div className="user-info">
            <span>
              👤 {user.fullName} <b className="role-badge">[{user.role}]</b>
            </span>
            <button className="logout-btn" onClick={onLogout}>
              Выйти
            </button>
          </div>
        ) : (
          <button className="login-btn-header" onClick={onOpenAuth}>
            Войти
          </button>
        )}
      </div>
    </header>
  );
}
