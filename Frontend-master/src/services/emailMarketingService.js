import requestApi from "../utils/requestApi";

// Email Marketing Services

/**
 * Subscribe user to newsletter
 * @param {string} email - User email
 * @param {Object} userInfo - Additional user information
 * @returns {Promise} - API response
 */
export const subscribeToNewsletter = async (email, userInfo = {}) => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/subscribe",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({
                email,
                ...userInfo,
                source: 'website',
                subscribedAt: new Date().toISOString()
            }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Unsubscribe user from newsletter
 * @param {string} email - User email
 * @returns {Promise} - API response
 */
export const unsubscribeFromNewsletter = async (email) => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/unsubscribe",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({ email }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Send marketing email to subscribers
 * @param {Object} emailData - Email content and settings
 * @returns {Promise} - API response
 */
export const sendMarketingEmail = async (emailData) => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/send-marketing",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({
                ...emailData,
                sentAt: new Date().toISOString()
            }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Get email campaign statistics
 * @param {string} campaignId - Campaign ID
 * @returns {Promise} - API response
 */
export const getEmailCampaignStats = async (campaignId) => {
    try {
        const response = await requestApi({
            method: "get",
            url: `email/campaign-stats/${campaignId}`,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Send welcome email to new subscribers
 * @param {string} email - User email
 * @param {string} name - User name
 * @returns {Promise} - API response
 */
export const sendWelcomeEmail = async (email, name = '') => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/send-welcome",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({
                email,
                name,
                discountCode: 'WELCOME10', // 10% discount code for new subscribers
                sentAt: new Date().toISOString()
            }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Send promotional email for specific products
 * @param {Array} productIds - Array of product IDs
 * @param {string} subject - Email subject
 * @param {string} content - Email content
 * @returns {Promise} - API response
 */
export const sendProductPromotionEmail = async (productIds, subject, content) => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/send-product-promotion",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({
                productIds,
                subject,
                content,
                sentAt: new Date().toISOString()
            }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Get subscriber list
 * @param {Object} filters - Filter options
 * @returns {Promise} - API response
 */
export const getSubscriberList = async (filters = {}) => {
    try {
        const queryParams = new URLSearchParams(filters).toString();
        const response = await requestApi({
            method: "get",
            url: `email/subscribers?${queryParams}`,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

/**
 * Send abandoned cart email
 * @param {string} email - User email
 * @param {Array} cartItems - Cart items
 * @returns {Promise} - API response
 */
export const sendAbandonedCartEmail = async (email, cartItems) => {
    try {
        const response = await requestApi({
            method: "post",
            url: "email/send-abandoned-cart",
            headers: {
                "Content-Type": "application/json",
            },
            data: JSON.stringify({
                email,
                cartItems,
                sentAt: new Date().toISOString()
            }),
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || error;
    }
};

export default {
    subscribeToNewsletter,
    unsubscribeFromNewsletter,
    sendMarketingEmail,
    getEmailCampaignStats,
    sendWelcomeEmail,
    sendProductPromotionEmail,
    getSubscriberList,
    sendAbandonedCartEmail
};


