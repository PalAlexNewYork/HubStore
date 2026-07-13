using BCrypt.Net;
using HubStoryApi.Model;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using System.Security.Claims;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace HubStoryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public AuthController(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    // РЕГИСТРАЦИЯ: Теперь пишем ПРЯМО в PostgreSQL
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] UserRegisterDto dto)
    {
        // Проверяем наличие пользователя в базе данных PostgreSQL
        if (await _context.Users.AnyAsync(u => u.Email.ToLower() == dto.Email.ToLower()))
        {
            return BadRequest(new { message = "Пользователь с таким Email уже существует." });
        }

        string passwordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        // Первый зарегистрированный в базе данных пользователь станет Admin
        bool isFirstUser = !await _context.Users.AnyAsync();

        var newUser = new User
        {
            Email = dto.Email,
            PasswordHash = passwordHash,
            FullName = dto.FullName,
            Role = isFirstUser ? "Admin" : "Customer"
        };

        _context.Users.Add(newUser);
        await _context.SaveChangesAsync(); // Сохраняем в БД

        return Ok(new { message = "Регистрация прошла успешно!" });
    }

    // ВХОД: Теперь ищем пользователя ПРЯМО в PostgreSQL
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] UserLoginDto dto)
    {
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());

        if (user == null || !BCrypt.Net.BCrypt.Verify(dto.Password, user.PasswordHash))
        {
            return BadRequest(new { message = "Неверный Email или пароль." });
        }

        var tokenHandler = new JwtSecurityTokenHandler();
        var secretKey = _configuration["JwtSettings:SecretKey"]
            ?? throw new InvalidOperationException("JWT Secret Key не найден в конфигурации.");
        var key = Encoding.ASCII.GetBytes(secretKey);

        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Name, user.FullName),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            }),
            Expires = DateTime.UtcNow.AddDays(7),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        var tokenString = tokenHandler.WriteToken(token);

        return Ok(new
        {
            token = tokenString,
            user = new
            {
                id = user.Id,
                email = user.Email,
                fullName = user.FullName,
                role = user.Role,
                avatarUrl = user.AvatarUrl
            },
            message = "Вход успешно выполнен!"
        });
    }

    // ПРОСМОТР: Получаем список ПРЯМО из PostgreSQL
    [HttpGet("users")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllUsers()
    {
        var usersDto = await _context.Users.Select(u => new UserDto
        {
            Id = u.Id,
            Email = u.Email,
            FullName = u.FullName,
            Role = u.Role,
            AvatarUrl = u.AvatarUrl
        }).ToListAsync();

        return Ok(usersDto);
    }

    //получить колличество пользователей для картички admin 
    [HttpGet("usersCount")]
    [Authorize(Roles = "Admin")]
    public int GetUsersCount() =>  _context.Users.Count();

}
