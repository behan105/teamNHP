using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

// For more information on enabling Web API for empty projects, visit https://go.microsoft.com/fwlink/?LinkID=397860

namespace backend.Controllers
{
    [Route("api/order")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly FinalContext db;
        public OrderController(FinalContext _db)
        {
            db = _db;
        }
        [HttpGet("all")]
        public async Task<ActionResult<IEnumerable<Order>>> GetAllOrder()
        {
            if (db.Users == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu trống!",
                    status = 404
                });
            }
        var _data = from order in db.Orders
                        join user in db.Users on order.IdUser equals user.Id
                        where order.Status >= 1
                        orderby order.CreateAt descending
                        select new
                        {
                            order.Id,
                            order.OrderNumber,
                            order.IdUser,
                            order.Status,
                            order.PaymentStatus,
                            order.PaymentMethod,
                            order.TransportType,
                            user.Name,
                            order.Total,
                            order.CreateAt,
                        };
            return Ok(new
            {
                message = "Lấy dữ liệu thành công!",
                status = 200,
                data = _data
            }); ;
        }
        [HttpGet]

        public async Task<ActionResult<IEnumerable<Order>>> GetOrder(Guid id)
        {
            if (db.Orders == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu trống!",
                    status = 404
                });
            }
            var _data = await db.Orders.Where(x => x.Id == id).ToListAsync();
            return Ok(new
            {
                message = "Lấy dữ liệu thành công!",
                status = 200,
                data = _data
            }); ;
        }
        [HttpPut("edit")]

        public async Task<ActionResult> Edit([FromBody] Order order)
        {
            var _order = await db.Orders.FindAsync(order.Id);
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            db.Entry(await db.Users.FirstOrDefaultAsync(x => x.Id == _order.Id)).CurrentValues.SetValues(order);
            await db.SaveChangesAsync();
            return Ok(new
            {
                message = "Sửa thành công!",
                status = 200
            });
        }
        [HttpPost("add")]

        public async Task<ActionResult> AddOrder([FromBody] Order order)
        {
            await db.Orders.AddAsync(order);
            await db.SaveChangesAsync();
            var _data = await db.Orders.Where(x => x.Status == 0).Where(x=> x.IdUser == order.IdUser).FirstOrDefaultAsync();
            return Ok(new
            {
                message = "Tạo thành công!",
                status = 200,
                data = _data
            });
        }
        [HttpDelete("delete")]

        public async Task<ActionResult> Delete([FromBody] Guid id)
        {
            if (db.Orders == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu trống!",
                    status = 404
                });
            }
            var _order = await db.Orders.FindAsync(id);
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu trống!",
                    status = 404
                });
            }
            try
            {
                db.Orders.Remove(_order);
                db.SaveChanges();
                return Ok(new
                {
                    message = "Xóa thành công!",
                    status = 200
                });
            }
            catch (Exception e)
            {
                return Ok(new
                {
                    message = "Lỗi rồi!",
                    status = 400,
                    data = e.Message
                });
            }
        }

        [HttpGet("getOrderNotPay")]

        public async Task<ActionResult<Order>> GetOrderNotPayment(Guid idUser)
        {
            decimal amount = 0;
            var _data = await db.Orders.Where(x => x.IdUser == idUser).Where(x => x.Status == 0).FirstOrDefaultAsync();
            if(_data == null)
            {
                return Ok(new
                {
                    message = "Không có order nào hết!",
                    status = 400
                });
            }
            var detail = await db.Detailorders.Where(x => x.IdOrder == _data.Id).ToListAsync();
            if (detail.Count > 0)
            {
                foreach (var item in detail)
                {
                    amount += item.Price * item.Quantity;
                }
            }
            return Ok(new
            {
                message = "Đã có order!",
                status = 200,
                data = _data,
                total = amount
            });
        }
        // Vì chỉ còn thanh toán online (VNPay/PayPal, không còn COD), tiền đã thu ngay khi
        // gọi API này. Đơn hàng vào thẳng trạng thái "Đã xác nhận" (2) - chờ khách xác nhận
        // đã nhận hàng - admin không cần (và không thể) tự tay xác nhận đơn nữa. Tồn kho
        // được trừ ngay tại đây vì đơn coi như đã chắc chắn được xử lý (đã thanh toán).
        [HttpGet("confirm")]

        public async Task<ActionResult> Confirm(Guid idUser, int type, string? paymentMethod = null)
        {
            var _order = await db.Orders.Where(x => x.IdUser == idUser).Where(x => x.Status == 0).FirstOrDefaultAsync();
            decimal amount = 0;
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            var detail = await db.Detailorders.Where(x => x.IdOrder == _order.Id).ToListAsync();
            if (detail.Count > 0)
            {
                foreach(var item in detail)
                {
                    amount += item.Price * item.Quantity;
                }
            }
            // Phí vận chuyển nhanh, khớp với FAST_SHIPPING_FEE ở frontend (paymentConfig.js)
            const decimal fastShippingFee = 30000m;
            if (type == 1)
            {
                amount += fastShippingFee;
            }
            var now = DateTime.Now;
            _order.CreateAt = now;
            _order.ConfirmedAt = now;
            _order.Total = amount;
            _order.Status = 2;
            _order.TransportType = type == 1;
            _order.PaymentMethod = paymentMethod;
            _order.PaymentStatus = paymentMethod == "paypal" || paymentMethod == "vnpay";
            db.Entry(await db.Orders.FirstOrDefaultAsync(x => x.Id == _order.Id)).CurrentValues.SetValues(_order);

            foreach (var item in detail)
            {
                var product = await db.Products.FindAsync(item.IdProduct);
                if (product != null)
                {
                    product.Quantity -= item.Quantity;
                    db.Entry(await db.Products.FirstOrDefaultAsync(x => x.Id == product.Id)).CurrentValues.SetValues(product);
                }
            }

            await db.SaveChangesAsync();
            return Ok(new
            {
                message = "Sửa thành công!",
                status = 200
            });
        }

        [HttpGet("info")]
        public async Task<ActionResult> GetOrderInfo(Guid idOrder)
        {
            var _data = from order in db.Orders
                        join user in db.Users on order.IdUser equals user.Id
                        where order.Id == idOrder
                        select new
                        {
                            order.Id,
                            order.OrderNumber,
                            order.Status,
                            order.Total,
                            order.CreateAt,
                            order.TransportType,
                            order.PaymentMethod,
                            order.PaymentStatus,
                            user.Name,
                            user.Phone,
                            user.Address,
                        };
            var orderInfo = await _data.FirstOrDefaultAsync();
            if (orderInfo == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            return Ok(new
            {
                message = "Lấy dữ liệu thành công!",
                status = 200,
                data = orderInfo
            });
        }

        // Khách chỉ được tự hủy khi đơn còn ở trạng thái "Chờ xác nhận" (1) VÀ
        // chưa thực sự thanh toán (COD). Đơn đã thanh toán online (PaymentStatus = true)
        // không cho tự hủy vì hệ thống chưa tích hợp hoàn tiền tự động — khách cần liên hệ
        // hỗ trợ để admin xử lý hủy + hoàn tiền thủ công qua VNPay/PayPal.
        [HttpPut("cancel")]
        public async Task<ActionResult> CancelOrder(Guid idOrder)
        {
            var _order = await db.Orders.FindAsync(idOrder);
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            if (_order.Status != 1)
            {
                return Ok(new
                {
                    message = "Đơn hàng đã được xác nhận hoặc xử lý, không thể tự hủy!",
                    status = 400
                });
            }
            if (_order.PaymentStatus)
            {
                return Ok(new
                {
                    message = "Đơn hàng đã thanh toán online, vui lòng liên hệ hỗ trợ để được hủy và hoàn tiền!",
                    status = 400
                });
            }
            _order.Status = 4;
            db.Entry(await db.Orders.FirstOrDefaultAsync(x => x.Id == idOrder)).CurrentValues.SetValues(_order);
            await db.SaveChangesAsync();
            return Ok(new
            {
                message = "Hủy đơn hàng thành công!",
                status = 200
            });
        }

        // Khách tự xác nhận đã nhận được hàng khi đơn đang ở trạng thái "Đã xác nhận" (2)
        // -> chuyển sang "Đã giao" (3), COD chưa thanh toán thì coi như đã thu tiền xong.
        // Chỉ cho phép đúng bước chuyển 2 -> 3, không cho khách tự đặt trạng thái tuỳ ý.
        [HttpPut("confirm-received")]
        public async Task<ActionResult> ConfirmReceived(Guid idOrder)
        {
            var _order = await db.Orders.FindAsync(idOrder);
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            if (_order.Status != 2)
            {
                return Ok(new
                {
                    message = "Đơn hàng chưa được xác nhận hoặc đã xử lý xong, không thể thao tác!",
                    status = 400
                });
            }
            _order.Status = 3;
            if (!_order.PaymentStatus)
            {
                _order.PaymentStatus = true;
            }
            db.Entry(await db.Orders.FirstOrDefaultAsync(x => x.Id == idOrder)).CurrentValues.SetValues(_order);
            await db.SaveChangesAsync();
            return Ok(new
            {
                message = "Xác nhận đã nhận hàng thành công!",
                status = 200
            });
        }

        // Admin hủy đơn khi đang "Chờ khách xác nhận" (2) - VD hết size/hàng lỗi.
        // Tồn kho đã bị trừ ngay lúc đặt hàng (Confirm) nên luôn phải hoàn lại ở đây.
        [HttpPut("admin-cancel")]
        public async Task<ActionResult> AdminCancelOrder(Guid idOrder)
        {
            var _order = await db.Orders.FindAsync(idOrder);
            if (_order == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu không tồn tại!",
                    status = 400
                });
            }
            if (_order.Status != 2)
            {
                return Ok(new
                {
                    message = "Đơn hàng đã giao hoặc đã hủy, không thể hủy!",
                    status = 400
                });
            }
            var listProduct = await db.Detailorders.Where(x => x.IdOrder == idOrder).ToListAsync();
            foreach (var item in listProduct)
            {
                var product = await db.Products.FindAsync(item.IdProduct);
                if (product != null)
                {
                    product.Quantity += item.Quantity;
                    db.Entry(await db.Products.FirstOrDefaultAsync(x => x.Id == product.Id)).CurrentValues.SetValues(product);
                }
            }
            _order.Status = 4;
            db.Entry(await db.Orders.FirstOrDefaultAsync(x => x.Id == idOrder)).CurrentValues.SetValues(_order);
            await db.SaveChangesAsync();
            return Ok(new
            {
                message = "Hủy đơn hàng thành công!",
                status = 200
            });
        }
        [HttpGet("getAllOrder")]

        public async Task<ActionResult<IEnumerable<Order>>> GetAllOrderByIdUser(Guid idUser)
        {
            if (db.Users == null)
            {
                return Ok(new
                {
                    message = "Dữ liệu trống!",
                    status = 404
                });
            }
            var _data = await db.Orders.Where(x => x.IdUser == idUser).Where(x => x.Total != 0).OrderByDescending(x => x.CreateAt).ToListAsync();
            return Ok(new
            {
                message = "Lấy dữ liệu thành công!",
                status = 200,
                data = _data
            }); ;
        }
    }
}
