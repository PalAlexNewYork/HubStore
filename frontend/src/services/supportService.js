import { request } from "./apiClient";

export const supportService = {
  // Создать тикет в поддержку (нужен токен)
  createTicket: (ticketData) =>
    request("/support/tickets", {
      method: "POST",
      body: JSON.stringify(ticketData),
    }),
};
