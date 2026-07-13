import React, { useState } from "react";
import "../../css/ModalWindows.css";

export default function PhotoUploadModal({
  isOpen,
  product,
  onClose,
  onUpload,
  isUploading,
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  // 1. Стейт для хранения значения чекбокса (по умолчанию true, так как чаще всего загружают главное фото)
  const [isMain, setIsMain] = useState(true);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      alert("Пожалуйста, выберите файл!");
      return;
    }

    const formData = new FormData();
    formData.append("ProductId", product.id);
    formData.append("File", selectedFile);
    formData.append("IsMain", isMain ? "true" : "false");
    for (let [key, value] of formData.entries()) {
      console.log(`${key}:`, value);
    }
    const success = await onUpload(formData);

    if (success) {
      alert("Фотография успешно загружена!");
      setSelectedFile(null);
      setIsMain(true); // Сбрасываем чекбокс к начальному значению
      onClose();
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Загрузка фото для: {product?.name}</h3>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="field-label">Выберите изображение:</label>
            <input
              type="file"
              accept="image/*"
              disabled={isUploading}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  setSelectedFile(e.target.files[0]);
                } else {
                  setSelectedFile(null);
                }
              }}
              required
            />
          </div>

          {/* 3. Новый блок: Чекбокс для выбора главного фото */}
          <div
            className="form-group checkbox-group"
            style={{
              marginTop: "15px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <input
              type="checkbox"
              id="isMainCheckbox"
              checked={isMain}
              disabled={isUploading}
              onChange={(e) => setIsMain(e.target.checked)} // Меняем true/false при клике
            />
            <label
              htmlFor="isMainCheckbox"
              style={{ cursor: "pointer", userSelect: "none" }}
            >
              Сделать это фото главным (обложкой товара)
            </label>
          </div>

          <div className="modal-actions">
            <button
              type="submit"
              className="admin-btn btn-primary"
              disabled={isUploading}
            >
              {isUploading ? "Сохранение..." : "Сохранить фото"}
            </button>
            <button
              type="button"
              className="admin-btn btn-secondary"
              onClick={() => {
                setSelectedFile(null);
                setIsMain(true);
                onClose();
              }}
              disabled={isUploading}
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
