import React, { useState, useEffect } from 'react';
import { Button, Modal, Tabs } from 'antd';
import { 
    MessageOutlined, 
    FacebookOutlined, 
    PhoneOutlined,
    MailOutlined,
    WhatsAppOutlined
} from '@ant-design/icons';
import LIVE_CHAT_CONFIG from '../../config/liveChatConfig';

const { TabPane } = Tabs;

const LiveChatWidget = () => {
    const [isVisible, setIsVisible] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [activeTab, setActiveTab] = useState('subiz');

    // Subiz Chat Widget
    useEffect(() => {
        console.log('Loading Subiz widget...');
        
        // Load Subiz chat widget script
        const script = document.createElement('script');
        script.src = 'https://widget.subiz.com/static/js/app.js';
        script.async = true;
        
        script.onload = () => {
            console.log('Subiz script loaded');
            if (window.Subiz) {
                console.log('Initializing Subiz widget...');
                window.Subiz.init({
                    widgetId: LIVE_CHAT_CONFIG.SUBIZ.widgetId,
                    theme: LIVE_CHAT_CONFIG.SUBIZ.theme,
                    position: LIVE_CHAT_CONFIG.SUBIZ.position,
                    language: LIVE_CHAT_CONFIG.SUBIZ.language
                });
                console.log('Subiz widget initialized');
            } else {
                console.error('Subiz not available on window object');
            }
        };
        
        script.onerror = () => {
            console.error('Failed to load Subiz script');
        };
        
        document.body.appendChild(script);

        return () => {
            // Cleanup
            if (document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, []);

    // Facebook Messenger Chat
    const handleFacebookChat = () => {
        const facebookPageId = LIVE_CHAT_CONFIG.FACEBOOK.pageId;
        window.open(`https://m.me/${facebookPageId}`, '_blank');
    };

    // Zalo Chat
    const handleZaloChat = () => {
        const zaloPhoneNumber = LIVE_CHAT_CONFIG.ZALO.phoneNumber;
        window.open(`https://zalo.me/${zaloPhoneNumber}`, '_blank');
    };

    // WhatsApp Chat
    const handleWhatsAppChat = () => {
        const whatsappNumber = LIVE_CHAT_CONFIG.WHATSAPP.phoneNumber;
        const message = encodeURIComponent(LIVE_CHAT_CONFIG.WHATSAPP.defaultMessage);
        window.open(`https://wa.me/${whatsappNumber}?text=${message}`, '_blank');
    };

    // Phone Call
    const handlePhoneCall = () => {
        const phoneNumber = LIVE_CHAT_CONFIG.CONTACT.phone;
        window.open(`tel:${phoneNumber}`);
    };

    // Email Contact
    const handleEmailContact = () => {
        const email = LIVE_CHAT_CONFIG.CONTACT.email;
        const subject = encodeURIComponent('Hỗ trợ khách hàng');
        const body = encodeURIComponent('Xin chào,\n\nTôi cần hỗ trợ về:');
        window.open(`mailto:${email}?subject=${subject}&body=${body}`);
    };

    const toggleChat = () => {
        setIsVisible(!isVisible);
        setIsMinimized(false);
    };

    const minimizeChat = () => {
        setIsMinimized(true);
        setIsVisible(false);
    };

    const maximizeChat = () => {
        setIsMinimized(false);
        setIsVisible(true);
    };

    return (
        <>
            {/* Chat Button */}
            <div className="live-chat-widget">
                {!isMinimized && (
                    <Button
                        type="primary"
                        shape="circle"
                        size="large"
                        icon={<MessageOutlined />}
                        onClick={toggleChat}
                        className="chat-toggle-btn"
                        style={{
                            position: 'fixed',
                            bottom: '20px',
                            right: '20px',
                            zIndex: 1000,
                            width: '60px',
                            height: '60px',
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            border: 'none',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                            animation: 'pulse 2s infinite'
                        }}
                    />
                )}

                {/* Minimized Chat */}
                {isMinimized && (
                    <div
                        className="minimized-chat"
                        onClick={maximizeChat}
                        style={{
                            position: 'fixed',
                            bottom: '20px',
                            right: '20px',
                            zIndex: 1000,
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            padding: '12px 16px',
                            borderRadius: '25px',
                            cursor: 'pointer',
                            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                        }}
                    >
                        <MessageOutlined />
                        <span>Chat hỗ trợ</span>
                    </div>
                )}

                {/* Chat Modal */}
                <Modal
                    title={
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <MessageOutlined />
                            <span>Hỗ trợ khách hàng</span>
                        </div>
                    }
                    open={isVisible}
                    onCancel={minimizeChat}
                    footer={null}
                    width={400}
                    style={{ top: '50%', transform: 'translateY(-50%)' }}
                    className="live-chat-modal"
                >
                    <Tabs 
                        activeKey={activeTab} 
                        onChange={setActiveTab}
                        centered
                    >
                        <TabPane tab="Chat trực tiếp" key="subiz">
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <p>Chat trực tiếp với nhân viên hỗ trợ</p>
                                <div 
                                    id="subiz-chat-widget"
                                    style={{ 
                                        minHeight: '300px',
                                        border: '1px solid #f0f0f0',
                                        borderRadius: '8px',
                                        padding: '10px',
                                        background: '#fafafa'
                                    }}
                                >
                                    <div style={{ marginBottom: '20px' }}>
                                        <p>🔧 <strong>Hướng dẫn sử dụng:</strong></p>
                                        <ol style={{ textAlign: 'left', display: 'inline-block' }}>
                                            <li>Subiz widget sẽ tự động load</li>
                                            <li>Nếu không thấy, hãy refresh trang</li>
                                            <li>Kiểm tra console để xem log</li>
                                        </ol>
                                    </div>
                                    <div style={{ marginBottom: '20px' }}>
                                        <Button 
                                            type="primary" 
                                            onClick={() => window.location.reload()}
                                        >
                                            🔄 Refresh để tải lại widget
                                        </Button>
                                    </div>
                                    <div 
                                        id="subiz-widget-container"
                                        style={{ 
                                            minHeight: '200px',
                                            border: '2px dashed #ccc',
                                            borderRadius: '8px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            background: '#fff'
                                        }}
                                    >
                                        <div>
                                            <p>📱 Subiz Chat Widget sẽ xuất hiện ở đây</p>
                                            <p style={{ fontSize: '12px', color: '#666' }}>
                                                Widget ID: {LIVE_CHAT_CONFIG.SUBIZ.widgetId}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabPane>

                        <TabPane tab="Facebook" key="facebook">
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <FacebookOutlined style={{ fontSize: '48px', color: '#1877f2', marginBottom: '16px' }} />
                                <h4>Chat qua Facebook Messenger</h4>
                                <p style={{ marginBottom: '20px' }}>
                                    Nhắn tin trực tiếp với chúng tôi qua Facebook Messenger
                                </p>
                                <Button 
                                    type="primary" 
                                    size="large"
                                    icon={<FacebookOutlined />}
                                    onClick={handleFacebookChat}
                                    style={{ background: '#1877f2', border: 'none' }}
                                >
                                    Mở Messenger
                                </Button>
                            </div>
                        </TabPane>

                        <TabPane tab="Zalo" key="zalo">
                            <div style={{ textAlign: 'center', padding: '20px 0' }}>
                                <div style={{ 
                                    fontSize: '48px', 
                                    marginBottom: '16px',
                                    background: '#0068ff',
                                    color: 'white',
                                    width: '60px',
                                    height: '60px',
                                    borderRadius: '50%',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}>
                                    Z
                                </div>
                                <h4>Chat qua Zalo</h4>
                                <p style={{ marginBottom: '20px' }}>
                                    Liên hệ với chúng tôi qua Zalo
                                </p>
                                <Button 
                                    type="primary" 
                                    size="large"
                                    onClick={handleZaloChat}
                                    style={{ background: '#0068ff', border: 'none' }}
                                >
                                    Mở Zalo
                                </Button>
                            </div>
                        </TabPane>

                        <TabPane tab="Khác" key="other">
                            <div style={{ padding: '20px 0' }}>
                                <div style={{ display: 'grid', gap: '12px' }}>
                                    <Button 
                                        size="large"
                                        icon={<WhatsAppOutlined />}
                                        onClick={handleWhatsAppChat}
                                        style={{ background: '#25d366', border: 'none', color: 'white' }}
                                    >
                                        WhatsApp
                                    </Button>
                                    
                                    <Button 
                                        size="large"
                                        icon={<PhoneOutlined />}
                                        onClick={handlePhoneCall}
                                    >
                                        Gọi điện thoại
                                    </Button>
                                    
                                    <Button 
                                        size="large"
                                        icon={<MailOutlined />}
                                        onClick={handleEmailContact}
                                    >
                                        Gửi email
                                    </Button>
                                </div>
                            </div>
                        </TabPane>
                    </Tabs>
                </Modal>
            </div>

            {/* CSS Animation */}
            <style jsx>{`
                @keyframes pulse {
                    0% {
                        box-shadow: 0 0 0 0 rgba(102, 126, 234, 0.7);
                    }
                    70% {
                        box-shadow: 0 0 0 10px rgba(102, 126, 234, 0);
                    }
                    100% {
                        box-shadow: 0 0 0 0 rgba(102, 126, 234, 0);
                    }
                }
                
                .live-chat-modal .ant-modal-header {
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    border-bottom: none;
                }
                
                .live-chat-modal .ant-modal-title {
                    color: white;
                }
                
                .live-chat-modal .ant-modal-close {
                    color: white;
                }
                
                .live-chat-modal .ant-modal-close:hover {
                    color: rgba(255, 255, 255, 0.8);
                }
            `}</style>
        </>
    );
};

export default LiveChatWidget;
