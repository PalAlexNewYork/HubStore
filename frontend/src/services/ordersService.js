import { request } from "./apiClient";
import { useState, useEffect } from "react";

export const orderService = {
  createOrder: (OrderData) => {
    return request("/Orders/create", {
      method: "POST",
      body: JSON.stringify(OrderData),
    });
  },
};

export const useOrders = () => {
  // состояние отправки заказа
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Функция для оформления заказа, которую мы будем вызывать из интерфейса
  // @param {Array} cart - Локальный массив корзины из React
  // @returns {Boolean} - true в случае успеха, false в случае ошибки
  const sendOrderForm = async (userId, cart) => {
    if (!userId) {
      alert("Ошибка авторизации. Не найден ID пользователя.");
      return false;
    }
    if (!cart || cart.length === 0) {
      alert("Нельзя оформить пустой заказ.");
      return false;
    }
    const OrderData = {
      userId: userId,
      cartItems: cart.map((i) => ({
        productId: i.id,
        quantity: i.quantity,
      })),
    };
    setIsSubmitting(true);
    try {
      const response = await orderService.createOrder(OrderData);
      console.log("Заказ успешно сохранен на бэкенде:", response);
      alert(response.message || "Заказ успешно оформлен!");
      return true;
    } catch (error) {
      console.error("Ошибка при оформлении заказа в хуке:", error);
      alert(`Не удалось оформить заказ: ${error.message || error}`);
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    sendOrderForm,
  };
};
