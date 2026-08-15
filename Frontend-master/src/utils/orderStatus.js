import { Tag } from "antd";

// Mã đơn hàng ngắn gọn hiển thị cho khách (thay vì GUID dài), dựa trên số thứ tự
// tự tăng orderNumber lưu trong DB, VD: orderNumber=45 -> "DH000045".
export const formatOrderNumber = (orderNumber) =>
    orderNumber ? `DH${String(orderNumber).padStart(6, "0")}` : "";

// Tag màu + icon cho trạng thái đơn hàng - dùng chung cho trang chi tiết đơn (admin + user)
export const renderOrderStatusTag = (status) => {
    switch (status) {
        case 1:
            return <Tag color="orange">⏳ Chờ xác nhận</Tag>;
        case 2:
            return <Tag color="blue">📋 Chờ xác nhận</Tag>;
        case 3:
            return <Tag color="purple">🚚 Đã giao hàng</Tag>;
        case 4:
            return <Tag color="red">❌ Đã hủy</Tag>;
        default:
            return <Tag color="default">❓ Không xác định</Tag>;
    }
};

export const renderPaymentStatusTag = (paymentStatus) =>
    paymentStatus ? (
        <Tag color="green">💳 Đã thanh toán</Tag>
    ) : (
        <Tag color="orange">⏳ Chưa thanh toán</Tag>
    );

// Trạng thái xử lý đơn hàng (OrderStatus) - độc lập với phương thức thanh toán
export const getOrderStatusLabel = (status) => {
    switch (status) {
        case 1:
            return "Chờ xác nhận";
        case 2:
            return "Chờ xác nhận";
        case 3:
            return "Đã giao";
        case 4:
            return "Đã hủy";
        default:
            return "Khởi tạo";
    }
};

// Trạng thái thanh toán (PaymentStatus) - tách riêng khỏi OrderStatus.
// Với COD, chuyển thành true khi admin xác nhận đã giao (thu tiền xong).
export const getPaymentStatusLabel = (paymentStatus) =>
    paymentStatus ? "Đã thanh toán" : "Chưa thanh toán";

export const getTransportTypeLabel = (transportType) => {
    if (transportType === true) return "Chuyển phát nhanh";
    if (transportType === false) return "Giao hàng miễn phí";
    return "Không xác định";
};

export const getPaymentMethodLabel = (paymentMethod) => {
    switch (paymentMethod) {
        case "cod":
            return "Thanh toán khi nhận hàng (COD)";
        case "paypal":
            return "PayPal (Quốc tế)";
        case "vnpay":
            return "VNPay";
        default:
            return "Không xác định";
    }
};

// Khách chỉ có thể tự hủy khi đơn còn ở trạng thái "Chờ xác nhận" VÀ chưa thanh toán
// (COD). Đơn đã thanh toán online không cho tự hủy vì chưa có hoàn tiền tự động —
// khách cần liên hệ hỗ trợ để admin xử lý.
export const canCancelOrder = (status, paymentStatus) => status === 1 && !paymentStatus;
