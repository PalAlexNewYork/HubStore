import { request } from "./apiClient";

export const productsService = {
  // Получить товары (публично)
  getProducts: (subCategoryId) => {
    const query = subCategoryId ? `?subCategoryId=${subCategoryId}` : "";
    return request(`/products${query}`);
  },

  // Получить один товар (публично)
  getProductById: (id) => request(`/products/${id}`),

  // Получить категории для сайдбара (публично)
  getCategories: () => request("/categories"),

  // Добавить товар (нужен токен Admin)
  addProduct: (productData) =>
    request("/products", {
      method: "POST",
      body: JSON.stringify(productData),
    }),

  // Удалить товар (нужен токен Admin)
  deleteProduct: (id) =>
    request(`/products/${id}`, {
      method: "DELETE",
    }),
};
