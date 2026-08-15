import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Spin, Result, Button } from "antd";
import { verifyVnPayReturnService } from "../../services/paymentServices";
import { createOrderService } from "../../services/orderServices";
import { getAllCartItemApi } from "../../redux/slices/cartSlice";
import { getAllOrderApi } from "../../redux/slices/orderSlice";
import Helmet from "../components/Helmet/Helmet";

const VnpayReturn = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const [status, setStatus] = useState("loading");
    const [message, setMessage] = useState("");

    useEffect(() => {
        const verify = async () => {
            try {
                const result = await verifyVnPayReturnService(location.search);
                if (result.status !== 200) {
                    setStatus("error");
                    setMessage(result.message || "Thanh toán thất bại!");
                    return;
                }

                // Thanh toán VNPay thành công -> đặt hàng thật (giống luồng PayPal/COD)
                // transportMethod đã được PaymentGateway lưu lại trước khi redirect sang VNPay
                // vì window.location.href làm mất toàn bộ state của modal thanh toán.
                const transportType = localStorage.getItem('vnpay_transportMethod') === '0' ? 0 : 1;
                const orderResult = await createOrderService(transportType, 'vnpay');
                localStorage.removeItem('vnpay_transportMethod');
                if (orderResult.status === 200) {
                    dispatch(getAllCartItemApi());
                    dispatch(getAllOrderApi());
                    setStatus("success");
                    setMessage("Thanh toán VNPay và đặt hàng thành công!");
                } else {
                    setStatus("error");
                    setMessage("Thanh toán VNPay thành công nhưng đặt hàng thất bại. Vui lòng liên hệ hỗ trợ.");
                }
            } catch (error) {
                setStatus("error");
                setMessage("Có lỗi xảy ra khi xác thực thanh toán!");
            }
        };
        verify();
    }, [location.search]);

    return (
        <Helmet title="Kết quả thanh toán VNPay">
            <div style={{ padding: "60px 0" }}>
                {status === "loading" ? (
                    <div style={{ textAlign: "center" }}>
                        <Spin size="large" tip="Đang xác thực thanh toán VNPay..." />
                    </div>
                ) : (
                    <Result
                        status={status === "success" ? "success" : "error"}
                        title={status === "success" ? "Thanh toán VNPay thành công!" : "Thanh toán thất bại"}
                        subTitle={message}
                        extra={[
                            <Button type="primary" key="order" onClick={() => navigate("/don-hang")}>
                                Xem đơn hàng
                            </Button>,
                            <Link to="/san-pham" key="shop">
                                <Button>Tiếp tục mua sắm</Button>
                            </Link>,
                        ]}
                    />
                )}
            </div>
        </Helmet>
    );
};

export default VnpayReturn;
