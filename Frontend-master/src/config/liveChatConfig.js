// Live Chat Configuration

export const LIVE_CHAT_CONFIG = {
    // Subiz Configuration
    SUBIZ: {
        widgetId: 'acslnznwdqtfkkvyalcp_agslnznwdqtffriouf_AKrtslnzpmrxdzwlvqyqcmrbbglvgpiajaztdxcazawckaw',
        theme: 'light',
        position: 'bottom-right',
        language: 'vi',
        settings: {
            showWelcomeMessage: true,
            autoOpen: false,
            soundEnabled: true
        }
    },
    
    // Facebook Messenger Configuration
    FACEBOOK: {
        pageId: process.env.REACT_APP_FACEBOOK_PAGE_ID || 'your-facebook-page-id',
        appId: process.env.REACT_APP_FACEBOOK_APP_ID || 'your-facebook-app-id',
        messengerUrl: 'https://m.me/',
        settings: {
            showDialog: true,
            autoExpand: false
        }
    },
    
    // Zalo Configuration
    ZALO: {
        phoneNumber: process.env.REACT_APP_ZALO_PHONE || '0123456789',
        zaloUrl: 'https://zalo.me/',
        settings: {
            showWelcomeMessage: true
        }
    },
    
    // WhatsApp Configuration
    WHATSAPP: {
        phoneNumber: process.env.REACT_APP_WHATSAPP_NUMBER || '84912345678',
        whatsappUrl: 'https://wa.me/',
        defaultMessage: 'Xin chào! Tôi muốn tìm hiểu về sản phẩm của bạn.',
        settings: {
            showWelcomeMessage: true
        }
    },
    
    // General Chat Settings
    GENERAL: {
        workingHours: {
            start: '08:00',
            end: '22:00',
            timezone: 'Asia/Ho_Chi_Minh'
        },
        offlineMessage: 'Chúng tôi hiện đang offline. Vui lòng để lại tin nhắn hoặc liên hệ qua các kênh khác.',
        autoResponse: 'Xin chào! Chúng tôi sẽ phản hồi trong vài phút.',
        responseTime: 'Trong vòng 5 phút'
    },
    
    // Contact Information
    CONTACT: {
        phone: '0123456789',
        email: 'support@giaydep.com',
        address: 'Chi nhánh 1: Huỳnh Tấn Phát - TP HCM',
        workingDays: 'Thứ 2 - Chủ nhật',
        workingTime: '8:00 - 22:00'
    }
};

export default LIVE_CHAT_CONFIG;
