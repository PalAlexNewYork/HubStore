namespace HubStoryApi.Model.DTOs
{
    public class CategoryDisplayDTO
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public List<SubCategoryDisplayDto> SubCategories { get; set; } = new();
    }

    public class CreateCategoryDTO 
    {
    public string Name { get; set; } = string.Empty;
    }
}
