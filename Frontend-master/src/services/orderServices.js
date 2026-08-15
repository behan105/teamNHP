import requestApi from "../utils/requestApi";

const user = JSON.parse(localStorage.getItem("user"));

// Đặt đơn hàng thật (chuyển từ giỏ hàng sang trạng thái "Chờ xác nhận").
// transportType: 1 = chuyển phát nhanh, 0 = miễn phí. paymentMethod: "cod" | "paypal" | "vnpay".
export const createOrderService = async (transportType, paymentMethod = "") => {
    try {
        const respone = await requestApi({
            method: "get",
            url: `order/confirm?idUser=${user.id}&type=${transportType}&paymentMethod=${encodeURIComponent(paymentMethod)}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const getOrderInfoService = async (idOrder) => {
    try {
        const respone = await requestApi({
            method: "get",
            url: `order/info?idOrder=${idOrder}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const cancelOrderService = async (idOrder) => {
    try {
        const respone = await requestApi({
            method: "put",
            url: `order/cancel?idOrder=${idOrder}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const confirmReceivedService = async (idOrder) => {
    try {
        const respone = await requestApi({
            method: "put",
            url: `order/confirm-received?idOrder=${idOrder}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const adminCancelOrderService = async (idOrder) => {
    try {
        const respone = await requestApi({
            method: "put",
            url: `order/admin-cancel?idOrder=${idOrder}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const getAllOrderAnUserService = async (id) => {
    try {
        const respone = await requestApi({
            method: "get",
            url: `order/getAllOrder?idUser=${id}`
        });
        return respone;
    } catch (error) {
        return error;
    }
};
export const deleteOrder = async (id) => {
    try {
        const respone = await requestApi({
            method: "delete",
            url: `order/delete`,
            data: JSON.stringify(id),
            headers: {
                "Content-Type": "application/json",
            },
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};
export const getDetailsOrderService = async (dataOrderDetail) => {
    try {
        const respone = await requestApi({
            method: "get",
            url: `order/detail/getAllByOrder?idOrder=${dataOrderDetail}`
        });
        return respone.data;
    } catch (error) {
        return error;
    }
};

export const getAllOrderService = () => {
    return requestApi({
        method: "get",
        url: `order/all`
    });
};


export const getAllDoanhThu = () => {
    return requestApi({
        method: "get",
        url: `thongke/doanhthu`
    });
};

export const getDoanhThuThangService = () => {
    return requestApi({
        method: "get",
        url: `thongke/doanhthu-thang`
    });
};

export const getDoanhThuNamService = () => {
    return requestApi({
        method: "get",
        url: `thongke/doanhthu-nam`
    });
};

export const getDoanhThuNgayService = (soNgay) => {
    return requestApi({
        method: "get",
        url: `thongke/doanhthu-ngay?soNgay=${soNgay}`
    });
};

export const getDoanhThuKhoangService = (tuNgay, denNgay) => {
    return requestApi({
        method: "get",
        url: `thongke/doanhthu-khoang?tuNgay=${tuNgay}&denNgay=${denNgay}`
    });
};

export const getStatsOverviewService = (tuNgay, denNgay) => {
    const query = tuNgay && denNgay ? `?tuNgay=${tuNgay}&denNgay=${denNgay}` : "";
    return requestApi({
        method: "get",
        url: `thongke/overview${query}`
    });
};
