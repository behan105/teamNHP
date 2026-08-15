
using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Final.Controllers
{
    [ApiController]
    [Route("api/thongke")]

    public class ThongKeController : ControllerBase
    {
        private readonly FinalContext _db;
        public ThongKeController(FinalContext db)
        {
            _db = db;
        }
        // Doanh thu chỉ tính các đơn có PaymentStatus = true (đã thanh toán thật),
        // không tính đơn chưa thanh toán / đã hủy / chờ hoàn tiền.

        [HttpGet("doanhthu")]
        public async Task<ActionResult> DoanhThu()
        {
            // Giữ endpoint cũ để tương thích ngược, dùng chung logic với doanhthu-thang
            return await DoanhThuTheoThang();
        }

        [HttpGet("doanhthu-thang")]
        public async Task<ActionResult> DoanhThuTheoThang()
        {
            var now = DateTime.Now;
            var months = new List<(int Year, int Month)>();
            for (int i = 11; i >= 0; i--)
            {
                var d = now.AddMonths(-i);
                months.Add((d.Year, d.Month));
            }

            var paidOrders = await _db.Orders
                .Where(o => o.PaymentStatus)
                .Select(o => new { o.CreateAt, o.Total })
                .ToListAsync();

            var labels = months.Select(m => $"Th{m.Month:D2}/{m.Year}").ToList();
            var values = months
                .Select(m => paidOrders
                    .Where(o => o.CreateAt.Year == m.Year && o.CreateAt.Month == m.Month)
                    .Sum(o => o.Total ?? 0))
                .ToList();

            return Ok(new
            {
                status = 200,
                message = "Thống kê doanh thu theo tháng thành công!",
                data = new { labels, values }
            });
        }

        [HttpGet("doanhthu-nam")]
        public async Task<ActionResult> DoanhThuTheoNam()
        {
            var paidOrders = await _db.Orders
                .Where(o => o.PaymentStatus)
                .Select(o => new { o.CreateAt, o.Total })
                .ToListAsync();

            var currentYear = DateTime.Now.Year;
            var minYear = paidOrders.Any()
                ? Math.Min(paidOrders.Min(o => o.CreateAt.Year), currentYear)
                : currentYear;

            var years = Enumerable.Range(minYear, currentYear - minYear + 1).ToList();
            var labels = years.Select(y => y.ToString()).ToList();
            var values = years
                .Select(y => paidOrders.Where(o => o.CreateAt.Year == y).Sum(o => o.Total ?? 0))
                .ToList();

            return Ok(new
            {
                status = 200,
                message = "Thống kê doanh thu theo năm thành công!",
                data = new { labels, values }
            });
        }

        [HttpGet("doanhthu-ngay")]
        public async Task<ActionResult> DoanhThuTheoNgay(int soNgay = 30)
        {
            if (soNgay < 1) soNgay = 1;
            if (soNgay > 365) soNgay = 365;

            var today = DateTime.Now.Date;
            var startDate = today.AddDays(-(soNgay - 1));

            var paidOrders = await _db.Orders
                .Where(o => o.PaymentStatus && o.CreateAt.Date >= startDate)
                .Select(o => new { o.CreateAt, o.Total })
                .ToListAsync();

            var days = Enumerable.Range(0, soNgay)
                .Select(i => startDate.AddDays(i))
                .ToList();

            var labels = days.Select(d => d.ToString("dd/MM")).ToList();
            var values = days
                .Select(d => paidOrders.Where(o => o.CreateAt.Date == d).Sum(o => o.Total ?? 0))
                .ToList();

            return Ok(new
            {
                status = 200,
                message = $"Thống kê doanh thu {soNgay} ngày gần nhất thành công!",
                data = new { labels, values }
            });
        }

        // Lọc doanh số theo khoảng ngày tuỳ chọn (VD: tuNgay=2026-07-01&denNgay=2026-07-31).
        // Khoảng <= 31 ngày thì gộp theo ngày, dài hơn thì gộp theo tháng cho biểu đồ đỡ rối.
        [HttpGet("doanhthu-khoang")]
        public async Task<ActionResult> DoanhThuTheoKhoang(DateTime tuNgay, DateTime denNgay)
        {
            var fromDate = tuNgay.Date;
            var toDate = denNgay.Date;
            if (toDate < fromDate)
            {
                return Ok(new { status = 400, message = "Khoảng thời gian không hợp lệ!" });
            }

            var paidOrders = await _db.Orders
                .Where(o => o.PaymentStatus && o.CreateAt.Date >= fromDate && o.CreateAt.Date <= toDate)
                .Select(o => new { o.CreateAt, o.Total })
                .ToListAsync();

            var totalDays = (toDate - fromDate).Days + 1;
            List<string> labels;
            List<decimal> values;

            if (totalDays <= 31)
            {
                var days = Enumerable.Range(0, totalDays).Select(i => fromDate.AddDays(i)).ToList();
                labels = days.Select(d => d.ToString("dd/MM")).ToList();
                values = days
                    .Select(d => paidOrders.Where(o => o.CreateAt.Date == d).Sum(o => o.Total ?? 0))
                    .ToList();
            }
            else
            {
                var months = new List<(int Year, int Month)>();
                var cursor = new DateTime(fromDate.Year, fromDate.Month, 1);
                var end = new DateTime(toDate.Year, toDate.Month, 1);
                while (cursor <= end)
                {
                    months.Add((cursor.Year, cursor.Month));
                    cursor = cursor.AddMonths(1);
                }
                labels = months.Select(m => $"Th{m.Month:D2}/{m.Year}").ToList();
                values = months
                    .Select(m => paidOrders
                        .Where(o => o.CreateAt.Year == m.Year && o.CreateAt.Month == m.Month)
                        .Sum(o => o.Total ?? 0))
                    .ToList();
            }

            return Ok(new
            {
                status = 200,
                message = "Thống kê doanh thu theo khoảng thời gian thành công!",
                data = new { labels, values }
            });
        }

        // Không truyền tuNgay/denNgay -> thống kê toàn bộ (giữ hành vi cũ).
        // Có truyền -> lọc theo CreateAt trong khoảng đã chọn, đồng bộ với biểu đồ doanh thu.
        [HttpGet("overview")]
        public async Task<ActionResult> Overview(DateTime? tuNgay = null, DateTime? denNgay = null)
        {
            DateTime? fromDate = tuNgay?.Date;
            DateTime? toDate = denNgay?.Date;
            if (fromDate.HasValue && toDate.HasValue && toDate < fromDate)
            {
                return Ok(new { status = 400, message = "Khoảng thời gian không hợp lệ!" });
            }

            var totalProducts = await _db.Products
                .CountAsync(p => (!fromDate.HasValue || p.CreateAt.Value.Date >= fromDate)
                               && (!toDate.HasValue || p.CreateAt.Value.Date <= toDate));

            var totalOrders = await _db.Orders
                .CountAsync(o => o.Status >= 1
                               && (!fromDate.HasValue || o.CreateAt.Date >= fromDate)
                               && (!toDate.HasValue || o.CreateAt.Date <= toDate));

            var totalRevenue = await _db.Orders
                .Where(o => o.PaymentStatus
                         && (!fromDate.HasValue || o.CreateAt.Date >= fromDate)
                         && (!toDate.HasValue || o.CreateAt.Date <= toDate))
                .SumAsync(o => o.Total ?? 0);

            var totalUsers = await _db.Users
                .CountAsync(u => (!fromDate.HasValue || u.CreateAt.Value.Date >= fromDate)
                               && (!toDate.HasValue || u.CreateAt.Value.Date <= toDate));

            return Ok(new
            {
                status = 200,
                message = "Lấy dữ liệu tổng quan thành công!",
                data = new
                {
                    totalProducts,
                    totalOrders,
                    totalRevenue,
                    totalUsers
                }
            });
        }
    }
}
