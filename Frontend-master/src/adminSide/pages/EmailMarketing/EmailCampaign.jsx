import React, { useState, useEffect } from 'react';
import { 
    Card, 
    Form, 
    Input, 
    Button, 
    Select, 
    Table, 
    Modal, 
    message, 
    Row, 
    Col, 
    Statistic,
    Tag,
    Space
} from 'antd';
import { 
    MailOutlined, 
    SendOutlined, 
    UserOutlined, 
    EyeOutlined,
    PlusOutlined,
    EditOutlined,
    DeleteOutlined
} from '@ant-design/icons';
import { sendMarketingEmail, getSubscriberList } from '../../../services/emailMarketingService';

const SAMPLE_SUBSCRIBERS = [
    { id: 'demo-1', email: 'khachhang1@giaydep.com', subscribedAt: new Date().toISOString(), status: 'active', source: 'website' },
    { id: 'demo-2', email: 'khachhang2@giaydep.com', subscribedAt: new Date().toISOString(), status: 'active', source: 'landing-page' },
    { id: 'demo-3', email: 'khachhang3@giaydep.com', subscribedAt: new Date().toISOString(), status: 'inactive', source: 'popup' }
];

const SAMPLE_CAMPAIGNS = [
    {
        id: 'cmp-demo-1',
        subject: 'Ưu đãi 10% cho khách hàng thân thiết',
        recipients: 320,
        sentAt: new Date().toISOString(),
        openRate: 28,
        clickRate: 6.5
    }
];

const { TextArea } = Input;
const { Option } = Select;

const EmailCampaign = () => {
    const [loading, setLoading] = useState(false);
    const [subscribers, setSubscribers] = useState([]);
    const [campaigns, setCampaigns] = useState([]);
    const [stats, setStats] = useState({});
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [sampleSending, setSampleSending] = useState(false);
    const [form] = Form.useForm();

    useEffect(() => {
        fetchSubscribers();
        fetchStats();
        setCampaigns(SAMPLE_CAMPAIGNS);
    }, []);

    const fetchSubscribers = async () => {
        try {
            const response = await getSubscriberList();
            const data = Array.isArray(response?.data) && response.data.length > 0 ? response.data : SAMPLE_SUBSCRIBERS;
            setSubscribers(data);
        } catch (error) {
            console.error('Error fetching subscribers:', error);
            setSubscribers(SAMPLE_SUBSCRIBERS);
        }
    };

    const fetchStats = async () => {
        try {
            // Mock stats data - replace with actual API call
            setStats({
                totalSubscribers: 1250,
                openRate: 24.5,
                clickRate: 3.2,
                unsubscribed: 45
            });
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleSendSampleCampaign = async () => {
        setSampleSending(true);
        const campaignPayload = {
            subject: 'Flash Sale - Giảm 10% tất cả sản phẩm cuối tuần này',
            content: '<h1>Giảm 10%</h1><p>Áp dụng cho toàn bộ giày thể thao đến hết Chủ nhật.</p>',
            template: 'promotion',
            targetAudience: 'all',
            scheduledTime: 'immediate'
        };
        try {
            await sendMarketingEmail(campaignPayload);
            message.success('Đã gửi email marketing giảm giá 10% tới toàn bộ danh sách!');
            const newCampaign = {
                id: `cmp-${Date.now()}`,
                subject: campaignPayload.subject,
                recipients: subscribers.length || 300,
                sentAt: new Date().toISOString(),
                openRate: 0,
                clickRate: 0
            };
            setCampaigns(prev => [newCampaign, ...(prev || [])]);
        } catch (error) {
            message.error('Không thể gửi email marketing mẫu.');
            console.error('Sample campaign error:', error);
        } finally {
            setSampleSending(false);
        }
    };

    const handleSendCampaign = async (values) => {
        setLoading(true);
        try {
            await sendMarketingEmail({
                subject: values.subject,
                content: values.content,
                template: values.template,
                targetAudience: values.targetAudience,
                scheduledTime: values.scheduledTime
            });
            
            message.success('Chiến dịch email đã được gửi thành công!');
            setIsModalVisible(false);
            form.resetFields();
            fetchStats();
        } catch (error) {
            message.error('Có lỗi xảy ra khi gửi email!');
            console.error('Send campaign error:', error);
        } finally {
            setLoading(false);
        }
    };

    const subscriberColumns = [
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
            render: (email) => (
                <Space>
                    <UserOutlined />
                    {email}
                </Space>
            ),
        },
        {
            title: 'Ngày đăng ký',
            dataIndex: 'subscribedAt',
            key: 'subscribedAt',
            render: (date) => new Date(date).toLocaleDateString('vi-VN'),
        },
        {
            title: 'Trạng thái',
            dataIndex: 'status',
            key: 'status',
            render: (status) => (
                <Tag color={status === 'active' ? 'green' : 'red'}>
                    {status === 'active' ? 'Hoạt động' : 'Không hoạt động'}
                </Tag>
            ),
        },
        {
            title: 'Nguồn',
            dataIndex: 'source',
            key: 'source',
            render: (source) => (
                <Tag color="blue">{source}</Tag>
            ),
        },
    ];

    const campaignColumns = [
        {
            title: 'Tiêu đề',
            dataIndex: 'subject',
            key: 'subject',
        },
        {
            title: 'Người nhận',
            dataIndex: 'recipients',
            key: 'recipients',
            render: (count) => `${count} người`,
        },
        {
            title: 'Ngày gửi',
            dataIndex: 'sentAt',
            key: 'sentAt',
            render: (date) => new Date(date).toLocaleDateString('vi-VN'),
        },
        {
            title: 'Tỷ lệ mở',
            dataIndex: 'openRate',
            key: 'openRate',
            render: (rate) => `${rate}%`,
        },
        {
            title: 'Tỷ lệ click',
            dataIndex: 'clickRate',
            key: 'clickRate',
            render: (rate) => `${rate}%`,
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_, record) => (
                <Space>
                    <Button type="link" icon={<EyeOutlined />} size="small">
                        Xem
                    </Button>
                    <Button type="link" icon={<EditOutlined />} size="small">
                        Sửa
                    </Button>
                    <Button type="link" danger icon={<DeleteOutlined />} size="small">
                        Xóa
                    </Button>
                </Space>
            ),
        },
    ];

    return (
        <div>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="Tổng người đăng ký"
                            value={stats.totalSubscribers}
                            prefix={<UserOutlined />}
                            valueStyle={{ color: '#3f8600' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="Tỷ lệ mở email"
                            value={stats.openRate}
                            suffix="%"
                            prefix={<EyeOutlined />}
                            valueStyle={{ color: '#1890ff' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="Tỷ lệ click"
                            value={stats.clickRate}
                            suffix="%"
                            prefix={<SendOutlined />}
                            valueStyle={{ color: '#722ed1' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={12} md={6}>
                    <Card>
                        <Statistic
                            title="Đã hủy đăng ký"
                            value={stats.unsubscribed}
                            prefix={<MailOutlined />}
                            valueStyle={{ color: '#cf1322' }}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]}>
                <Col xs={24} lg={16}>
                    <Card 
                        title="Danh sách người đăng ký" 
                        extra={
                            <Space>
                                <Button 
                                    type="default"
                                    icon={<SendOutlined />}
                                    loading={sampleSending}
                                    onClick={handleSendSampleCampaign}
                                >
                                    Gửi ưu đãi 10%
                                </Button>
                                <Button 
                                    type="primary" 
                                    icon={<PlusOutlined />}
                                    onClick={() => setIsModalVisible(true)}
                                >
                                    Tạo chiến dịch
                                </Button>
                            </Space>
                        }
                    >
                        <Table
                            columns={subscriberColumns}
                            dataSource={subscribers}
                            rowKey="id"
                            pagination={{ pageSize: 10 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} lg={8}>
                    <Card title="Chiến dịch gần đây">
                        <Table
                            columns={campaignColumns}
                            dataSource={campaigns}
                            rowKey="id"
                            pagination={{ pageSize: 5 }}
                            size="small"
                        />
                    </Card>
                </Col>
            </Row>

            <Modal
                title="Tạo chiến dịch email marketing"
                open={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={null}
                width={600}
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSendCampaign}
                >
                    <Form.Item
                        name="subject"
                        label="Tiêu đề email"
                        rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}
                    >
                        <Input placeholder="Nhập tiêu đề email..." />
                    </Form.Item>

                    <Form.Item
                        name="template"
                        label="Mẫu email"
                        rules={[{ required: true, message: 'Vui lòng chọn mẫu!' }]}
                    >
                        <Select placeholder="Chọn mẫu email">
                            <Option value="welcome">Chào mừng</Option>
                            <Option value="promotion">Khuyến mãi</Option>
                            <Option value="newsletter">Bản tin</Option>
                            <Option value="product">Sản phẩm mới</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="targetAudience"
                        label="Đối tượng nhận"
                        rules={[{ required: true, message: 'Vui lòng chọn đối tượng!' }]}
                    >
                        <Select placeholder="Chọn đối tượng">
                            <Option value="all">Tất cả người đăng ký</Option>
                            <Option value="new">Người đăng ký mới</Option>
                            <Option value="active">Người hoạt động</Option>
                            <Option value="inactive">Người không hoạt động</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="content"
                        label="Nội dung email"
                        rules={[{ required: true, message: 'Vui lòng nhập nội dung!' }]}
                    >
                        <TextArea 
                            rows={6} 
                            placeholder="Nhập nội dung email..."
                        />
                    </Form.Item>

                    <Form.Item
                        name="scheduledTime"
                        label="Thời gian gửi"
                    >
                        <Select placeholder="Chọn thời gian gửi">
                            <Option value="immediate">Gửi ngay</Option>
                            <Option value="tomorrow">Ngày mai</Option>
                            <Option value="next-week">Tuần sau</Option>
                        </Select>
                    </Form.Item>

                    <Form.Item>
                        <Space>
                            <Button type="primary" htmlType="submit" loading={loading}>
                                Gửi email
                            </Button>
                            <Button onClick={() => setIsModalVisible(false)}>
                                Hủy
                            </Button>
                        </Space>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default EmailCampaign;

