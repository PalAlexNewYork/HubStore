import React from "react";
import { API_BASE_URL } from "../services/apiClient"; // Импортируем для картинок бэкенда
import { useOrders } from "../services/ordersService";
import "../components/css/CartPage.css"; // Путь к вашему новому файлу стилей

const CartPage = ({ cart = [], setCart, onClose, user }) => {
  console.log(cart);
  const pathImg = API_BASE_URL.replace("/api", "");
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  //импорт хука
  const { isSubmitting, sendOrderForm } = useOrders();

  // 1. Функция увеличения количества товара (+1)
  const handleIncrease = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          // Проверяем лимит склада из бэкенда
          if (item.quantity >= item.stockQuantity) {
            alert(
              `Извините, на складе доступно всего ${item.stockQuantity} шт.`,
            );
            return item;
          }
          return { ...item, quantity: item.quantity + 1 };
        }
        return item;
      }),
    );
  };

  // 2. Функция уменьшения количества товара (-1)
  const handleDecrease = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === productId) {
          // Не даем уйти меньше 1 штуки
          if (item.quantity <= 1) return item;
          return { ...item, quantity: item.quantity - 1 };
        }
        return item;
      }),
    );
  };

  // 3. Функция полного удаления товара из корзины
  const handleRemove = (productId) => {
    // Ищем товар, чтобы показать его название в предупреждении
    const itemToDelete = cart.find((item) => item.id === productId);
    const productName = itemToDelete ? itemToDelete.name : "этот товар";

    if (
      window.confirm(
        `Вы действительно хотите удалить "${productName}" из корзины?`,
      )
    ) {
      setCart((prevCart) => prevCart.filter((item) => item.id !== productId));
    }
  };

  const handleConfirmOrder = async () => {
    const currentUserId = user?.id || user?.id;
    const success = await sendOrderForm(currentUserId, cart);
    if (success) {
      setCart([]); // Очищаем корзину только при успешном ответе бэкенда
      onClose(); // Закрываем страницу корзины
    }
    console.log("Отправка заказа на бэкенд...");
  };

  return (
    <div className="cart-page-wrapper">
      <button className="back-to-shop-btn" onClick={onClose}>
        ← Вернуться к покупкам
      </button>

      <h1 style={{ marginBottom: "24px", fontWeight: "700" }}>
        Корзина покупателя
      </h1>

      {cart.length === 0 ? (
        <div className="empty-cart-state">
          <h3>Ваша корзина пока пуста</h3>
          <p>
            Перейдите в каталог, чтобы выбрать лучшие товары по отличным ценам.
          </p>
          <button
            className="checkout-btn"
            style={{ width: "200px" }}
            onClick={onClose}
          >
            В каталог
          </button>
        </div>
      ) : (
        <div className="cart-main-layout">
          <div className="cart-items-list">
            {cart.map((item) => (
              <div className="cart-item-row" key={item.id}>
                {/* Картинка */}
                <img
                  src={
                    item.imageUrls && item.imageUrls.length > 0
                      ? `${pathImg}/${item.imageUrls[0].replace(/^\//, "")}` // Берем только первую картинку [0] и чистим ведущий слэш
                      : `${pathImg}/images/noImage.jpeg`
                  }
                  alt={item.name}
                />

                <div className="cart-item-info">
                  <h4>{item.name}</h4>
                  <p className="product-desc">{item.description}</p>
                </div>

                <div className="cart-item-quantity-controls">
                  <button
                    className="qty-btn"
                    onClick={() => handleDecrease(item.id)}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    className="qty-btn"
                    onClick={() => handleIncrease(item.id)}
                    disabled={item.quantity >= item.stockQuantity}
                  >
                    +
                  </button>
                </div>

                <div className="cart-item-price-block">
                  <div className="item-total-price">
                    {(item.price * item.quantity).toLocaleString()} руб.
                  </div>
                  <div className="item-single-price">
                    {item.price.toLocaleString()} руб. / шт.
                  </div>
                </div>

                <button
                  className="remove-item-btn"
                  onClick={() => handleRemove(item.id)}
                  title="Удалить из корзины"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary-sidebar">
            <h3>Детали заказа</h3>

            {user && (
              <div className="summary-user-box">
                <div>
                  Получатель: <strong>{user.fullName}</strong>
                </div>
                <div style={{ marginTop: "4px" }}>
                  Аккаунт: {user.email || "зарегистрирован"}
                </div>
              </div>
            )}

            <div className="summary-row">
              <span>Количество товаров:</span>
              <strong>{totalItemsCount} шт.</strong>
            </div>
            <div className="summary-row">
              <span>Доставка:</span>
              <strong style={{ color: "#2e7d32" }}>Бесплатно</strong>
            </div>

            <div className="summary-row total">
              <span>Итого:</span>
              <span>{totalCartPrice.toLocaleString()} руб.</span>
            </div>

            <button
              className="checkout-btn"
              style={{ marginTop: "20px" }}
              onClick={handleConfirmOrder}
            >
              Оформить заказ
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
