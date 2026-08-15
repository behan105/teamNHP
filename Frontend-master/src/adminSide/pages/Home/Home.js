import { Row, Col, Card, Statistic } from "antd";
import { useState } from "react";
import LineChart from "./LineChart";
import { getStatsOverviewService } from "../../../services/orderServices";
import { VND } from "../../../utils/convertVND";

const Dashboard = () => {
    const [overview, setOverview] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalUsers: 0,
    });

    // Cùng khoảng ngày với biểu đồ doanh thu (LineChart báo lên qua onRangeChange)
    // để 4 ô thống kê và biểu đồ luôn khớp nhau khi admin đổi bộ lọc ngày.
    const handleRangeChange = async (fromDate, toDate) => {
        const respone = await getStatsOverviewService(
            fromDate.format("YYYY-MM-DD"),
            toDate.format("YYYY-MM-DD")
        );
        if (respone.data?.status === 200) {
            setOverview(respone.data.data);
        }
    };

    return (
        <Row gutter={[24, 24]} style={{ justifyContent: "center" }}>
            <Col xs={24} sm={12} md={6} className="mb-24">
                <Card bordered={false} className="criclebox h-full">
                    <Statistic
                        title="Tổng sản phẩm"
                        value={overview.totalProducts}
                        prefix="📦"
                    />
                </Card>
            </Col>
            <Col xs={24} sm={12} md={6} className="mb-24">
                <Card bordered={false} className="criclebox h-full">
                    <Statistic
                        title="Tổng đơn hàng"
                        value={overview.totalOrders}
                        prefix="🧾"
                    />
                </Card>
            </Col>
            <Col xs={24} sm={12} md={6} className="mb-24">
                <Card bordered={false} className="criclebox h-full">
                    <Statistic
                        title="Doanh thu (đã thanh toán)"
                        value={overview.totalRevenue}
                        formatter={(value) => VND.format(value)}
                        prefix="💰"
                    />
                </Card>
            </Col>
            <Col xs={24} sm={12} md={6} className="mb-24">
                <Card bordered={false} className="criclebox h-full">
                    <Statistic
                        title="Tổng người dùng"
                        value={overview.totalUsers}
                        prefix="👤"
                    />
                </Card>
            </Col>
            <Col xs={24} sm={24} md={24} lg={24} xl={24} className="mb-24">
                <Card bordered={false} className="criclebox h-full">
                    <LineChart onRangeChange={handleRangeChange} />
                </Card>
            </Col>
        </Row>
    )
}
export default Dashboard;
