import "./css/Header.css";
import CategoryCatalog from "./CategoryCatalog";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBasketShopping } from "@fortawesome/free-solid-svg-icons";

export default function Header({
  user,
  onLogout,
  onOpenAuth,
  categories,
  selectedSub,
  onSelectSub,
  searchQuery,
  setSearchQuery,
  cart = [],
  onOpenCart,
}) {
  const totalItemInCart = cart.reduce((sum, item) => sum + item.quantity, 0);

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

      <div className="cart-zone">
        <button className="header-cart-btn" onClick={onOpenCart}>
          <FontAwesomeIcon icon={faBasketShopping} />
          <span>Корзина</span>
          {totalItemInCart > 0 && (
            <span className="cart-bage">{totalItemInCart}</span>
          )}
        </button>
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
