using System.Collections.Generic;

namespace HubStoryApi.Model.DTOs
{
    public class OrderCreateDTO
    {
        public int UserId { get; set; }
        public List<CartItemDTO> cartItems { get; set; } = new List<CartItemDTO>();
    }

    public class CartItemDTO 
    {
        public int ProductId { get; set; }
        public int Quantity { get; set; }
    }
}
