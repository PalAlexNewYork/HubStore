using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model.DTOs
{
    public class ProductDisplayDTO
    { 
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public DateTime CreatedAt { get; set; }
        public int SubCategoryId { get; set; }
        public string SubCategoryName { get; set; } = string.Empty;
        public List<string> ImageUrls { get; set; } = new();
    }

    public class ProductCreateDTO
    {
        [Required(ErrorMessage ="Название товара обязательно!" )]
        [StringLength(150, MinimumLength = 3, ErrorMessage = "Название должно содержать от 3 до 150 символов.")]
        public string Name { get; set;} = string.Empty;

        [StringLength(1000, ErrorMessage = "Описание не может превышать 1000 символов.")]
        public string Description { get; set;}= string.Empty;

        [Required(ErrorMessage = "Цена товара обязательна.")]
        [Range(0.01, 1000000.00, ErrorMessage = "Цена должна быть в диапазоне от 0.01 до 1 000 000.")]
        public decimal Price { get; set; }

        [Required(ErrorMessage = "Укажите количество товара на складе.")]
        [Range(0, 10000, ErrorMessage = "Количество должно быть от 0 до 10 000 единиц.")]
        public int StockQuantity { get; set; }

        [Required(ErrorMessage = "Укажите подкатегорию товара!")]
        public int SubCategoryId { get; set; }
    }

    public class ProductImageDTO
    {
        [Required(ErrorMessage = "Пожалуйста, выберите файл изображения.")]
        public IFormFile File { get; set; } = null!; 

        public bool IsMain { get; set; } = false;

        [Required(ErrorMessage = "Необходимо указать ID товара.")]
        [Range(1, int.MaxValue, ErrorMessage = "ID товара должен быть больше нуля.")]
        public int ProductId { get; set; }
    }
}
