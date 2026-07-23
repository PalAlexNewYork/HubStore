using System;
using System.Collections.Generic;

namespace HubStoryApi.Model
{
    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public DateTime DateTime { get; set; } = DateTime.Now;
        public decimal TotalPrice { get; set; } 
        public string Status {  get; set; } = string.Empty;
        public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();

    }
}
