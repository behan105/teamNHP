import React, { useState } from 'react';
import { Form, Input, Button, message, Card, Row, Col } from 'antd';
import { MailOutlined, SendOutlined, GiftOutlined } from '@ant-design/icons';
import { motion } from 'framer-motion';
import { subscribeToNewsletter, sendWelcomeEmail } from '../../../services/emailMarketingService';

const NewsletterSignup = () => {
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    const handleSubmit = async (values) => {
        setLoading(true);
        
        try {
            await subscribeToNewsletter(values.email);
            await sendWelcomeEmail(values.email);
            form.resetFields();
            message.success('Đăng ký nhận tin thành công! Cảm ơn bạn đã quan tâm.');
        } catch (error) {
            message.error(error?.message || 'Có lỗi xảy ra khi đăng ký. Vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
        >
            <Card className="newsletter-card" style={{ 
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: 'none',
                borderRadius: '15px',
                color: 'white'
            }}>
                <Row align="middle" justify="center">
                    <Col xs={24} md={12} style={{ textAlign: 'center' }}>
                        <div style={{ marginBottom: '20px' }}>
                            <MailOutlined style={{ fontSize: '48px', marginBottom: '10px' }} />
                            <h3 style={{ color: 'white', marginBottom: '8px' }}>
                                Đăng Ký Nhận Tin
                            </h3>
                            <p style={{ color: 'rgba(255,255,255,0.8)', marginBottom: '0' }}>
                                Nhận thông tin về sản phẩm mới, khuyến mãi đặc biệt và tin tức thời trang
                            </p>
                        </div>
                    </Col>
                    <Col xs={24} md={12}>
                        <Form onFinish={handleSubmit} layout="inline" form={form}>
                            <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                                <Form.Item
                                    name="email"
                                    rules={[
                                        { required: true, message: 'Vui lòng nhập email!' },
                                        { type: 'email', message: 'Email không hợp lệ!' }
                                    ]}
                                    style={{ flex: 1, marginBottom: 0 }}
                                >
                                    <Input
                                        prefix={<MailOutlined />}
                                        placeholder="Nhập email của bạn"
                                        size="large"
                                        style={{
                                            borderRadius: '25px',
                                            border: 'none'
                                        }}
                                    />
                                </Form.Item>
                                <Form.Item style={{ marginBottom: 0 }}>
                                    <Button
                                        type="primary"
                                        htmlType="submit"
                                        loading={loading}
                                        icon={<SendOutlined />}
                                        size="large"
                                        style={{
                                            borderRadius: '25px',
                                            height: '40px',
                                            background: 'rgba(255,255,255,0.2)',
                                            border: '1px solid rgba(255,255,255,0.3)',
                                            color: 'white'
                                        }}
                                    >
                                        Đăng Ký
                                    </Button>
                                </Form.Item>
                            </div>
                        </Form>
                        
                        <div style={{ 
                            marginTop: '15px', 
                            fontSize: '12px', 
                            color: 'rgba(255,255,255,0.7)',
                            textAlign: 'center'
                        }}>
                            <GiftOutlined style={{ marginRight: '5px' }} />
                            Nhận ngay mã giảm giá 10% cho đơn hàng đầu tiên!
                        </div>
                    </Col>
                </Row>
            </Card>
        </motion.div>
    );
};

export default NewsletterSignup;

