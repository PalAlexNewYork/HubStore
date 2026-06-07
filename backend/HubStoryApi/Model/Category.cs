using System.ComponentModel.DataAnnotations;
using System.Collections.Generic;

namespace HubStoryApi.Model; 

public class Category
{
    [Key] 
    public int Id { get; set; }

    [Required(ErrorMessage = "Название категории обязательно для заполнения.")]
    [StringLength(100, ErrorMessage = "Название категории не должно превышать 100 символов.")]
    public string Name { get; set; } = string.Empty;
    public List<SubCategory> SubCategories { get; set; } = new();
}
