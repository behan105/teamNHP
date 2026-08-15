import React, { useState } from 'react';
import { Card, Radio, Button, Row, Col, message, Alert, Modal } from 'antd';
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js';
import { CreditCardOutlined, WalletOutlined, BankOutlined, InfoCircleOutlined } from '@ant-design/icons';
import PAYMENT_CONFIG from '../../../config/paymentConfig';
import { VND } from '../../../utils/convertVND';
import {
    createVnPayPaymentService,
    createPayPalOrderService,
    capturePayPalOrderService,
} from '../../../services/paymentServices';

// PayPal configuration
const paypalOptions = {
    clientId: PAYMENT_CONFIG.PAYPAL.clientId,
    currency: PAYMENT_CONFIG.PAYPAL.currency,
    intent: PAYMENT_CONFIG.PAYPAL.intent
};

// PayPal Payment Component
const PayPalPayment = ({ amount, idOrder, onSuccess, onError, depositRate }) => {
    const [loading, setLoading] = useState(false);

    const handleCreateOrder = async () => {
        setLoading(true);
        const amountUsd = Number((amount / PAYMENT_CONFIG.EXCHANGE_RATE).toFixed(2));
        const result = await createPayPalOrderService(idOrder, amountUsd);
        if (result.status !== 200) {
            message.error(result.message || 'Tạo đơn PayPal thất bại!');
            throw new Error(result.message || 'Create PayPal order failed');
        }
        return result.orderId;
    };

    const handleApprove = async (data) => {
        const result = await capturePayPalOrderService(data.orderID);
        setLoading(false);
        if (result.status === 200 && result.captureStatus === 'COMPLETED') {
            message.success(`Thanh toán PayPal thành công (${Math.round((depositRate || 0) * 100)}% giá trị đơn).`);
            onSuccess({ paidAmount: amount, depositRate, processor: 'paypal' });
        } else {
            message.error(result.message || 'Payment failed');
            onError(result);
        }
    };

    const handleError = (error) => {
        setLoading(false);
        message.error('Payment failed');
        onError(error);
    };

    if (!idOrder) {
        return <Alert type="info" showIcon message="Đang tải thông tin đơn hàng..." />;
    }

    return (
        <PayPalScriptProvider options={paypalOptions}>
            <PayPalButtons
                createOrder={handleCreateOrder}
                onApprove={handleApprove}
                onError={handleError}
                style={{
                    layout: 'vertical',
                    color: 'blue',
                    shape: 'rect',
                    label: 'paypal'
                }}
            />
        </PayPalScriptProvider>
    );
};

// Domestic Payment Component (VNPay)
const DomesticPayment = ({ amount, idOrder, depositRate, onError, transportMethod }) => {
    const [processingGateway, setProcessingGateway] = useState('');
    const depositPercent = Math.round((depositRate || 0) * 100);

    const handleVnPay = async () => {
        if (!idOrder) {
            message.error('Không xác định được đơn hàng để thanh toán!');
            return;
        }
        setProcessingGateway('VNPAY');
        try {
            const result = await createVnPayPaymentService(idOrder, amount);
            if (result.status === 200 && result.paymentUrl) {
                message.info('Đang chuyển hướng tới VNPay...');
                // Lưu lại hình thức vận chuyển vì trang sẽ bị redirect toàn bộ sang VNPay,
                // mất hết state của modal thanh toán. VnpayReturn sẽ đọc lại giá trị này.
                localStorage.setItem('vnpay_transportMethod', transportMethod ? '1' : '0');
                window.location.href = result.paymentUrl;
            } else {
                setProcessingGateway('');
                message.error(result.message || 'Tạo link thanh toán VNPay thất bại!');
                onError(result);
            }
        } catch (error) {
            setProcessingGateway('');
            message.error('Có lỗi xảy ra khi kết nối VNPay!');
            onError(error);
        }
    };

    return (
        <div>
            <Row gutter={16}>
                <Col span={12}>
                    <Card
                        hoverable
                        className="payment-method-card"
                        onClick={handleVnPay}
                        style={{
                            borderColor: processingGateway === 'VNPAY' ? '#52c41a' : undefined
                        }}
                    >
                        <div style={{ textAlign: 'center' }}>
                            <BankOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
                            <p style={{ marginTop: 8, marginBottom: 0 }}>VNPay</p>
                            <small style={{ color: '#888' }}>
                                Thu {depositPercent}% = {VND.format(amount)}
                            </small>
                        </div>
                    </Card>
                </Col>
            </Row>

            {processingGateway && (
                <div style={{ textAlign: 'center', marginTop: 16 }}>
                    <Button type="primary" loading>
                        Đang chuyển hướng tới {PAYMENT_CONFIG.DOMESTIC[processingGateway]?.name}...
                    </Button>
                </div>
            )}
        </div>
    );
};

// Chính sách đổi/trả hàng - khách phải đọc và đồng ý trước khi thanh toán online
const ExchangePolicyModal = ({ open, onAccept, onCancel }) => (
    <Modal
        title="Chính sách đổi trả"
        open={open}
        onOk={onAccept}
        onCancel={onCancel}
        okText="Đã đọc, đồng ý và tiếp tục"
        cancelText="Hủy"
        maskClosable={false}
    >
        <ul style={{ paddingLeft: 20, marginBottom: 12 }}>
            <li>
                Đổi size/mẫu trong 3 ngày kể từ khi nhận hàng, sản phẩm còn tag, chưa qua sử dụng.
                Bạn thanh toán phí ship cố định 45.000đ.
            </li>
            <li>
                Không nhận trả hàng, chỉ đổi sang sản phẩm giá bằng hoặc cao hơn (không hoàn tiền
                chênh lệch nếu thấp hơn).
            </li>
            <li>Hỗ trợ đổi miễn phí nếu sản phẩm lỗi, sai mô tả.</li>
        </ul>
        <Alert
            type="warning"
            showIcon
            message="Lưu ý"
            description="Đổi hàng quá thời gian quy định (không báo trước), bạn chịu phí ship đổi 2 chiều 45.000đ giúp shop ạ."
        />
    </Modal>
);

const INTERNATIONAL_METHODS = ['paypal'];
const getDepositRateByMethod = (method) => {
    if (INTERNATIONAL_METHODS.includes(method)) {
        return PAYMENT_CONFIG.DEPOSIT?.INTERNATIONAL_RATE || 0.1;
    }
    if (method === 'domestic') {
        return PAYMENT_CONFIG.DEPOSIT?.DOMESTIC_RATE || 0.1;
    }
    return 0;
};

// Main Payment Gateway Component
const PaymentGateway = ({ amount, idOrder, onSuccess, onError, onCancel }) => {
    const [paymentMethod, setPaymentMethod] = useState('paypal');
    const [transportMethod, setTransportMethod] = useState(true);
    const [acceptedMethods, setAcceptedMethods] = useState({});
    const [policyModalOpen, setPolicyModalOpen] = useState(false);
    const productTotal = Number(amount) || 0;
    const shippingFee = transportMethod && productTotal > 0 ? PAYMENT_CONFIG.FAST_SHIPPING_FEE : 0;
    const orderTotal = productTotal + shippingFee;
    const activeDepositRate = getDepositRateByMethod(paymentMethod);
    const isFullPayment = activeDepositRate >= 1 && orderTotal > 0;
    const shouldShowDeposit = activeDepositRate > 0 && activeDepositRate < 1 && orderTotal > 0;
    const depositAmount = shouldShowDeposit ? Math.round(orderTotal * activeDepositRate) : 0;
    const remainingAmount = shouldShowDeposit ? Math.max(orderTotal - depositAmount, 0) : 0;
    const amountToCharge = isFullPayment ? orderTotal : (shouldShowDeposit ? depositAmount : orderTotal);
    const depositPercentLabel = Math.round(activeDepositRate * 100);

    const handlePaymentSuccess = (paymentData = {}) => {
        const { method, ...restPaymentData } = paymentData;
        const resolvedMethod = method || paymentMethod;
        const rateForMethod = getDepositRateByMethod(resolvedMethod);
        const defaultPaidAmount = rateForMethod > 0 ? Math.round(orderTotal * rateForMethod) : 0;
        const paidAmount = typeof paymentData.paidAmount === 'number'
            ? paymentData.paidAmount
            : defaultPaidAmount;
        const restAmount = rateForMethod > 0 ? Math.max(orderTotal - paidAmount, 0) : 0;

        onSuccess({
            paymentMethod: resolvedMethod,
            transportMethod,
            orderTotal,
            depositRate: rateForMethod,
            onlinePaidAmount: paidAmount,
            remainingAmount: restAmount,
            ...restPaymentData
        });
    };

    const handlePaymentError = (error) => {
        onError(error);
    };

    const handlePaymentMethodChange = (e) => {
        const value = e.target.value;
        setPaymentMethod(value);
        if (!acceptedMethods[value]) {
            setPolicyModalOpen(true);
        }
    };

    const handleAcceptPolicy = () => {
        setAcceptedMethods((prev) => ({ ...prev, [paymentMethod]: true }));
        setPolicyModalOpen(false);
    };

    return (
        <div>
            <Card title="HÌNH THỨC VẬN CHUYỂN" style={{ marginBottom: 16 }}>
                <Radio.Group 
                    onChange={(e) => setTransportMethod(e.target.value)} 
                    value={transportMethod}
                >
                    <Radio value={true}>
                        <strong>Chuyển phát nhanh +30.000đ</strong>
                        <p style={{ marginBottom: "10px", color: '#666' }}>
                            Chúng tôi sẽ liên hệ bạn sớm nhất trong thời gian có thể. 
                            Đơn hàng của bạn sẽ được vận chuyển trong thời gian 2-3 ngày làm việc.
                        </p>
                    </Radio>
                    <Radio value={false}>
                        <strong>Giao hàng miễn phí</strong>
                        <p style={{ color: '#666' }}>
                            Thời gian giao hàng 5-7 ngày làm việc.
                        </p>
                    </Radio>
                </Radio.Group>
            </Card>

            <Card title="HÌNH THỨC THANH TOÁN" style={{ marginBottom: 16 }}>
                <Radio.Group
                    onChange={handlePaymentMethodChange}
                    value={paymentMethod}
                >
                    <Radio value="paypal" style={{ marginBottom: "10px" }}>
                        <CreditCardOutlined style={{ marginRight: 8 }} />
                        PayPal (Quốc tế)
                    </Radio>
                    <Radio value="domestic">
                        <WalletOutlined style={{ marginRight: 8 }} />
                        VNPay
                    </Radio>
                </Radio.Group>
            </Card>

            <Card title="THANH TOÁN" style={{ marginBottom: 16 }}>
                {orderTotal <= 0 ? (
                    <Alert
                        type="warning"
                        showIcon
                        message="Chưa có đơn hàng chờ thanh toán"
                        description="Hãy thêm sản phẩm vào giỏ hoặc hoàn tất bước đặt hàng trước."
                    />
                ) : (
                    <>
                        <div style={{ marginBottom: 16 }}>
                            <p style={{ marginBottom: 4 }}>
                                <strong>Giá trị sản phẩm:</strong> {VND.format(productTotal)}
                            </p>
                            {shippingFee > 0 && (
                                <p style={{ marginBottom: 4 }}>
                                    <strong>Phí vận chuyển:</strong> {VND.format(shippingFee)}
                                </p>
                            )}
                            <p style={{ marginBottom: 4 }}>
                                <strong>Tổng thanh toán:</strong> {VND.format(orderTotal)}
                            </p>
                            {isFullPayment && (
                                <p style={{ marginBottom: 4 }}>
                                    <strong>Thanh toán trực tuyến (100%):</strong> {VND.format(orderTotal)}
                                </p>
                            )}
                            {shouldShowDeposit && (
                                <>
                                    <p style={{ marginBottom: 4 }}>
                                        <strong>Thanh toán trực tuyến ({depositPercentLabel}%):</strong> {VND.format(depositAmount)}
                                    </p>
                                    <p style={{ marginBottom: 4 }}>
                                        <strong>Thanh toán khi nhận hàng:</strong> {VND.format(remainingAmount)}
                                    </p>
                                    <Alert
                                        type="info"
                                        showIcon
                                        icon={<InfoCircleOutlined />}
                                        message="Chính sách đặt cọc"
                                        description={`Bạn chỉ cần thanh toán trước ${depositPercentLabel}% giá trị đơn (${VND.format(depositAmount)}). Số còn lại sẽ được thu khi giao hàng.`}
                                        style={{ marginTop: 8 }}
                                    />
                                </>
                            )}
                        </div>

                        {paymentMethod === 'paypal' && (
                            acceptedMethods.paypal ? (
                                <PayPalPayment
                                    amount={amountToCharge}
                                    idOrder={idOrder}
                                    onSuccess={handlePaymentSuccess}
                                    onError={handlePaymentError}
                                    depositRate={activeDepositRate}
                                />
                            ) : (
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ color: '#666', marginBottom: 12 }}>
                                        Vui lòng đọc và đồng ý chính sách đổi trả trước khi thanh toán.
                                    </p>
                                    <Button type="primary" onClick={() => setPolicyModalOpen(true)}>
                                        Xem chính sách đổi trả
                                    </Button>
                                </div>
                            )
                        )}

                        {paymentMethod === 'domestic' && (
                            acceptedMethods.domestic ? (
                                <DomesticPayment
                                    amount={amountToCharge}
                                    idOrder={idOrder}
                                    onError={handlePaymentError}
                                    depositRate={activeDepositRate}
                                    transportMethod={transportMethod}
                                />
                            ) : (
                                <div style={{ textAlign: 'center' }}>
                                    <p style={{ color: '#666', marginBottom: 12 }}>
                                        Vui lòng đọc và đồng ý chính sách đổi trả trước khi thanh toán.
                                    </p>
                                    <Button type="primary" onClick={() => setPolicyModalOpen(true)}>
                                        Xem chính sách đổi trả
                                    </Button>
                                </div>
                            )
                        )}
                    </>
                )}
            </Card>

            <Row gutter={16}>
                <Col span={24}>
                    <Button block onClick={onCancel}>
                        HỦY
                    </Button>
                </Col>
            </Row>

            <ExchangePolicyModal
                open={policyModalOpen}
                onAccept={handleAcceptPolicy}
                onCancel={() => setPolicyModalOpen(false)}
            />
        </div>
    );
};

export default PaymentGateway;

