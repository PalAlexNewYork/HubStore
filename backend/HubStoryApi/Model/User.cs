using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model;
[Table("Users")]
public class User
{
    [Key]
    public int Id { get; set; }

    [Required]
    [EmailAddress]
    [StringLength(100, ErrorMessage = "Email не может быть длиннее 100 символов.")]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    [StringLength(100, ErrorMessage = "Имя не может быть длиннее 100 символов.")]
    public string FullName { get; set; } = string.Empty;

    [Required]
    [StringLength(20)]
    public string Role { get; set; } = "Customer";

    // Ссылка на аватарку пользователя с дефолтным значением
    [StringLength(500)]
    public string AvatarUrl { get; set; } = "default-avatar.png";

    // Связь: Один пользователь может оставить много отзывов
    public List<Review> Reviews { get; set; } = new();
}
