import React from "react";

const ProductImagesModal = ({
  isOpen,
  onClose,
  product,
  apiBaseUrl,
  onDeleteImage,
}) => {
  // Если модалка закрыта или продукт не передан, ничего не рендерим
  if (!isOpen || !product) return null;

  const baseUrl = apiBaseUrl.replace("/api", "");

  return (
    <div
      className="admin-modal-overlay"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0, 0, 0, 0.7)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <div
        className="admin-modal-content"
        style={{
          backgroundColor: "#fff",
          padding: "24px",
          borderRadius: "8px",
          maxWidth: "600px",
          width: "90%",
          maxHeight: "80vh",
          overflowY: "auto",
          position: "relative",
          color: "#333",
        }}
      >
        {/* Кнопка закрытия */}
        <button
          className="close-modal-btn"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "15px",
            right: "15px",
            fontSize: "20px",
            border: "none",
            background: "none",
            cursor: "pointer",
          }}
        >
          ✕
        </button>

        <h3 style={{ marginTop: 0, marginBottom: "20px" }}>
          Изображения товара:{" "}
          <span style={{ color: "#555" }}>{product.name}</span>
        </h3>

        {/* Сетка изображений */}
        <div
          className="modal-images-grid"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
            gap: "15px",
          }}
        >
          {product.imageUrls && product.imageUrls.length > 0 ? (
            product.imageUrls.map((url, index) => (
              <div
                key={index}
                className="modal-image-card"
                style={{
                  position: "relative",
                  border: "1px solid #ddd",
                  borderRadius: "6px",
                  padding: "5px",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <img
                  src={`${baseUrl}${url}`}
                  alt={`Product large ${index}`}
                  style={{
                    width: "100%",
                    height: "140px",
                    objectFit: "contain",
                    borderRadius: "4px",
                  }}
                />
                <button
                  type="button"
                  className="modal-delete-img-btn"
                  style={{
                    marginTop: "8px",
                    padding: "6px 0",
                    backgroundColor: "#ff4d4f",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "12px",
                    fontWeight: "bold",
                  }}
                  onClick={() => onDeleteImage(product.id, url)}
                >
                  Удалить
                </button>
              </div>
            ))
          ) : (
            <p
              style={{ gridColumn: "1/-1", color: "#888", textAlign: "center" }}
            >
              У этого товара нет изображений
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductImagesModal;
