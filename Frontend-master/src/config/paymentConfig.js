// Payment Gateway Configuration
export const PAYMENT_CONFIG = {
    // PayPal Configuration
    PAYPAL: {
        clientId: process.env.REACT_APP_PAYPAL_CLIENT_ID || 'ASpiXWwMEdtwpkc5HmpMdGpYPdjCXv00H73-oXr7Aolh9nbEEGEKTD_mUcHeY2Nb9c0pMoy9wxRxmJ2B',
        currency: 'USD',
        intent: 'capture'
    },
    
    // Payment deposit settings (percentage of the total order value)
    DEPOSIT: {
        INTERNATIONAL_RATE: 1,   // 100% via PayPal (thanh toán bằng thẻ)
        DOMESTIC_RATE: 1          // 100% via VNPay/MoMo
    },
    
    // Domestic Payment Configuration (only keep safe data on FE)
    DOMESTIC: {
        DEFAULT_GATEWAY: 'VNPAY',
        VNPAY: {
            name: 'VNPay',
            createPaymentUrl: '/api/payment/vnpay/create-payment', // Backend endpoint
            returnPath: '/payment/vnpay-return',
            sandboxUrl: 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html'
        },
        MOMO: {
            name: 'MoMo',
            createPaymentUrl: '/api/payment/momo/create-payment', // Backend endpoint
            returnPath: '/payment/momo-return',
            sandboxUrl: 'https://test-payment.momo.vn/v2/gateway/api/create'
        }
    },
    
    // Exchange Rate (VND to USD)
    EXCHANGE_RATE: 23507,

    // Phí vận chuyển nhanh (VND) - khớp với nhãn "+30.000đ" ở lựa chọn vận chuyển
    FAST_SHIPPING_FEE: 30000
};

export default PAYMENT_CONFIG;

