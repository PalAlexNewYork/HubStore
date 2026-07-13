import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPhotoFilm } from "@fortawesome/free-solid-svg-icons";
import { faChevronDown } from "@fortawesome/free-solid-svg-icons";
import "../css/CategoryManager.css";
import * as productsServiceManager from "../../services/productsService";
import * as categoriesServiceModul from "../../services/categoriesService";
import PhotoUploadModal from "./modalWindows/PhotoUploadModal";
import ProductImagesModal from "./modalWindows/ProductImagesModal";
import { API_BASE_URL } from "../../services/apiClient";

export default function ProductManager({ onBack }) {
  const {
    products,
    productCount,
    createProductForm,
    uploadProductPhoto,
    isUploadingPhoto,
    updateProduct,
    deleteProductImageForm,
  } = productsServiceManager.useProducts();
  // Загрузка подкатегорий
  const { selectSubCategories } = categoriesServiceModul.useCategories();
  console.log(products);
  // Режим редактирования (null если создаем, {id, name} если редактируем)
  const [editingItem, setEditingItem] = useState(null);
  // форма создания и изменения товара
  const [productName, setProductName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [stockQuantity, setStockQuantity] = useState(0);
  const [selectedId, setSelectedId] = useState("");
  //добавление фото товара в модальном окне
  const [isModalOpen, setIsModalOpen] = useState(false); // состояние модального окна
  const [selectedProductForPhoto, setSelectedProductForOpen] = useState(null); //данные товара для передачи модалке
  // управлять видимостью всей панели управления
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  // управлять видимостью формы создания товара
  const [isFormVisible, setIsFormVisible] = useState(true);
  // Объект продукта, чьи картинки мы сейчас увеличили
  const [activeModalProduct, setActiveModalProduct] = useState(null);

  useEffect(() => {
    if (editingItem) {
      setProductName(editingItem.name || "");
      setDescription(editingItem.description || "");
      setPrice(editingItem.price || 0);
      setStockQuantity(editingItem.stockQuantity || 0);
      setSelectedId(editingItem.subCategoryId || "");
    } else {
      setProductName("");
      setDescription("");
      setPrice(0);
      setStockQuantity(0);
      setSelectedId("");
    }
  }, [editingItem]);

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (!productName.trim()) {
      alert("Название товара не может быть пустым!");
      return;
    }
    if (!price || parseFloat(price) <= 0) {
      alert("Укажите корректную стоимость товара (больше 0)!");
      return;
    }
    if (!stockQuantity || parseInt(stockQuantity) < 0) {
      alert("Укажите количество товара на складе (0 или больше)!");
      return;
    }
    if (!selectedId) {
      alert("Пожалуйста, выберите подкатегорию!");
      return;
    }

    const isEditMode = Boolean(editingItem && editingItem.id);

    const productJsonModel = {
      name: productName.trim(),
      description: description ? description.trim() : "",
      price: parseFloat(price),
      stockQuantity: parseInt(stockQuantity, 10),
      subCategoryId: parseInt(selectedId, 10),
    };

    console.log("Модель готовая к отправке (JSON):", productJsonModel);
    try {
      const success = isEditMode
        ? await updateProduct(editingItem.id, productJsonModel)
        : await createProductForm(productJsonModel);
      if (success) {
        alert(
          isEditMode ? "Товар успешно обнавлён!" : "Товар успешно добавлен!",
        );
        if (isEditMode) setEditingItem(null);
        setProductName("");
        setDescription("");
        setPrice("");
        setStockQuantity("");
        setSelectedId("");
      } else {
        alert(
          isEditMode
            ? "Не удалось обновить товар."
            : "Не удалось добавить товар.",
        );
      }
    } catch (error) {
      console.error("Ошибка при сохранении товара:", error);
      alert("Произошла сетевая ошибка при сохранении товара.");
    }
  };

  const handleModalImageDelete = async (productId, url) => {
    if (window.confirm("Удалить это изображение физически с сервера?")) {
      const success = await deleteProductImageForm(productId, url);
      if (success) {
        setActiveModalProduct((prev) => ({
          ...prev,
          imageUrls: prev.imageUrls.filter((itemUrl) => itemUrl !== url),
        }));
      }
    }
  };

  return (
    <div className="product-manager-layout">
      <div className="product-form-section">
        <div className="admin-inner-card">
          <h4 className="form-section-title">
            Панель управления пользователями
          </h4>
          {isSidebarVisible && (
            <div className="sidebar-panel">
              <h4 className="form-section-title">
                Форма создания, редактирование продуктов
              </h4>
              <button
                className="toggle-btn"
                onClick={() => setIsFormVisible(!isFormVisible)}
              >
                <FontAwesomeIcon icon={faChevronDown} />
              </button>

              {/* Форма 1: Создание / товара  */}
              {isFormVisible && (!editingItem || !editingItem.isSub) && (
                <form
                  className="admin-panel-form-product"
                  onSubmit={handleCreateProduct}
                >
                  <label className="form-label-product">
                    {editingItem
                      ? "Отредактировать товар!"
                      : "Создать новый товар!"}
                  </label>

                  <div className="form-create-product-two">
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Укажите название товара.(от 3 до 150 сим.)"
                      value={productName}
                      onChange={(e) => setProductName(e.target.value)}
                      required
                    />

                    <div className="form-group">
                      <label className="field-label">Описание товара</label>
                      <textarea
                        className="admin-input admin-textarea"
                        rows={4} // Высота в строках
                        placeholder="Подробно опишите характеристики, преимущества и комплектацию товара..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                      />
                    </div>

                    <div className="form-group">
                      <label>
                        Укажите стоимость товара в рублях. (15,15 руб)
                      </label>
                      <input
                        type="number"
                        step={0.01}
                        min={0}
                        className="admin-input"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Укажите количество товара на складе.</label>
                      <input
                        type="number"
                        min={0}
                        max={10000}
                        className="admin-input"
                        value={stockQuantity}
                        onChange={(e) => setStockQuantity(e.target.value)}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <div className="select-categories">
                        <select
                          id="category-select"
                          value={selectedId}
                          onChange={(e) => setSelectedId(e.target.value)}
                          required
                        >
                          <option value="">Выберитe категорию</option>
                          {selectSubCategories.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <button type="submit" className="admin-btn btn-primary">
                      {editingItem ? "Сохранить" : "Добавить"}
                    </button>
                    {editingItem && (
                      <button
                        type="button"
                        className="admin-link-btn"
                        onClick={() => {
                          setEditingItem(null);
                          setCategoryName("");
                        }}
                      >
                        Отмена редактирования
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th className="col-id">ID</th>
              <th className="col-name">Name</th>
              <th className="col-descr">Description</th>
              <th className="col-price">Price</th>
              <th className="col-stock">Stock Quantity</th>
              <th className="col-subcat">Subcategory</th>
              <th className="col-imgs">Images</th>
              <th className="col-act">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr
                key={p.id}
                className={editingItem?.id === p.id ? "row-editing-active" : ""}
              >
                <td>{p.id}</td>
                <td>{p.name}</td>
                <td>{p.description}</td>
                <td>{p.price}</td>
                <td>{p.stockQuantity}</td>
                <td>{p.subCategoryName}</td>
                <td>
                  <div
                    className="min-galery"
                    onClick={() => setActiveModalProduct(p)}
                    style={{ cursor: "pointer" }}
                    title="Нажмите для просмотра и удаления изображений"
                  >
                    {p.imageUrls &&
                      p.imageUrls.length > 0 &&
                      p.imageUrls.map((url, index) => (
                        <img
                          key={index}
                          src={`${API_BASE_URL.replace("/api", "")}${url}`}
                          alt={`photo ${index + 1}`}
                        />
                      ))}
                  </div>
                </td>
                <td
                  className="col-actions"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="table-actions">
                    <button
                      className="action-btn edit"
                      onClick={() => {
                        setEditingItem(p);
                        setIsFormVisible(true);
                      }}
                    >
                      ✏️
                    </button>
                    <button
                      className="action-btn edit"
                      onClick={() => {
                        alert("Удалить товар!");
                      }}
                    >
                      🗑️
                    </button>

                    <button
                      className="action-btn edit"
                      title="Загрузить фото"
                      onClick={() => {
                        setSelectedProductForOpen(p);
                        setIsModalOpen(true);
                      }}
                    >
                      <FontAwesomeIcon icon={faPhotoFilm} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PhotoUploadModal
        isOpen={isModalOpen}
        product={selectedProductForPhoto}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedProductForPhoto(null);
        }}
        onUpload={uploadProductPhoto}
        isUploading={isUploadingPhoto}
      />

      <ProductImagesModal
        isOpen={Boolean(activeModalProduct)}
        product={activeModalProduct}
        onClose={() => setActiveModalProduct(null)}
        apiBaseUrl={API_BASE_URL}
        onDeleteImage={handleModalImageDelete}
      />
    </div>
  );
}
