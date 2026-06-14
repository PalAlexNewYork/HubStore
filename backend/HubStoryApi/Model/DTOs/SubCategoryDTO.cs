using System.ComponentModel.DataAnnotations;

namespace HubStoryApi.Model.DTOs
{
    public class SubCategoryDisplayDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
    }

    // Рядом можно положить класс для ВВОДА параметров (то, о чем мы говорили на прошлом шаге)
    public class SubCategoryCreateModel
    {
        [Required(ErrorMessage = "Название подкатегории обязательно.")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        // Принимаем массив ID главных категорий (например: [1, 2])
        [Required(ErrorMessage = "Необходимо указать хотя бы одну родительскую категорию.")]
        public List<int> CategoryIds { get; set; } = new();
    }

    public class SubCategoryUpdateModel 
    {
        [Required(ErrorMessage = "Название подкатегории обязательно.")]
        [StringLength(100)]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "Необходимо указать хотя бы одну родительскую категорию.")]
        public List<int> CategoryIds { get; set; } = new();
    }
}
