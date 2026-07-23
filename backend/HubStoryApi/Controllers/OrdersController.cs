using HubStoryApi.Model;
using HubStoryApi.Model.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace HubStoryApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public OrdersController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("create")]
        [Authorize(Roles = "Customer")]
        public async Task<IActionResult> CreateOrder([FromBody] OrderCreateDTO dto)
        {
            if (dto == null || dto.cartItems == null || !dto.cartItems.Any())
            {
                return BadRequest(new { message = "Корзина пуста. Нечего оформлять." });
            }

            // Начинаем транзакцию, чтобы если один товар сломался, весь заказ не записался криво
            using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                // 1. Создаем объект самого заказа
                var order = new Order
                {
                    UserId = dto.UserId,
                    DateTime = DateTime.UtcNow,
                    Status = "Новый",
                    TotalPrice = 0 // Рассчитаем чуть ниже по реальным ценам из БД
                };

                decimal calculatedTotalPrice = 0;

                // 2. Перебираем товары из корзины фронтенда
                foreach (var cartItem in dto.cartItems)
                {
                    // Ищем товар в базе данных
                    var product = await _context.Products.FindAsync(cartItem.ProductId);
                    if (product == null)
                    {
                        return NotFound(new { message = $"Товар с ID {cartItem.ProductId} не найден в базе данных." });
                    }

                    // КРИТИЧЕСКАЯ ПРОВЕРКА: Проверяем остатки на складе
                    if (product.StockQuantity < cartItem.Quantity)
                    {
                        return BadRequest(new
                        {
                            message = $"Недостаточно товара '{product.Name}' на складе. Доступно: {product.StockQuantity} шт., запрошено: {cartItem.Quantity} шт."
                        });
                    }

                    // СПИСАНИЕ СО СКЛАДА: Уменьшаем количество доступного товара
                    product.StockQuantity -= cartItem.Quantity;

                    // Считаем стоимость этой позиции и прибавляем к общему чеку
                    decimal itemCost = product.Price * cartItem.Quantity;
                    calculatedTotalPrice += itemCost;

                    // Создаем позицию заказа
                    var orderItem = new OrderItem
                    {
                        ProductId = product.Id,
                        Quantity = cartItem.Quantity,
                        PriceAtPurchase = product.Price 
                    };

                    if (order.OrderItems == null)
                    {
                        order.OrderItems = new List<OrderItem>();
                    }

                    // Добавляем позицию в коллекцию заказа
                    order.OrderItems.Add(orderItem);
                }

                // Записываем финальную высчитанную сумму заказа
                order.TotalPrice = calculatedTotalPrice;

                // 3. Сохраняем заказ в контекст (EF Core сам добавит и Order, и все вложенные OrderItems)
                _context.Orders.Add(order);
                await _context.SaveChangesAsync();

                // Если всё прошло успешно — фиксируем транзакцию в PostgreSQL
                await transaction.CommitAsync();

                return Ok(new
                {
                    message = "Заказ успешно оформлен!",
                    orderId = order.Id,
                    totalPrice = order.TotalPrice
                });
            }
            catch (Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { message = "Ошибка при оформлении заказа на сервере.", error = ex.Message });
            }
        }
    }
}
