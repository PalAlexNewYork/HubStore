using HubStoryApi.Model;
using HubStoryApi.Model.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace HubStoryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _env;
    public ProductsController(AppDbContext c, IWebHostEnvironment env)
    {
        _context = c;
        _env = env;
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateProduct([FromBody] ProductCreateDTO createProduct) 
    {
        var subCategory = await _context.SubCategories
        .FirstOrDefaultAsync(s => s.Id == createProduct.SubCategoryId);
        if (subCategory == null)
        {
            return BadRequest(new { message = "Указанная подкатегория не существует." });
        }
        var product = new Product
        {
            Name = createProduct.Name,
            Description = createProduct.Description,
            Price = createProduct.Price,
            StockQuantity = createProduct.StockQuantity,
            SubCategoryId = createProduct.SubCategoryId
        };
        _context.Products.Add(product);
        await _context.SaveChangesAsync();
        var productDTO = new ProductDisplayDTO
        {
            Name = createProduct.Name,
            Description = createProduct.Description,
            Price = createProduct.Price,
            StockQuantity = createProduct.StockQuantity,
            SubCategoryId= createProduct.SubCategoryId,
            SubCategoryName = subCategory.Name,
            ImageUrls = new List<string>()
        };
        return Ok(productDTO);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateProduct([FromRoute] int id, [FromBody] ProductCreateDTO prd) 
    {
        var p = await _context.Products.FindAsync(id);
        if (p == null) { return BadRequest(new { message = "такого продукта нет" }); }
        p.Name = prd.Name;
        p.Description = prd.Description;
        p.Price = prd.Price;
        p.StockQuantity = prd.StockQuantity;
        p.SubCategoryId = prd.SubCategoryId;
        await _context.SaveChangesAsync();
        return Ok(p);
    }

    [HttpGet]
    public async Task<IActionResult> GetAllProducts([FromQuery] int page=1, [FromQuery] int pageSize=4, [FromQuery] int? subCategoryId = null, [FromQuery] string? search =null) 
    {
        if (page < 1) page = 1; 
        if(pageSize<1) pageSize = 4;

        var query = _context.Products.Include(p => p.SubCategory).Include(p => p.Images).AsQueryable();

        if (subCategoryId.HasValue && subCategoryId > 0) 
        {
            query = query.Where(p => p.SubCategoryId == subCategoryId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search)) 
        {
            string searchLower = search.ToLower().Trim();
            query = query.Where(p => p.Name.ToLower().Contains(searchLower) || (p.Description != null && p.Description.ToLower().Contains(searchLower)));
        }

        var totalItems = await query.CountAsync();
        var totalPages = (int)Math.Ceiling((double)totalItems / pageSize);
        if(totalPages ==0) totalPages = 1;
        if(page>totalPages)page=totalPages;

        var products =  await query
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page-1)*pageSize)
            .Take(pageSize)
            .Select(p => new ProductDisplayDTO
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                StockQuantity = p.StockQuantity,
                CreatedAt = p.CreatedAt,
                SubCategoryId = p.SubCategoryId,
                SubCategoryName = p.SubCategory != null ? p.SubCategory.Name : "Без подкатегории",
                ImageUrls = p.Images != null
                    ? p.Images.Select(i => i.ImageUrl).ToList()
                    : new List<string>()
            }).ToListAsync();
        return Ok(new { 
            Page = page,
            PageSize = pageSize,
            TotalPage = totalPages,
            Items = products
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProduct([FromRoute] int id)
    {
        var productJson = await _context.Products
            .Where(p => p.Id == id)
            .Select(p => new ProductDisplayDTO
            {
                Id = p.Id,
                Name = p.Name,
                Description = p.Description,
                Price = p.Price,
                StockQuantity = p.StockQuantity,
                SubCategoryId = p.SubCategoryId,
                SubCategoryName = p.SubCategory != null ? p.SubCategory.Name : "Без подкатегории",
                ImageUrls = p.Images != null
                    ? p.Images.Select(img => img.ImageUrl).ToList()
                    : new List<string>()
            })
            .FirstOrDefaultAsync();
        if (productJson == null)
        {
            return NotFound(new { message = "Продукт не найден" });
        }
        return Ok(productJson);
    }

    [HttpPost("add-image")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> AddImagesProduct([FromForm] ProductImageDTO p)
    {
        var product = await _context.Products
            .Include(product => product.Images)
            .FirstOrDefaultAsync(product => product.Id == p.ProductId);

        if (product == null)
        {
            return BadRequest(new { message = "Товар с указанным ID не найден." });
        }

        var extension = Path.GetExtension(p.File.FileName); 
        var uniqueFileName = $"{Guid.NewGuid()}{extension}"; 
        var webRoot = _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        var uploadsFolder = Path.Combine(webRoot, "images", "products");
        if (!Directory.Exists(uploadsFolder))
        {
            Directory.CreateDirectory(uploadsFolder);
        }
        var filePath = Path.Combine(uploadsFolder, uniqueFileName);
        using (var fileStream = new FileStream(filePath, FileMode.Create))
        {
            await p.File.CopyToAsync(fileStream);
        }
        var relativeUrl = $"/images/products/{uniqueFileName}";
        if (p.IsMain)
        {
            foreach (var img in product.Images)
            {
                img.IsMain = false;
            }
        }
        else if (!product.Images.Any())
        {
            p.IsMain = true;
        }
        var newImage = new ProductImage
        {
            ImageUrl = relativeUrl, 
            IsMain = p.IsMain,
            ProductId = p.ProductId
        };

        _context.ProductImages.Add(newImage);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            message = "Изображение успешно загружено и сохранено.",
            imageId = newImage.Id,
            url = relativeUrl
        });
    }

    [HttpGet("productCount")]
    public int GetProductCount()=>_context.Products.Count();

    [HttpDelete("delete-image")]
    public async Task<IActionResult> DeleteProductImage([FromQuery] int idProduct, [FromQuery] string nameUrl)
    {
        if (idProduct <= 0 || string.IsNullOrWhiteSpace(nameUrl))
            return BadRequest(new { message = "Некорректные параметры запроса." });
        var product = await _context.Products.Include(p => p.Images).FirstOrDefaultAsync(p=>p.Id ==idProduct);
        if (product == null)
        {
            return NotFound(new { message = $"Продукт с ID {idProduct} не найден." });
        }

        if (product.Images == null || !product.Images.Any(img => img.ImageUrl == nameUrl))
        {
            return BadRequest(new { message = "Указанное изображение не связано с данным продуктом." });
        }

        var imageToRemove = product.Images.FirstOrDefault(img => img.ImageUrl == nameUrl);
            try 
            {
                var filePath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", nameUrl.TrimStart('/'));
                if (System.IO.File.Exists(filePath)) System.IO.File.Delete(filePath);
                if(imageToRemove != null) product.Images.Remove(imageToRemove);
                await _context.SaveChangesAsync();
                return NoContent();
            } catch (Exception ex) {
                return StatusCode(500, new { message = "Ошибка при удалении файла изображения с сервера.", error = ex.Message });
            }
    }
}
