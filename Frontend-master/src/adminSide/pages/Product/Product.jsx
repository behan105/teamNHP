import Button from "@mui/material/Button";
import { Table, Input } from "antd";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getAllProductsApi } from "../../../redux/slices/productSlice";
import { deleteProduct } from "../../../services/productService";
import { VND } from "../../../utils/convertVND";
import "./product.css";
import "../../assets/admin.css";
const { Search } = Input;
export default function Product() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const listProduct = useSelector((state) => state.product.products);
    const [data, setData] = useState(listProduct.length > 0 ? listProduct : []);
    const onDelete = async (id) => {
        const result = await deleteProduct(id);
        if (result.status === 200) {
            toast.success("Xóa thành công!");
            dispatch(getAllProductsApi());
            navigate("/admin/products");
        } else {
            toast.error("Xóa thất bại!");
        }
    };
    useEffect(() => {
        setData(listProduct);
    }, [listProduct]);
    const columns = [
        {
            title: "Hình ảnh",
            dataIndex: "pathImg",
            key: "pathImg",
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
            render: (text) => {
                const hasDiscount = Number(text.discountPercent) > 0 && Number(text.priceSale) > 0;
                return (
                    <>
                        {hasDiscount ? (
                            <div>
                                <span style={{ color: '#e74c3c', fontWeight: 700, marginRight: 8 }}>{VND.format(text.priceSale)}</span>
                                <span style={{ textDecoration: 'line-through', color: '#888' }}>{VND.format(text.price)}</span>
                                <span style={{ marginLeft: 6, color: '#27ae60', fontWeight: 600 }}>-{Number(text.discountPercent)}%</span>
                            </div>
                        ) : (
                            <span>{VND.format(text.price)}</span>
                        )}
                    </>
                );
            },
        },
        {
            title: "Số lượng",
            dataIndex: "quantity",
            key: "quantity",
            sorter: (a, b) => a.quantity - b.quantity,
            defaultSortOrder: 'ascend',
            render: (quantity) => {
                if (quantity <= 0) {
                    return <span className="status-out-of-stock">0 (Hết hàng)</span>;
                } else if (quantity <= 5) {
                    return <span className="status-low-stock">{quantity} (Sắp hết)</span>;
                } else {
                    return <span>{quantity}</span>;
                }
            },
        },
        {
            title: "Trạng thái",
            key: "status",
            render: (_, record) => {
                const quantityNumber = Number(record.quantity) || 0;
                return quantityNumber > 1 ? (
                    <span className="status-in-stock">Còn hàng</span>
                ) : (
                    <span className="status-out-of-stock">Hết hàng</span>
                );
            },
        },

        {
            title: "Hành động",
            key: "action",
            render: (_, record) => (
                <>
                    <Button
                        variant="contained"
                        color="success"
                        sx={{ marginLeft: "4px" }}
                        onClick={() => {
                            navigate(`/admin/product/edit/${record.id}`, {
                                state: { ...record, discountPercent: record.discountPercent || 0 },
                            });
                        }}
                    >
                        Sale
                    </Button>
                    <Button
                        variant="contained"
                        color="warning"
                        sx={{ marginLeft: "4px" }}
                        onClick={() => {
                            navigate(`/admin/product/edit/${record.id}`, {
                                state: record,
                            });
                        }}
                    >
                        Chỉnh sửa
                    </Button>
                    <Button
                        variant="contained"
                        color="error"
                        sx={{ marginLeft: "4px" }}
                        onClick={() => onDelete(record.id)}
                    >
                        Xóa
                    </Button>
                </>
            ),
        },
    ];
    const onFilter = (value) => {
        setData(listProduct.filter((x) => x.name.includes(value)));
    };
    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1 className="admin-title">Danh sách sản phẩm</h1>
                <div className="admin-actions" style={{ flexWrap: "wrap" }}>
                    <Search
                        className="admin-search"
                        placeholder="Nhập sản phẩm bạn muốn tìm..."
                        enterButton
                        onChange={(e) => onFilter(e.target.value)}
                    />
                    <Button
                        variant="outlined"
                        color="warning"
                        onClick={() => {
                            const outOfStock = listProduct.filter(item => item.quantity <= 0);
                            setData(outOfStock.length > 0 ? outOfStock : listProduct);
                        }}
                    >
                        Sản phẩm hết hàng
                    </Button>
                    <Button
                        variant="outlined"
                        color="info"
                        onClick={() => {
                            const lowStock = listProduct.filter(item => item.quantity > 0 && item.quantity <= 5);
                            setData(lowStock.length > 0 ? lowStock : listProduct);
                        }}
                    >
                        Sắp hết hàng
                    </Button>
                    <Button
                        variant="outlined"
                        color="success"
                        onClick={() => setData(listProduct)}
                    >
                        Tất cả sản phẩm
                    </Button>
                    <Button
                        color="success"
                        variant="contained"
                        onClick={() => {
                            navigate("/admin/product/add");
                        }}
                    >
                        Thêm sản phẩm
                    </Button>
                </div>
            </div>

            {/* Thông báo tổng quan về tình trạng hàng tồn kho */}
            {data.filter(item => item.quantity <= 0).length > 0 && (
                <div className="warning-notification" style={{ margin: "0 20px 16px 20px" }}>
                    <strong>⚠️ Cảnh báo:</strong> Có {data.filter(item => item.quantity <= 0).length} sản phẩm đã hết hàng (số lượng = 0)
                </div>
            )}

            {/* Thông báo sản phẩm sắp hết hàng */}
            {data.filter(item => item.quantity > 0 && item.quantity <= 5).length > 0 && (
                <div className="warning-notification" style={{ backgroundColor: '#fff3e0', borderColor: '#ffcc02', color: '#f57c00', margin: "0 20px 16px 20px" }}>
                    <strong>⚠️ Lưu ý:</strong> Có {data.filter(item => item.quantity > 0 && item.quantity <= 5).length} sản phẩm sắp hết hàng (số lượng ≤ 5)
                </div>
            )}

            <div className="admin-card">
                {data.length === 0 ? (
                    <div className="no-products-message">
                        <div className="no-products-icon">📦</div>
                        Không có sản phẩm nào để hiển thị
                    </div>
                ) : (
                    <Table
                        columns={columns}
                        dataSource={data}
                        rowKey="id"
                        pagination={{ pageSize: 10, showSizeChanger: true }}
                    />
                )}
            </div>
        </div>
    );
}
