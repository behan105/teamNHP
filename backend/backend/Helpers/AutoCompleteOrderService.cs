using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Helpers
{
    // Nếu khách không tự bấm "Đã nhận được hàng" trong vòng 7 ngày kể từ lúc admin
    // xác nhận đơn (status = 2), hệ thống tự động chuyển đơn sang "Đã giao" (status = 3)
    // và đánh dấu đã thanh toán (COD coi như đã thu tiền xong).
    public class AutoCompleteOrderService : BackgroundService
    {
        private static readonly TimeSpan CheckInterval = TimeSpan.FromHours(1);
        private const int AutoCompleteAfterDays = 7;

        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<AutoCompleteOrderService> _logger;

        public AutoCompleteOrderService(IServiceScopeFactory scopeFactory, ILogger<AutoCompleteOrderService> logger)
        {
            _scopeFactory = scopeFactory;
            _logger = logger;
        }

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                try
                {
                    await AutoCompleteOrdersAsync(stoppingToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Lỗi khi tự động hoàn thành đơn hàng");
                }

                await Task.Delay(CheckInterval, stoppingToken);
            }
        }

        private async Task AutoCompleteOrdersAsync(CancellationToken stoppingToken)
        {
            using var scope = _scopeFactory.CreateScope();
            var db = scope.ServiceProvider.GetRequiredService<FinalContext>();

            var threshold = DateTime.Now.AddDays(-AutoCompleteAfterDays);
            var overdueOrders = await db.Orders
                .Where(o => o.Status == 2 && o.ConfirmedAt != null && o.ConfirmedAt <= threshold)
                .ToListAsync(stoppingToken);

            foreach (var order in overdueOrders)
            {
                order.Status = 3;
                if (!order.PaymentStatus)
                {
                    order.PaymentStatus = true;
                }
            }

            if (overdueOrders.Count > 0)
            {
                await db.SaveChangesAsync(stoppingToken);
                _logger.LogInformation("Đã tự động hoàn thành {Count} đơn hàng quá 7 ngày không được khách xác nhận", overdueOrders.Count);
            }
        }
    }
}
