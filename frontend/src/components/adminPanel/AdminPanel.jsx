import { useState } from "react";

export default function AdminPanel({ categories, token, onProductAdded }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [subCat, setSubCat] = useState("");
  const [price, setPrice] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const body = {
      name,
      description: desc,
      subCategoryId: parseInt(subCat),
      oldPrice: parseFloat(price),
      discountPercent: 0,
      pathImg: "images/default.jpg",
    };

    fetch("https://localhost:7124/api/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Ошибка добавления");
        alert("Товар добавлен!");
        onProductAdded();
        setName("");
        setDesc("");
        setPrice("");
      })
      .catch((err) => alert(err.message));
  };

  return (
    <div className="admin-panel">
      <h3>Панель администратора: Добавление товара</h3>
      <form onSubmit={handleSubmit} className="admin-form">
        <input
          type="text"
          placeholder="Название"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Описание"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Цена"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <select
          value={subCat}
          onChange={(e) => setSubCat(e.target.value)}
          required
        >
          <option value="">Выберите подкатегорию...</option>
          {categories
            .flatMap((c) => c.subCategories || [])
            .map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.name}
              </option>
            ))}
        </select>
        <button type="submit" className="admin-submit-btn">
          ➕ Добавить
        </button>
      </form>
    </div>
  );
}
