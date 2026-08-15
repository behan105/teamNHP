import React, { useEffect, useState } from "react";
import { Table, Tabs } from "antd";
import Button from "@mui/material/Button";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { deleteUser } from "../../../services/userService";
import { getAllUserService } from "../../../services/userService";
import "../../assets/admin.css";

export default function User() {
    const navigate = useNavigate();

    const [users, setUsers] = useState([]);
    const fetchUser = async () => {
        const result = await getAllUserService();
        if (result.data.status === 200) {
            setUsers(result.data.data);
        }
    };
    useEffect(() => {
        fetchUser();
    }, []);
    const onDelete = async (id) => {
        const result = await deleteUser(id);
        if (result.status === 200) {
            toast.success("Xóa thành công!");
            fetchUser();
        } else {
            toast.error("Xóa thất bại!");
        }
    };
    const columns = [
        {
            title: "Email",
            dataIndex: "email",
            key: "email",
        },
        {
            title: "Tên tài khoản",
            dataIndex: "name",
            key: "name",
        },
        {
            title: "Địa chỉ",
            key: "address",
            dataIndex: "address",
        },
        {
            title: "Vai trò",
            key: "nameRole",
            dataIndex: "nameRole",
        },
        {
            title: "Số điện thoại",
            dataIndex: "phone",
            key: "phone",
        },
        {
            title: "Ngày tạo",
            key: "createAt",
            dataIndex: "createAt",
            render: (value) => {
                var date = new Date(value);
                return <>{date.toLocaleDateString()}</>;
            },
        },

        // {
        //     title: "Hành động",
        //     key: "action",
        //     render: (_, record) => (
        //         <>
        //             <Button
        //                 variant="contained"
        //                 color="error"
        //                 disabled={record.id === currentUser.id ? true : false}
        //                 sx={{ marginLeft: "4px" }}
        //                 onClick={() => onDelete(record.id)}
        //             >
        //                 Xóa
        //             </Button>
        //         </>
        //     ),
        // },
    ];
    const adminUsers = users.filter((user) => user.nameRole === "Admin");
    const customerUsers = users.filter((user) => user.nameRole !== "Admin");

    return (
        <div className="admin-page">
            <div className="admin-header">
                <h1 className="admin-title">Danh sách tài khoản</h1>
                <div className="admin-actions">
                    <Button
                        color="success"
                        variant="contained"
                        onClick={() => {
                            navigate("/admin/users/add");
                        }}
                    >
                        Thêm tài khoản
                    </Button>
                </div>
            </div>
            <div className="admin-card">
                <Tabs
                    items={[
                        {
                            key: "customer",
                            label: `Khách hàng (${customerUsers.length})`,
                            children: (
                                <Table
                                    columns={columns}
                                    dataSource={customerUsers}
                                    rowKey="id"
                                    pagination={{ pageSize: 10, showSizeChanger: true }}
                                />
                            ),
                        },
                        {
                            key: "admin",
                            label: `Admin (${adminUsers.length})`,
                            children: (
                                <Table
                                    columns={columns}
                                    dataSource={adminUsers}
                                    rowKey="id"
                                    pagination={{ pageSize: 10, showSizeChanger: true }}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </div>
    );
}
