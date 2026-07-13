import { request } from "./apiClient";
import { useState, useEffect } from "react";

export const productsService = {
  getProducts: (page = 1, pageSize = 4, subCategoryId = null, search = "") => {
    let url = `/Products?page=${page}&pageSize=${pageSize}`;
    if (subCategoryId) {
      const id =
        typeof subCategoryId === "object" ? subCategoryId.id : subCategoryId;
      if (id && id !== "null") {
        url += `&subCategoryId=${id}`;
      }
    }
    if (search) {
      url += `&search=${encodeURIComponent(search.trim())}`;
    }
    return request(url);
  },
  getProduct: (id) => {
    return request(`/Products/${id}`);
  },
  createProduct: (ProductData) => {
    return request("/Products", {
      method: "POST",
      body: JSON.stringify(ProductData),
    });
  },
  addImageProduct: (FormData) => {
    return request("/Products/add-image", {
      method: "POST",
      body: FormData,
    });
  },
  getProductsCount: () => {
    return request("/Products/productCount");
  },
  updateProduct: (id, ProductData) => {
    return request(`/Products/${id}`, {
      method: "PUT",
      body: JSON.stringify(ProductData),
    });
  },
  deleteImagesProduct: (idProduct, nameUrl) => {
    const queryParams = `idProduct=${idProduct}&nameUrl=${encodeURIComponent(nameUrl)}`;
    return request(`/Products/delete-image?${queryParams}`, {
      method: "DELETE",
    });
  },
};

export const useProducts = (selectedSubCategory = null, searchQuery = "") => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productCount, setProductCount] = useState(0);
  const [isCreating, setIsCreating] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [pageSize, setPageSize] = useState(4);
  const [productCountPage, setProductCountPage] = useState(0);

  const loadProducts = async (page = 1, currentSize = pageSize) => {
    setLoading(true);
    try {
      const data = await productsService.getProducts(
        page,
        currentSize,
        selectedSubCategory,
        searchQuery,
      );
      setProducts(data.items || []);
      setTotalPages(data.totalPage || 1);
      setCurrentPage(data.page || 1);
      setProductCountPage(data.totalItems || 0);
    } catch (error) {
      console.error("Не удалось загрузить продукты", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const changePageSize = async (newSize) => {
    setPageSize(newSize);
    await loadProducts(1, newSize);
  };

  const changePage = async (p) => {
    if (p < 1 || p > totalPages) return;
    await loadProducts(p);
  };

  const createProductForm = async (productData) => {
    setIsCreating(true);
    try {
      await productsService.createProduct(productData);
      await loadProducts();
      await getProductCount();
      return true;
    } catch (error) {
      console.error("Не удалось создать продукт в хуке:", error);
      alert(`Ошибка при создании товара: ${error.message || error}`);
      return false;
    } finally {
      setIsCreating(false);
    }
  };

  const getProductCount = async () => {
    try {
      const data = await productsService.getProductsCount();
      setProductCount(data);
    } catch (error) {
      console.error("Не удалось получить колличество товаров", error);
    }
  };

  const uploadProductPhoto = async (formData) => {
    setIsUploadingPhoto(true);
    try {
      await productsService.addImageProduct(formData);
      await loadProducts();
      return true;
    } catch (error) {
      console.error("Не удалось загрузить фото в хуке:", error);
      alert(`Ошибка при загрузке фото: ${error.message || error}`);
      return false;
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const updateProduct = async (id, productData) => {
    try {
      await productsService.updateProduct(id, productData);
      console.log(` продукт ${id} успешно обновлён`);
      await loadProducts();
    } catch (error) {
      console.error("Ошибка при обновлении продукта:", error);
      return false;
    }
  };

  const deleteProductImageForm = async (idProduct, nameUrl) => {
    try {
      await productsService.deleteImagesProduct(idProduct, nameUrl);
      console.log(`Изображение успешно удалено со стороны API`);
      await loadProducts();
      return true;
    } catch (error) {
      console.error("Не удалось удалить изображение в хуке:", error);
      alert(`Ошибка при удалении фото: ${error.message || error}`);
      return false;
    }
  };

  useEffect(() => {
    loadProducts(1, 4, pageSize);
    getProductCount();
  }, [selectedSubCategory, searchQuery, pageSize]);

  return {
    products,
    loading,
    isCreating,
    productCount,
    currentPage,
    totalPages,
    productCountPage,
    pageSize,
    changePage,
    changePageSize,
    createProductForm,
    uploadProductPhoto,
    updateProduct,
    deleteProductImageForm,
  };
};
