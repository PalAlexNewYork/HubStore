import { request } from "./apiClient";

export const authService = {
  login: (credentials) =>
    request("/Auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    }),

  register: (userData) =>
    request("/Auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    }),
};
