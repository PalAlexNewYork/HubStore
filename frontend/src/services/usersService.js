import { useState, useEffect } from "react";
import { request } from "./apiClient";

export const usersServise = {
  getUsers: () => {
    return request("/Auth/users");
  },
  getUsersCount: () => {
    return request("/Auth/usersCount");
  },
};

export const useUsersWorks = () => {
  const [users, setUsers] = useState([]);
  const [usersCount, setUsersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const loadUsers = async () => {
    try {
      const data = await usersServise.getUsers();
      setUsers(data);
    } catch (error) {
      console.error("Не удалось загрузить список пользлвателей", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    getUserCount();
  }, []);

  const getUserCount = async () => {
    try {
      const data = await usersServise.getUsersCount();
      setUsersCount(data);
    } catch (error) {
      console.error("Не удалось получить колличество пользователей", error);
    }
  };

  return {
    users,
    usersCount,
    loading,
  };
};
