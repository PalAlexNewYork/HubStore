import { useState, useEffect } from "react";
import { request } from "./apiClient";

export const categoriesService = {
  getCategories: () => {
    return request("/Category");
  },
  getCategory: (id) => {
    return request(`/Category/${id}`);
  },
  createCategory: (CategoryData) => {
    return request("/Category", {
      method: "POST",
      body: JSON.stringify(CategoryData),
    });
  },
  updateCategory: (id, CategoryData) => {
    return request(`/Category/${id}`, {
      method: "PUT",
      body: JSON.stringify(CategoryData),
    });
  },
  getSubCategory: (id) => {
    return request(`/SubCategories/${id}`);
  },
  updateSubCategory: (id, SubCategoryData) => {
    return request(`/SubCategories/${id}`, {
      method: "PUT",
      body: JSON.stringify(SubCategoryData),
    });
  },
  getSubCategories: () => {
    return request("/Subcategories");
  },
  createSubCategory: (SubCategoryData) => {
    return request("/SubCategories", {
      method: "POST",
      body: JSON.stringify(SubCategoryData),
    });
  },
  getSelectSubCategories: () => {
    return request("/SubCategories/selectName");
  },
};

export const useCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectSubCategories, setSelectSubCategories] = useState([]);
  const loadCategories = async () => {
    try {
      const data = await categoriesService.getCategories();
      setCategories(data);
    } catch (error) {
      console.error("Не удалось загрузить категории:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadSelectSubCategories = async () => {
    try {
      const data = await categoriesService.getSelectSubCategories();
      setSelectSubCategories(data);
    } catch (error) {
      console.error("Не удалось загрузить список подкатегорий.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
    loadSelectSubCategories();
  }, []);

  const addCategory = async (name) => {
    try {
      const newCategory = await categoriesService.createCategory({ name });
      setCategories((prev) => [...prev, { ...newCategory, Subcategories: [] }]);
      return true;
    } catch (error) {
      console.error("Ошибка при создании категории:", error);
      return false;
    }
  };

  const addSubCategory = async (parentId, name) => {
    try {
      const newSubCategory = await categoriesService.createSubCategory({
        Name: name,
        CategoryIds: parentId,
      });

      setCategories((prev) =>
        prev.map((cat) =>
          parentId.includes(cat.id)
            ? {
                ...cat,
                subCategories: [...(cat.subCategories || []), newSubCategory],
                categories: [...(cat.categories || []), newSubCategory],
              }
            : cat,
        ),
      );
      return true;
    } catch (error) {
      console.error("Ошибка при создании подкатегории:", error);
      return false;
    }
  };

  const updateCategoryName = async (id, newName, isSub, parentIds = []) => {
    try {
      if (isSub) {
        await categoriesService.updateSubCategory(id, {
          Name: newName,
          CategoryIds: parentIds,
        });
        console.log(`подкатегория ${id} успешно обнавлена на бэке`);
        await loadCategories();
      } else {
        await categoriesService.updateCategory(id, { Name: newName });
        setCategories((prev) =>
          prev.map((cat) => (cat.id === id ? { ...cat, name: newName } : cat)),
        );
      }
      return true;
    } catch (error) {
      console.error("Ошибка при обновлении названия:", error);
      return false;
    }
  };

  return {
    categories,
    setCategories,
    refreshCategories: loadCategories,
    loading,
    addCategory,
    addSubCategory,
    updateCategoryName,
    selectSubCategories,
  };
};
