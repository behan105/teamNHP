import requestApi from "../utils/requestApi";

export const createVnPayPaymentService = async (idOrder, amount) => {
    const respone = await requestApi({
        method: "post",
        url: "payment/vnpay/create-payment",
        headers: { "Content-Type": "application/json" },
        data: JSON.stringify({ idOrder, amount }),
    });
    return respone.data;
};

export const verifyVnPayReturnService = async (queryString) => {
    const respone = await requestApi({
        method: "get",
        url: `payment/vnpay/verify-return${queryString}`,
    });
    return respone.data;
};

export const createPayPalOrderService = async (idOrder, amountUsd) => {
    const respone = await requestApi({
        method: "post",
        url: "payment/paypal/create-order",
        headers: { "Content-Type": "application/json" },
        data: JSON.stringify({ idOrder, amountUsd }),
    });
    return respone.data;
};

export const capturePayPalOrderService = async (orderId) => {
    const respone = await requestApi({
        method: "post",
        url: `payment/paypal/capture-order/${orderId}`,
    });
    return respone.data;
};
