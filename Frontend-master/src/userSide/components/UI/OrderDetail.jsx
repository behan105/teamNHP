import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    Alert,
    Button,
    Card,
    Col,
    Descriptions,
    message,
    Popconfirm,
    Row,
    Table,
    Tag,
} from "antd";
import {
    getDetailsOrderService,
    getOrderInfoService,
    cancelOrderService,
    confirmReceivedService,
} from "../../../services/orderServices";
import { VND } from "../../../utils/convertVND";
import {
    formatOrderNumber,
    canCancelOrder,
    getTransportTypeLabel,
    getPaymentMethodLabel,
    renderOrderStatusTag,
    renderPaymentStatusTag,
} from "../../../utils/orderStatus";
import PAYMENT_CONFIG from "../../../config/paymentConfig";

export const OrderDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [cartItems, setCartItems] = useState([]);
    const [orderInfo, setOrderInfo] = useState(null);
    const [orderInfoError, setOrderInfoError] = useState("");
    const [cancelling, setCancelling] = useState(false);
    const [confirmingReceived, setConfirmingReceived] = useState(false);

    const fetchOrderInfo = async () => {
        const result = await getOrderInfoService(id);
        if (result.status === 200) {
            setOrderInfo(result.data);
            setOrderInfoError("");
        } else {
            setOrderInfoError(result.message || "Không tải được thông tin đơn hàng!");
        }
    };

    useEffect(() => {
        const fetchGetDetailOrderApi = async () => {
            const respone = await getDetailsOrderService(id);
            setCartItems(respone.data);
        };

        fetchGetDetailOrderApi();
        fetchOrderInfo();
    }, [id]);

    const productSubtotal = cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );
    const shippingFee = orderInfo?.transportType
        ? PAYMENT_CONFIG.FAST_SHIPPING_FEE
        : 0;

    const handleCancelOrder = async () => {
        setCancelling(true);
        const result = await cancelOrderService(id);
        setCancelling(false);
        if (result.status === 200) {
            message.success("Đã hủy đơn hàng thành công!");
            fetchOrderInfo();
        } else {
            message.error(result.message || "Hủy đơn hàng thất bại!");
        }
    };

    const handleConfirmReceived = async () => {
        setConfirmingReceived(true);
        const result = await confirmReceivedService(id);
        setConfirmingReceived(false);
        if (result.status === 200) {
            message.success("Cảm ơn bạn đã xác nhận nhận hàng!");
            fetchOrderInfo();
        } else {
            message.error(result.message || "Xác nhận thất bại!");
        }
    };

    const columns = [
        {
            title: "Hình ảnh",
            dataIndex: "pathImg",
            key: "pathImg",
            width: 90,
            render: (src) => (
                <img
                    src={src}
                    alt="product"
                    style={{ width: 60, height: 60, objectFit: "cover", borderRadius: 6 }}
                />
            ),
        },
        {
            title: "Tên sản phẩm",
            dataIndex: "name",
            key: "name",
            width: 320,
            ellipsis: true,
        },
        {
            title: "Giá",
            dataIndex: "price",
            key: "price",
            width: 140,
            render: (value) => VND.format(value),
        },
        {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            width: 110,
            render: (value) => <Tag color="blue">{value}</Tag>,
        },
        {
            title: "Thành tiền",
            key: "subtotal",
            width: 150,
            render: (_, record) => (
                <strong>{VND.format(record.price * record.quantity)}</strong>
            ),
        },
    ];

    return (
        <div className="container px-3" style={{ paddingTop: 30 }}>
            <h3 className="mb-4">
                📋 Chi tiết đơn hàng{" "}
                {orderInfo && formatOrderNumber(orderInfo.orderNumber)}
            </h3>

            {orderInfoError && (
                <Alert
                    type="error"
                    showIcon
                    message={orderInfoError}
                    style={{ marginBottom: 24 }}
                />
            )}

            {orderInfo && (
                <>
                    <Card title="📊 Thông tin đơn hàng" style={{ marginBottom: 24 }}>
                        <Row gutter={16}>
                            <Col xs={24} md={12}>
                                <Descriptions column={1} size="small">
                                    <Descriptions.Item label="Mã đơn hàng">
                                        <strong>{formatOrderNumber(orderInfo.orderNumber)}</strong>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Ngày tạo">
                                        <Tag color="blue">
                                            {new Date(orderInfo.createAt).toLocaleString("vi-VN")}
                                        </Tag>
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Trạng thái">
                                        {renderOrderStatusTag(orderInfo.status)}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Thanh toán">
                                        {renderPaymentStatusTag(orderInfo.paymentStatus)}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Hình thức thanh toán">
                                        {getPaymentMethodLabel(orderInfo.paymentMethod)}
                                    </Descriptions.Item>
                                </Descriptions>
                            </Col>
                            <Col xs={24} md={12}>
                                <Descriptions column={1} size="small">
                                    <Descriptions.Item label="Người nhận">
                                        {orderInfo.name}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Số điện thoại">
                                        {orderInfo.phone}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Địa chỉ giao hàng">
                                        {orderInfo.address}
                                    </Descriptions.Item>
                                    <Descriptions.Item label="Hình thức vận chuyển">
                                        {getTransportTypeLabel(orderInfo.transportType)}
                                    </Descriptions.Item>
                                </Descriptions>
                            </Col>
                        </Row>

                        {canCancelOrder(orderInfo.status, orderInfo.paymentStatus) && (
                            <Popconfirm
                                title="Bạn có chắc muốn hủy đơn hàng này?"
                                okText="Hủy đơn"
                                cancelText="Không"
                                onConfirm={handleCancelOrder}
                            >
                                <Button danger loading={cancelling} style={{ marginTop: 16 }}>
                                    Hủy đơn hàng
                                </Button>
                            </Popconfirm>
                        )}
                        {orderInfo.status === 2 && (
                            <Popconfirm
                                title="Xác nhận bạn đã nhận được hàng?"
                                description="Sau khi xác nhận, đơn hàng sẽ chuyển sang trạng thái Đã giao."
                                okText="Đã nhận được hàng"
                                cancelText="Chưa"
                                onConfirm={handleConfirmReceived}
                            >
                                <Button
                                    type="primary"
                                    loading={confirmingReceived}
                                    style={{ marginTop: 16 }}
                                >
                                    Đã nhận được hàng
                                </Button>
                            </Popconfirm>
                        )}
                        {orderInfo.status === 1 && orderInfo.paymentStatus && (
                            <Alert
                                type="info"
                                showIcon
                                message="Đơn hàng đã thanh toán online nên không thể tự hủy."
                                description="Vui lòng liên hệ hỗ trợ để được hủy đơn và hoàn tiền."
                                style={{ marginTop: 16 }}
                            />
                        )}
                    </Card>

                    <Card title="🛍️ Danh sách sản phẩm" style={{ marginBottom: 24 }}>
                        <Table
                            columns={columns}
                            dataSource={cartItems}
                            rowKey="id"
                            pagination={false}
                            size="small"
                            tableLayout="fixed"
                            summary={() => (
                                <Table.Summary fixed>
                                    <Table.Summary.Row>
                                        <Table.Summary.Cell index={0} colSpan={4} align="right">
                                            Giá trị sản phẩm:
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={1}>
                                            {VND.format(productSubtotal)}
                                        </Table.Summary.Cell>
                                    </Table.Summary.Row>
                                    {shippingFee > 0 && (
                                        <Table.Summary.Row>
                                            <Table.Summary.Cell index={0} colSpan={4} align="right">
                                                Phí vận chuyển:
                                            </Table.Summary.Cell>
                                            <Table.Summary.Cell index={1}>
                                                {VND.format(shippingFee)}
                                            </Table.Summary.Cell>
                                        </Table.Summary.Row>
                                    )}
                                    <Table.Summary.Row>
                                        <Table.Summary.Cell index={0} colSpan={4} align="right">
                                            <strong>Tổng tiền:</strong>
                                        </Table.Summary.Cell>
                                        <Table.Summary.Cell index={1}>
                                            <strong style={{ color: "#1890ff" }}>
                                                {VND.format(orderInfo.total)}
                                            </strong>
                                        </Table.Summary.Cell>
                                    </Table.Summary.Row>
                                </Table.Summary>
                            )}
                        />
                    </Card>
                </>
            )}

            <Button
                onClick={() => navigate("/don-hang")}
                style={{ marginBottom: 40 }}
            >
                Quay lại danh sách đơn hàng
            </Button>
        </div>
    );
};
