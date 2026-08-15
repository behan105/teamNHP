import React from "react";
import { useDispatch, useSelector } from "react-redux";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";
import { Table, Tabs } from "antd";
import { toast } from "react-toastify";
import { getAllOrderApi } from "../../../redux/slices/orderSlice";
import { getAllProductsApi } from "../../../redux/slices/productSlice";
import { adminCancelOrderService } from "../../../services/orderServices";
import { VND } from "../../../utils/convertVND";
import {
    formatOrderNumber,
    getOrderStatusLabel,
    getPaymentMethodLabel,
    getPaymentStatusLabel,
} from "../../../utils/orderStatus";
import "./order.css";
import "../../assets/admin.css";

// Chờ khách xác nhận -> xanh dương, Đã giao -> xanh lá
const STATUS_CLASS = {
    1: "order-status-pending",
    2: "order-status-delivered",
    3: "order-status-paid",
    4: "order-status-cancelled",
};

export default function OrderList() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { listOrder } = useSelector((state) => state.orderSlice);

    // Admin không tự xác nhận đơn được nữa — đơn tự vào "Chờ khách xác nhận" ngay khi
    // khách thanh toán xong. Admin chỉ có thể hủy (VD hết size/hàng lỗi).
    const onCancel = async (id) => {
        const result = await adminCancelOrderService(id);
        if (result.status === 200) {
            toast.success("Hủy đơn hàng thành công!");
            dispatch(getAllOrderApi());
            dispatch(getAllProductsApi());
        } else {
            toast.error(result.message || "Hủy đơn hàng thất bại!");
        }
    };

    const columns = [
        {
            title: "Mã đơn",
            dataIndex: "orderNumber",
            key: "orderNumber",
            width: 110,
            render: (value) => formatOrderNumber(value),
        },
        {
            title: "Tên khách hàng",
            dataIndex: "name",
            key: "name",
            width: 200,
        },
        {
            title: "Tổng tiền",
            dataIndex: "total",
            key: "total",
            width: 150,
            render: (value) => <strong>{VND.format(value)}</strong>,
        },
        {
            title: "Trạng thái",
            dataIndex: "status",
            key: "status",
            width: 160,
            render: (value) => (
                <span className={`order-status ${STATUS_CLASS[value] || "order-status-pending"}`}>
                    {getOrderStatusLabel(value)}
                </span>
            ),
        },
        {
            title: "Thanh toán",
            key: "payment",
            width: 240,
            render: (_, record) => (
                <span>
                    {getPaymentMethodLabel(record.paymentMethod)} —{" "}
                    <strong>{getPaymentStatusLabel(record.paymentStatus)}</strong>
                </span>
            ),
        },
        {
            title: "Hành động",
            key: "action",
            width: 280,
            render: (_, record) => (
                <div className="action-buttons">
                    {record.status === 2 && (
                        <Button
                            variant="contained"
                            color="error"
                            size="small"
                            onClick={() => onCancel(record.id)}
                        >
                            Hủy đơn
                        </Button>
                    )}
                    <Button
                        variant="contained"
                        color="secondary"
                        size="small"
                        onClick={() => {
                            navigate(`/admin/orders/detail/${record.id}`, {
                                state: record,
                            });
                        }}
                    >
                        Chi tiết
                    </Button>
                </div>
            ),
        },
    ];

    const allOrders = listOrder;
    // "Chờ xác nhận" ở đây là chờ KHÁCH xác nhận đã nhận hàng (status 2 - admin đã duyệt),
    // không phải chờ admin duyệt (status 1) — khách tự bấm "Đã nhận được hàng" hoặc hệ thống
    // tự động chuyển sang "Đã giao" sau 7 ngày nếu khách không thao tác.
    const pendingOrders = listOrder.filter((o) => o.status === 2);
    // "Đã giao" là đơn khách đã bấm xác nhận (hoặc tự động sau 7 ngày) - status 3.
    const deliveredOrders = listOrder.filter((o) => o.status === 3);
    const cancelledOrders = listOrder.filter((o) => o.status === 4);

    const tableProps = {
        columns,
        rowKey: "id",
        pagination: { pageSize: 10, showSizeChanger: true },
    };

    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1 className="admin-title">Danh sách order</h1>
            </div>
            <div className="admin-card">
                <Tabs
                    items={[
                        {
                            key: "all",
                            label: `Tất cả đơn (${allOrders.length})`,
                            children: <Table {...tableProps} dataSource={allOrders} />,
                        },
                        {
                            key: "pending",
                            label: `Chờ khách xác nhận (${pendingOrders.length})`,
                            children: <Table {...tableProps} dataSource={pendingOrders} />,
                        },
                        {
                            key: "delivered",
                            label: `Đã giao (${deliveredOrders.length})`,
                            children: <Table {...tableProps} dataSource={deliveredOrders} />,
                        },
                        {
                            key: "cancelled",
                            label: `Đã hủy (${cancelledOrders.length})`,
                            children: <Table {...tableProps} dataSource={cancelledOrders} />,
                        },
                    ]}
                />
            </div>
        </div>
    );
}
