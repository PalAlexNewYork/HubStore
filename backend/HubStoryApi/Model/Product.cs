using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model; // Чистый namespace, соответствующий структуре папок

public class Product
{
    [Key]
    public int Id { get; set; }

    [Required(ErrorMessage = "Название товара обязательно.")]
    [StringLength(150, MinimumLength = 3, ErrorMessage = "Название должно содержать от 3 до 150 символов.")]
    public string Name { get; set; } = string.Empty;

    [StringLength(1000, ErrorMessage = "Описание не может превышать 1000 символов.")]
    public string Description { get; set; } = string.Empty;

    [Required(ErrorMessage = "Цена товара обязательна.")]
    [Column(TypeName = "decimal(18,2)")]
    [Range(0.01, 1000000.00, ErrorMessage = "Цена должна быть в диапазоне от 0.01 до 1 000 000.")]
    public decimal Price { get; set; }

    [Required(ErrorMessage = "Укажите количество товара на складе.")]
    [Range(0, 10000, ErrorMessage = "Количество должно быть от 0 до 10 000 единиц.")]
    public int StockQuantity { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // ИСПРАВЛЕНО: Связываем товар с конкретной ПОДкатегорией
    [Required(ErrorMessage = "Подкатегория товара обязательна.")]
    public int SubCategoryId { get; set; }

    [ForeignKey("SubCategoryId")]
    public SubCategory? SubCategory { get; set; }

    // Галерея изображений товара
    public List<ProductImage> Images { get; set; } = new();

    public List<Review> Reviews { get; set; } = new();

}
