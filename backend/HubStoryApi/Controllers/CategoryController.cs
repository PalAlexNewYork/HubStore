using HubStoryApi.Model;
using HubStoryApi.Model.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HubStoryApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CategoryController(AppDbContext c)
        {
            _context = c;
        }

        [HttpGet]
        public async Task<IActionResult> GetCategories()
        {
            // Подгружаем категории вместе со всеми связанными подкатегориями через промежуточную таблицу
            var categoriesFromDb = await _context.Categories
                .Include(c => c.SubCategories)
                .ToListAsync();

            var result = categoriesFromDb.Select(c => new
            {
                id = c.Id,
                name = c.Name,
                subCategories = c.SubCategories.Select(sc => new
                {
                    id = sc.Id,
                    name = sc.Name
                }).ToList()
            }).ToList();

            return Ok(result);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetCategory([FromRoute] int id) 
        {
            var category = await _context.Categories.FindAsync(id);
            if (category == null) 
            { 
                return NotFound(new { message = "Категория не найдена." });
            }
            return Ok(category);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> CreateCategory([FromBody] CreateCategoryDTO crcatDt)
        {
            if (await _context.Categories.AnyAsync(c => c.Name.ToLower() == crcatDt.Name.ToLower()))
            {
                return BadRequest(new { message = $"категория {crcatDt.Name} уже существует" });
            }
            var category = new Category
            {
                Name = crcatDt.Name,
            };
            _context.Categories.Add(category);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(GetCategories), new { id = category.Id }, category);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> UpdateCategory([FromRoute] int id, [FromBody] CreateCategoryDTO c) 
        {
            var category = await _context.Categories.FindAsync(id);
            
            if (category == null)
            {
                return BadRequest(new { message = "такой категории нет" });
            }
            if (await _context.Categories.AnyAsync( ct => ct.Id !=id && ct.Name.ToLower() == c.Name.ToLower()))
            {
                return BadRequest(new { message = $"категория {c.Name} уже существует" });
            }

            category.Name = c.Name; 
            await _context.SaveChangesAsync();  
            return Ok(category);
        }


    }
}
