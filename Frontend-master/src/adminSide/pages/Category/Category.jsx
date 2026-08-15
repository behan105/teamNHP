import React, { useMemo, useState } from "react";
import { Input, Table } from "antd";
import { useSelector, useDispatch } from "react-redux";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteCategoryServices } from "../../../services/categoryServices";
import { getAllCategoryApi } from "../../../redux/slices/categorySlice";
import "../../assets/admin.css";
const { Search } = Input;
export default function Category() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const categories = useSelector((state) => state.category.categories);
    const [query, setQuery] = useState("");
    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return categories;
        return categories.filter(c => (c.name || "").toLowerCase().includes(q) || (c.slug || "").toLowerCase().includes(q));
    }, [categories, query]);
    const onDelete = async (id) => {
        const result = await deleteCategoryServices(id);
        if (result.status === 200) {
            toast.success("Xóa thành công!");
            await dispatch(getAllCategoryApi());
            navigate("/admin/categories");
        } else {
            toast.error("Xóa thất bại!");
        }
    };
    const columns = [
        {
            title: "ID",
            dataIndex: "id",
            key: "id",
            width: 90,
        },
        {
            title: "Tên loại sản phẩm",
            key: "name",
            dataIndex: "name",
            sorter: (a,b) => (a.name||"").localeCompare(b.name||""),
        },
        {
            title: "Hastag",
            dataIndex: "slug",
            key: "slug",
            render: (value) => <span style={{ color: '#6b7280' }}>#{value}</span>
        },
        {
            title: "Hành động",
            key: "action",
            render: (_, record) => (
                <>
                    <Button
                        variant="contained"
                        color="warning"
                        sx={{ marginLeft: "4px" }}
                        onClick={() => {
                            navigate(`/admin/category/edit/${record.id}`, {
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
    const rows = filtered.length > 0 ? filtered : [];

    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1 className="admin-title">Danh sách loại sản phẩm</h1>
                <div className="admin-actions">
                    <Search
                        className="admin-search"
                        placeholder="Tìm theo tên hoặc hashtag..."
                        allowClear
                        onChange={(e) => setQuery(e.target.value)}
                    />
                    <Button
                        color="success"
                        variant="contained"
                        onClick={() => navigate("/admin/category/add")}
                    >
                        Thêm loại sản phẩm
                    </Button>
                </div>
            </div>
            <div className="admin-card">
                <Table 
                    columns={columns} 
                    dataSource={rows}
                    rowKey="id"
                    pagination={{ pageSize: 10, showSizeChanger: true }}
                />
            </div>
        </div>
    );
}
