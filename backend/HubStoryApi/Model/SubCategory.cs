using HubStoryApi.Model;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace HubStoryApi.Model; 

public class SubCategory
{
    [Key] 
    public int Id { get; set; }

    [Required(ErrorMessage = "Название подкатегории обязательно.")]
    [StringLength(100, ErrorMessage = "Название не может быть длиннее 100 символов.")]
    public string Name { get; set; } = string.Empty;
    public List<Category> Categories { get; set; } = new();
     public List<Product> Products { get; set; } = new();
}
