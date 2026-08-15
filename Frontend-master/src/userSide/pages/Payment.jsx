import { Modal } from "antd";
import { useEffect, useState } from "react";
import { createOrderService } from "../../services/orderServices";
import { toast } from "react-toastify";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { getAllCartItemApi } from "../../redux/slices/cartSlice";
import { getAllOrderApi } from "../../redux/slices/orderSlice";
import { getOrderNotPayment } from "../../services/cartServices";
import PaymentGateway from "../components/Payment/PaymentGateway";

const Payment = ({ open, onSetOpen }) => {
    const [totalAmount, setTotalAmount] = useState(0);
    const [orderId, setOrderId] = useState(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    
    const onSuccess = async (paymentData) => {
        try {
            const transportType = paymentData.transportMethod ? 1 : 0;

            const result = await createOrderService(transportType, paymentData.paymentMethod);
            
            if (result.status === 200) {
                toast.success("Đặt hàng thành công!");
                dispatch(getAllCartItemApi());
                dispatch(getAllOrderApi());
                onSetOpen();
                navigate("/order");
            } else {
                toast.error("Đặt hàng thất bại!");
            }
        } catch (error) {
            toast.error("Có lỗi xảy ra khi đặt hàng!");
            console.error('Order creation error:', error);
        }
    };
    
    const onError = (error) => {
        toast.error("Thanh toán thất bại!");
        console.error('Payment error:', error);
    };
    
    const onCancel = () => {
        onSetOpen();
    };
    
    const handleGetData = async () => {
        try {
            const result = await getOrderNotPayment();
            if (result.status === 200) {
                setTotalAmount(result.total);
                setOrderId(result.data?.id);
            }
        } catch (error) {
            console.error('Error fetching order data:', error);
        }
    };
    
    useEffect(() => {
        if (open) {
            handleGetData();
        }
    }, [open]);
    return (
        <Modal
            title="THANH TOÁN HOÁ ĐƠN"
            open={open}
            onCancel={onCancel}
            width={800}
            footer={null}
        >
            <PaymentGateway
                amount={totalAmount}
                idOrder={orderId}
                onSuccess={onSuccess}
                onError={onError}
                onCancel={onCancel}
            />
        </Modal>
    );
};
export default Payment;
