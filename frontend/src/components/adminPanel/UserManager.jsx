import React, { useEffect, useState } from "react";
import * as usersServiceModule from "../../services/usersService";
import "../css/CategoryManager.css";
export default function UserManager({ onBack }) {
  const { users, loading, getUserCount } = usersServiceModule.useUsersWorks([]);
  //console.log(users);
  if (loading) {
    return (
      <div className="admin-loading">⏳ Загрузка списка пользователей...</div>
    );
  }
  return (
    <div className="users-manager-layout">
      <div className="users-form-section">
        <div className="admin-inner-card">
          <h4 className="form-section-title">
            Панель управления пользователями
          </h4>
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Name</th>
              <th>Role</th>
              <th>Avatar</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.fullName}</td>
                <td>{u.role}</td>
                <td>{u.avatarUrl}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
