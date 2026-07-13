using HubStoryApi.Model;
using HubStoryApi.Model.DTOs;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;


namespace HubStoryApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class SubCategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SubCategoriesController(AppDbContext c)
        {
            _context = c;
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetSubCategoryById([FromRoute] int id)
        {
            var subCategory = await _context.SubCategories
                .Include(sc => sc.Categories)
                .SingleOrDefaultAsync(sc => sc.Id == id);

            if (subCategory == null)
            {
                return NotFound(new { message = "Подкатегория не найдена." });
            }

            return Ok(subCategory);
        }

        [HttpGet]
        public async Task<IActionResult> GetSubcategories()
        {
               var subCategories = await _context.SubCategories
                .Include(c => c.Categories)
                .AsNoTracking()
                .ToArrayAsync();

            return Ok(subCategories);
        }

        [HttpGet("selectName")]
        public async Task<IActionResult> GetSelectSubCategories() 
        {
            var subCategories = await _context.SubCategories.AsNoTracking().
                Select(s=> new SubCategoryDisplayDto
                { 
                Id = s.Id,
                Name = s.Name,
                }).ToListAsync();
            return Ok(subCategories);
           
        }


        [HttpPost]
        [Authorize(Roles ="Admin")]
        public async Task<IActionResult> CreateSubCategory([FromBody] SubCategoryCreateModel subc)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var categoriesFromDb = await _context.Categories
                .Where(c => subc.CategoryIds.Contains(c.Id))
                .ToListAsync();

            if (categoriesFromDb.Count != subc.CategoryIds.Count)
            {
                return BadRequest(new { message = "Одна или несколько указанных главных категорий не найдены в базе данных." });
            }

            bool isDuplicate = await _context.SubCategories.AnyAsync(sc =>
                sc.Name.ToLower() == subc.Name.ToLower() &&
                sc.Categories.Any(c => subc.CategoryIds.Contains(c.Id)));

            if (isDuplicate)
            {
                return BadRequest(new { message = $"Подкатегория '{subc.Name}' уже создана в одном из выбранных разделов." });
            }

            var subCategory = new SubCategory
            {
                Name = subc.Name,
                Categories = categoriesFromDb
            };

            await _context.SubCategories.AddAsync(subCategory);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetSubCategoryById), new { id = subCategory.Id }, new
            {
                id = subCategory.Id,
                name = subCategory.Name,
                categoryIds = subCategory.Categories.Select(c => c.Id).ToList()
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateSubCategory(int id, [FromBody] SubCategoryUpdateModel model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);
            var subCategory = await _context.SubCategories
                .Include(s => s.Categories) 
                .FirstOrDefaultAsync(s => s.Id == id);
            if (subCategory == null) return NotFound("Подкатегория не найдена");
            subCategory.Name = model.Name;
            var newCategories = await _context.Categories
                .Where(c => model.CategoryIds.Contains(c.Id))
                .ToListAsync();

            if (!newCategories.Any())
            {
                return BadRequest("Указанные главные категории не найдены.");
            }

            subCategory.Categories = newCategories;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException ex)
            {
                return BadRequest("Ошибка при обновлении связей в базе данных.");
            }

            return Ok(subCategory);
        }


    }
}
