using backend.Helpers;
using Microsoft.AspNetCore.Mvc;
using System.Globalization;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace backend.Controllers
{
    [Route("api/payment")]
    [ApiController]
    public class PaymentController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly IHttpClientFactory _httpClientFactory;

        public PaymentController(IConfiguration config, IHttpClientFactory httpClientFactory)
        {
            _config = config;
            _httpClientFactory = httpClientFactory;
        }

        // ===================== VNPAY =====================

        public class VnPayCreateRequest
        {
            public Guid IdOrder { get; set; }
            public decimal Amount { get; set; }
        }

        private string GetClientIpAddress()
        {
            var ip = HttpContext.Connection.RemoteIpAddress;
            if (ip == null)
            {
                return "127.0.0.1";
            }
            if (ip.IsIPv4MappedToIPv6)
            {
                ip = ip.MapToIPv4();
            }
            // VNPay từ chối vnp_IpAddr dạng IPv6 loopback ("::1") khi test ở localhost
            return System.Net.IPAddress.IsLoopback(ip) ? "127.0.0.1" : ip.ToString();
        }

        [HttpPost("vnpay/create-payment")]
        public ActionResult CreateVnPayPayment([FromBody] VnPayCreateRequest request)
        {
            var vnp = _config.GetSection("VnPay");
            var vnpay = new VnPayLibrary();

            vnpay.AddRequestData("vnp_Version", vnp["Version"]!);
            vnpay.AddRequestData("vnp_Command", vnp["Command"]!);
            vnpay.AddRequestData("vnp_TmnCode", vnp["TmnCode"]!);
            vnpay.AddRequestData("vnp_Amount", ((long)(request.Amount * 100)).ToString());
            vnpay.AddRequestData("vnp_CreateDate", DateTime.Now.ToString("yyyyMMddHHmmss"));
            vnpay.AddRequestData("vnp_CurrCode", vnp["CurrCode"]!);
            vnpay.AddRequestData("vnp_IpAddr", GetClientIpAddress());
            vnpay.AddRequestData("vnp_Locale", vnp["Locale"]!);
            vnpay.AddRequestData("vnp_OrderInfo", $"Thanh toan don hang {request.IdOrder}");
            vnpay.AddRequestData("vnp_OrderType", "other");
            vnpay.AddRequestData("vnp_ReturnUrl", vnp["PaymentBackReturnUrl"]!);
            // Dùng chính idOrder (dạng hex không dấu gạch ngang) làm mã giao dịch để tra ngược đơn hàng khi VNPay redirect về
            vnpay.AddRequestData("vnp_TxnRef", request.IdOrder.ToString("N"));
            vnpay.AddRequestData("vnp_ExpireDate", DateTime.Now.AddMinutes(15).ToString("yyyyMMddHHmmss"));

            var paymentUrl = vnpay.CreateRequestUrl(vnp["BaseUrl"]!, vnp["HashSecret"]!);

            return Ok(new
            {
                status = 200,
                message = "Tạo link thanh toán VNPay thành công!",
                paymentUrl
            });
        }

        [HttpGet("vnpay/verify-return")]
        public async Task<ActionResult> VerifyVnPayReturn()
        {
            var vnp = _config.GetSection("VnPay");
            var vnpay = new VnPayLibrary();

            foreach (var (key, value) in Request.Query)
            {
                if (!string.IsNullOrEmpty(key) && key.StartsWith("vnp_")
                    && key != "vnp_SecureHash" && key != "vnp_SecureHashType")
                {
                    vnpay.AddResponseData(key, value.ToString());
                }
            }

            var vnpSecureHash = Request.Query["vnp_SecureHash"].ToString();
            var isValidSignature = !string.IsNullOrEmpty(vnpSecureHash)
                && vnpay.ValidateSignature(vnpSecureHash, vnp["HashSecret"]!);

            if (!isValidSignature)
            {
                return Ok(new { status = 400, message = "Sai chữ ký, dữ liệu không hợp lệ!" });
            }

            var responseCode = vnpay.GetResponseData("vnp_ResponseCode");
            var txnRef = vnpay.GetResponseData("vnp_TxnRef");

            if (!Guid.TryParse(txnRef, out var idOrder))
            {
                return Ok(new { status = 400, message = "Không xác định được đơn hàng!" });
            }

            if (responseCode == "00")
            {
                // Không đổi Status ở đây — để nguyên Status = 0 (giỏ hàng) cho tới khi
                // frontend gọi "order/confirm" ngay sau đó để đặt hàng như luồng bình thường.
                return Ok(new { status = 200, message = "Thanh toán VNPay thành công!", idOrder });
            }

            return Ok(new { status = 400, message = "Thanh toán VNPay thất bại hoặc đã bị huỷ!", responseCode });
        }

        // ===================== PAYPAL =====================

        public class PayPalCreateRequest
        {
            public Guid IdOrder { get; set; }
            public decimal AmountUsd { get; set; }
        }

        private async Task<(bool Success, string? Token, string? ErrorBody)> GetPayPalAccessTokenAsync()
        {
            var clientId = _config["PayPal:ClientId"];
            var secret = _config["PayPal:SecretKey"];
            var baseUrl = _config["PayPal:BaseUrl"];

            var client = _httpClientFactory.CreateClient();
            var authValue = Convert.ToBase64String(Encoding.UTF8.GetBytes($"{clientId}:{secret}"));

            var request = new HttpRequestMessage(HttpMethod.Post, $"{baseUrl}/v1/oauth2/token")
            {
                Content = new FormUrlEncodedContent(new Dictionary<string, string>
                {
                    { "grant_type", "client_credentials" }
                })
            };
            request.Headers.Authorization = new AuthenticationHeaderValue("Basic", authValue);

            var response = await client.SendAsync(request);
            var body = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return (false, null, body);
            }

            using var doc = JsonDocument.Parse(body);
            if (!doc.RootElement.TryGetProperty("access_token", out var tokenProp))
            {
                return (false, null, body);
            }

            return (true, tokenProp.GetString(), null);
        }

        [HttpPost("paypal/create-order")]
        public async Task<ActionResult> CreatePayPalOrder([FromBody] PayPalCreateRequest request)
        {
            var baseUrl = _config["PayPal:BaseUrl"];
            var (tokenOk, accessToken, tokenError) = await GetPayPalAccessTokenAsync();
            if (!tokenOk)
            {
                return Ok(new { status = 400, message = "Không lấy được access token từ PayPal! Kiểm tra lại ClientId/SecretKey.", data = tokenError });
            }

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            var orderPayload = new
            {
                intent = "CAPTURE",
                purchase_units = new[]
                {
                    new
                    {
                        reference_id = request.IdOrder.ToString(),
                        amount = new
                        {
                            currency_code = "USD",
                            value = request.AmountUsd.ToString("F2", CultureInfo.InvariantCulture)
                        }
                    }
                }
            };

            var content = new StringContent(JsonSerializer.Serialize(orderPayload), Encoding.UTF8, "application/json");
            var response = await client.PostAsync($"{baseUrl}/v2/checkout/orders", content);
            var body = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return Ok(new { status = 400, message = "Tạo đơn PayPal thất bại!", data = body });
            }

            using var doc = JsonDocument.Parse(body);
            var orderId = doc.RootElement.GetProperty("id").GetString();

            return Ok(new { status = 200, message = "Tạo đơn PayPal thành công!", orderId });
        }

        [HttpPost("paypal/capture-order/{orderId}")]
        public async Task<ActionResult> CapturePayPalOrder(string orderId)
        {
            var baseUrl = _config["PayPal:BaseUrl"];
            var (tokenOk, accessToken, tokenError) = await GetPayPalAccessTokenAsync();
            if (!tokenOk)
            {
                return Ok(new { status = 400, message = "Không lấy được access token từ PayPal! Kiểm tra lại ClientId/SecretKey.", data = tokenError });
            }

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.PostAsync(
                $"{baseUrl}/v2/checkout/orders/{orderId}/capture",
                new StringContent("{}", Encoding.UTF8, "application/json"));
            var body = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                return Ok(new { status = 400, message = "Xác nhận thanh toán PayPal thất bại!", data = body });
            }

            using var doc = JsonDocument.Parse(body);
            var captureStatus = doc.RootElement.GetProperty("status").GetString();

            // Không đổi Status ở đây — để nguyên Status = 0 (giỏ hàng) cho tới khi
            // frontend gọi "order/confirm" ngay sau đó để đặt hàng như luồng bình thường.
            return Ok(new { status = 200, message = "Xác nhận thanh toán PayPal thành công!", captureStatus });
        }
    }
}
