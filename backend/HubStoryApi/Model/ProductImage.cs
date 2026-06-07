using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model;

public class ProductImage
{
    [Key]
    public int Id { get; set; }

    [Required]
    [StringLength(500)]
    public string ImageUrl { get; set; } = string.Empty; // Путь к картинке (URL или имя файла)

    public bool IsMain { get; set; } = false; // Флаг: является ли фото главным в карточке товара

    // Связь с товаром
    [Required]
    public int ProductId { get; set; }

    [ForeignKey("ProductId")]
    public Product? Product { get; set; }
}
