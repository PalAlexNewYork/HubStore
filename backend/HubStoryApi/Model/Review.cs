using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model; // Исправлено на Model (без 's')

public class Review
{
    [Key] // Первичный ключ
    public int Id { get; set; }

    [Required(ErrorMessage = "Оценка обязательна.")]
    [Range(1, 5, ErrorMessage = "Оценка должна быть от 1 до 5 звезд.")]
    public int Rating { get; set; }

    [Required(ErrorMessage = "Текст отзыва не может быть пустым.")]
    [StringLength(1500, ErrorMessage = "Отзыв не может превышать 1500 символов.")]
    public string Text { get; set; } = string.Empty;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // СВЯЗЬ С ТОВАРОМ: К какому товару оставлен отзыв
    [Required]
    public int ProductId { get; set; }

    [ForeignKey("ProductId")]
    public Product? Product { get; set; }

    // СВЯЗЬ С ПОЛЬЗОВАТЕЛЕМ: Кто автор отзыва
    [Required]
    public int UserId { get; set; }

    [ForeignKey("UserId")]
    public User? User { get; set; }
}
