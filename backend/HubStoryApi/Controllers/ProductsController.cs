using HubStoryApi.Model;
using Microsoft.AspNetCore.Mvc;

namespace HubStoryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ProductsController(AppDbContext c)
    {
        _context = c;
    }

    [HttpGet]
    public IActionResult GetProducts()
    {
        var testProducts = new[]
        {
            new { Id = 1, Name = "Беспроводные наушники HubSound", Price = 2990 },
            new { Id = 2, Name = "Спортивная бутылка для воды", Price = 650 },
            new { Id = 3, Name = "Худи оверсайз черный", Price = 3400 }
        };

        return Ok(testProducts);
    }
}
