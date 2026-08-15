// Dùng dấu phẩy (,) ngăn cách hàng nghìn thay vì dấu chấm mặc định của locale vi-VN,
// VD: 150000 -> "150,000 ₫" (thay vì "150.000 ₫").
export const VND = {
    format: (value) => `${Math.round(Number(value) || 0).toLocaleString("en-US")} ₫`,
};
