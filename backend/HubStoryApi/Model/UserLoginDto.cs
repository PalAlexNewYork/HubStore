using System.ComponentModel.DataAnnotations;

namespace HubStoryApi.Model
{
    public class UserLoginDto
    {
        [Required(ErrorMessage = "Email обязателен для заполнения.")]
        [EmailAddress(ErrorMessage = "Некорректный формат Email.")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Пароль обязателен для заполнения.")]
        [DataType(DataType.Password)]
        public string Password { get; set; } = string.Empty;
    }
}
