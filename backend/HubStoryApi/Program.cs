using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.DataProtection.KeyManagement;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using HubStoryApi.Model;
using Microsoft.EntityFrameworkCore;


var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

//получаем ключ
var sk = builder.Configuration["JwtSettings:SecretKey"] ?? throw new InvalidOperationException("JWT Secret Key is missing.");
var k = Encoding.ASCII.GetBytes(sk);

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrEmpty(connectionString) || connectionString.Contains("ВАШ_ПАРОЛЬ"))
{
    connectionString = "Host=localhost;Port=5432;Database=HubStoryDb;Username=postgres;Password=root";
}
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(connectionString));
    //.UseSnakeCaseNamingConvention());


// 2. Настраиваем службы аутентификации JWT
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.RequireHttpsMetadata = false; // Для локальной разработки можно false
    options.SaveToken = true;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(k),
        ValidateIssuer = false, // Можно включить и указать валидный домен (например, hubstore.com)
        ValidateAudience = false,
        ValidateLifetime = true, // Проверка срока действия токена (у вас 7 дней)
        ClockSkew = TimeSpan.Zero // Убирает стандартную 5-минутную задержку времени действия
    };
});

builder.Services.AddControllers();

// 1. Добавляем политику CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReact", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // Адрес нашего React-приложения
              .AllowAnyMethod().AllowAnyHeader().AllowCredentials();
    });
});

// Регистрация генератора Swagger
builder.Services.AddEndpointsApiExplorer();
// Настройка Swagger для поддержки JWT-авторизации
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new Microsoft.OpenApi.Models.OpenApiInfo { Title = "HubStory API", Version = "v1" });

    // Описываем схему авторизации Bearer (ИСПРАВЛЕНО ТУТ)
    options.AddSecurityDefinition("Bearer", new Microsoft.OpenApi.Models.OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = Microsoft.OpenApi.Models.SecuritySchemeType.ApiKey,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = Microsoft.OpenApi.Models.ParameterLocation.Header,
        Description = "Введите токен в формате: Bearer ВАШ_ТОКЕН"
    });

    // Делаем авторизацию глобальной для защищенных эндпоинтов
    options.AddSecurityRequirement(new Microsoft.OpenApi.Models.OpenApiSecurityRequirement
    {
        {
            new Microsoft.OpenApi.Models.OpenApiSecurityScheme
            {
                Reference = new Microsoft.OpenApi.Models.OpenApiReference
                {
                    Type = Microsoft.OpenApi.Models.ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});



var app = builder.Build();
app.UseHttpsRedirection();
// 2. Включаем CORS (обязательно ДО MapControllers)
app.UseRouting();
app.UseCors("AllowReact");
app.UseAuthentication();
app.UseAuthorization();

// Включаем Swagger только в режиме разработки (Development)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "HubStory API v1");
        // Опционально: если хотите, чтобы Swagger открывался сразу на главной странице (https://localhost:7124/)
        c.RoutePrefix = string.Empty;
    });
}


app.MapControllers();

app.Run();
