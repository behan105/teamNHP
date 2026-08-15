import React, { useEffect, useState } from "react";
import { getDetailsOrderService } from "../../../services/orderServices";
import { useLocation } from "react-router-dom";
import "./order.css";
import { VND } from "../../../utils/convertVND";
import {
    getPaymentMethodLabel,
    getTransportTypeLabel,
    formatOrderNumber,
    renderOrderStatusTag,
    renderPaymentStatusTag,
} from "../../../utils/orderStatus";
import { Table, Card, Row, Col, Tag, Descriptions } from "antd";

export default function OrderDetail() {
    const [orderArray, setOrderArray] = useState([]);
    const { state } = useLocation();
    const order = state;
    const token = JSON.parse(localStorage.getItem("token"));

    useEffect(() => {
        const fetchGetAllOrderAnUserApi = async () => {
            const respone = await getDetailsOrderService(state.id, token);
            setOrderArray(respone.data);
        };
        fetchGetAllOrderAnUserApi();
    }, []);

    const columns = [
        {
            title: "Hình ảnh sản phẩm",
            dataIndex: "pathImg",
            key: "pathImg",
            width: 120,
            render: (text) => (
                <img className="img__product--admin" src={text} alt="product" />
            ),
        },
        {
            title: "Tên sản phẩm",
            dataIndex: "name",
            key: "name",
            width: 200,
        },
        {
            title: "Giá sản phẩm",
            key: "price",
            width: 150,
            render: (text) => {
                return <strong>{VND.format(text.price)}</strong>;
            },
        },
        {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            width: 100,
            render: (quantity) => (
                <Tag color="blue">{quantity}</Tag>
            ),
        },
        {
            title: "Chi tiết",
            dataIndex: "detail",
            key: "detail",
            width: 200,
            ellipsis: true,
        },
    ];

    const rows = orderArray.length > 0 ? orderArray : [];

    const converDate = (value) => {
        const date = new Date(value);
        const day = date.toLocaleDateString("vi-VN");
        const time = date.toLocaleTimeString("vi-VN");
        return day + " " + time;
    };

    return (
        <div className="container px-5">
            <h3 className="mb-4">📋 Chi tiết đơn hàng {formatOrderNumber(order.orderNumber)}</h3>
            
            {/* Thông tin tổng quan đơn hàng */}
            <Card title="📊 Thông tin đơn hàng" className="mb-4">
                <Row gutter={16}>
                    <Col span={12}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Mã đơn hàng">
                                <strong>{formatOrderNumber(order.orderNumber)}</strong>
                            </Descriptions.Item>
                            <Descriptions.Item label="Ngày tạo">
                                <Tag color="blue">{converDate(order.createAt)}</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Trạng thái">
                                {renderOrderStatusTag(order.status)}
                            </Descriptions.Item>
                            <Descriptions.Item label="Thanh toán">
                                {renderPaymentStatusTag(order.paymentStatus)}
                            </Descriptions.Item>
                            <Descriptions.Item label="Hình thức thanh toán">
                                {getPaymentMethodLabel(order.paymentMethod)}
                            </Descriptions.Item>
                        </Descriptions>
                    </Col>
                    <Col span={12}>
                        <Descriptions column={1} size="small">
                            <Descriptions.Item label="Tổng tiền">
                                <strong style={{ color: '#1890ff', fontSize: '18px' }}>
                                    {VND.format(order.total)}
                                </strong>
                            </Descriptions.Item>
                            <Descriptions.Item label="Số sản phẩm">
                                <Tag color="green">{orderArray.length} sản phẩm</Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label="Hình thức vận chuyển">
                                {getTransportTypeLabel(order.transportType)}
                            </Descriptions.Item>
                        </Descriptions>
                    </Col>
                </Row>
            </Card>

            {/* Bảng sản phẩm */}
            <Card title="🛍️ Danh sách sản phẩm" className="mb-4">
                <div style={{ height: "40vh", width: "100%" }}>
                    <Table 
                        columns={columns} 
                        dataSource={rows} 
                        className="order-table"
                        pagination={false}
                        size="small"
                    />
                </div>
            </Card>

            {/* Tổng kết */}
            <Card title="💰 Tổng kết đơn hàng">
                <Row justify="end">
                    <Col span={8}>
                        <div className="info_price--order">
                            <h4>
                                Tổng tiền ({orderArray.length} sản phẩm):{" "}
                                <span style={{ color: '#1890ff' }}>
                                    {VND.format(order.total)}
                                </span>
                            </h4>
                        </div>
                    </Col>
                </Row>
            </Card>
        </div>
    );
}
