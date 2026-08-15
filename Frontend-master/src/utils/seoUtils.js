// SEO Utility Functions

/**
 * Convert Vietnamese text to SEO-friendly slug
 * @param {string} text - The text to convert
 * @returns {string} - SEO-friendly slug
 */
export const createSlug = (text) => {
    if (!text) return '';
    
    // Vietnamese character mapping
    const vietnameseMap = {
        'à': 'a', 'á': 'a', 'ạ': 'a', 'ả': 'a', 'ã': 'a',
        'â': 'a', 'ầ': 'a', 'ấ': 'a', 'ậ': 'a', 'ẩ': 'a', 'ẫ': 'a',
        'ă': 'a', 'ằ': 'a', 'ắ': 'a', 'ặ': 'a', 'ẳ': 'a', 'ẵ': 'a',
        'è': 'e', 'é': 'e', 'ẹ': 'e', 'ẻ': 'e', 'ẽ': 'e',
        'ê': 'e', 'ề': 'e', 'ế': 'e', 'ệ': 'e', 'ể': 'e', 'ễ': 'e',
        'ì': 'i', 'í': 'i', 'ị': 'i', 'ỉ': 'i', 'ĩ': 'i',
        'ò': 'o', 'ó': 'o', 'ọ': 'o', 'ỏ': 'o', 'õ': 'o',
        'ô': 'o', 'ồ': 'o', 'ố': 'o', 'ộ': 'o', 'ổ': 'o', 'ỗ': 'o',
        'ơ': 'o', 'ờ': 'o', 'ớ': 'o', 'ợ': 'o', 'ở': 'o', 'ỡ': 'o',
        'ù': 'u', 'ú': 'u', 'ụ': 'u', 'ủ': 'u', 'ũ': 'u',
        'ư': 'u', 'ừ': 'u', 'ứ': 'u', 'ự': 'u', 'ử': 'u', 'ữ': 'u',
        'ỳ': 'y', 'ý': 'y', 'ỵ': 'y', 'ỷ': 'y', 'ỹ': 'y',
        'đ': 'd',
        'À': 'A', 'Á': 'A', 'Ạ': 'A', 'Ả': 'A', 'Ã': 'A',
        'Â': 'A', 'Ầ': 'A', 'Ấ': 'A', 'Ậ': 'A', 'Ẩ': 'A', 'Ẫ': 'A',
        'Ă': 'A', 'Ằ': 'A', 'Ắ': 'A', 'Ặ': 'A', 'Ẳ': 'A', 'Ẵ': 'A',
        'È': 'E', 'É': 'E', 'Ẹ': 'E', 'Ẻ': 'E', 'Ẽ': 'E',
        'Ê': 'E', 'Ề': 'E', 'Ế': 'E', 'Ệ': 'E', 'Ể': 'E', 'Ễ': 'E',
        'Ì': 'I', 'Í': 'I', 'Ị': 'I', 'Ỉ': 'I', 'Ĩ': 'I',
        'Ò': 'O', 'Ó': 'O', 'Ọ': 'O', 'Ỏ': 'O', 'Õ': 'O',
        'Ô': 'O', 'Ồ': 'O', 'Ố': 'O', 'Ộ': 'O', 'Ổ': 'O', 'Ỗ': 'O',
        'Ơ': 'O', 'Ờ': 'O', 'Ớ': 'O', 'Ợ': 'O', 'Ở': 'O', 'Ỡ': 'O',
        'Ù': 'U', 'Ú': 'U', 'Ụ': 'U', 'Ủ': 'U', 'Ũ': 'U',
        'Ư': 'U', 'Ừ': 'U', 'Ứ': 'U', 'Ự': 'U', 'Ử': 'U', 'Ữ': 'U',
        'Ỳ': 'Y', 'Ý': 'Y', 'Ỵ': 'Y', 'Ỷ': 'Y', 'Ỹ': 'Y',
        'Đ': 'D'
    };
    
    return text
        .toString()
        .toLowerCase()
        .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, vietnameseMap['à'])
        .replace(/[èéẹẻẽêềếệểễ]/g, vietnameseMap['è'])
        .replace(/[ìíịỉĩ]/g, vietnameseMap['ì'])
        .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, vietnameseMap['ò'])
        .replace(/[ùúụủũưừứựửữ]/g, vietnameseMap['ù'])
        .replace(/[ỳýỵỷỹ]/g, vietnameseMap['ỳ'])
        .replace(/[đ]/g, vietnameseMap['đ'])
        .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
        .replace(/\s+/g, '-') // Replace spaces with hyphens
        .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
        .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
};

/**
 * Generate SEO-friendly URL for products
 * @param {Object} product - Product object
 * @returns {string} - SEO-friendly URL
 */
export const generateProductUrl = (product) => {
    if (!product) return '';
    const slug = createSlug(product.name);
    return `/san-pham/${slug}/${product.id}`;
};

/**
 * Generate SEO-friendly URL for categories
 * @param {Object} category - Category object
 * @returns {string} - SEO-friendly URL
 */
export const generateCategoryUrl = (category) => {
    if (!category) return '';
    const slug = createSlug(category.name);
    return `/danh-muc/${slug}`;
};

/**
 * Generate meta description from content
 * @param {string} content - The content to generate description from
 * @param {number} maxLength - Maximum length of description
 * @returns {string} - Meta description
 */
export const generateMetaDescription = (content, maxLength = 160) => {
    if (!content) return '';
    
    // Remove HTML tags and extra whitespace
    const cleanContent = content
        .replace(/<[^>]*>/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    
    if (cleanContent.length <= maxLength) {
        return cleanContent;
    }
    
    // Find the last complete word within the limit
    const truncated = cleanContent.substring(0, maxLength);
    const lastSpaceIndex = truncated.lastIndexOf(' ');
    
    return lastSpaceIndex > 0 
        ? truncated.substring(0, lastSpaceIndex) + '...'
        : truncated + '...';
};

/**
 * Generate keywords from product data
 * @param {Object} product - Product object
 * @returns {string} - Comma-separated keywords
 */
export const generateKeywords = (product) => {
    if (!product) return '';
    
    const keywords = [
        product.name,
        product.categoryName,
        'giày dép',
        'thời trang',
        'mua sắm online',
        'giày đẹp'
    ];
    
    return keywords.filter(Boolean).join(', ');
};

/**
 * Generate structured data for products
 * @param {Object} product - Product object
 * @returns {Object} - Structured data object
 */
export const generateProductStructuredData = (product) => {
    if (!product) return {};
    
    return {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": product.name,
        "description": product.description || product.name,
        "image": product.pathImg ? `${process.env.REACT_APP_SITE_URL || 'http://localhost:3000'}${product.pathImg}` : '',
        "brand": {
            "@type": "Brand",
            "name": "Giày Đẹp Store"
        },
        "offers": {
            "@type": "Offer",
            "price": product.price,
            "priceCurrency": "VND",
            "availability": product.quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            "seller": {
                "@type": "Organization",
                "name": "Giày Đẹp Store"
            }
        }
    };
};

/**
 * Build SEOQuake audit link for a given path
 * @param {string} path - Relative path starting with /
 * @returns {string} - SEOQuake audit URL
 */
export const buildSeoAuditLink = (path = '/') => {
    const siteUrl = process.env.REACT_APP_SITE_URL 
        || (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `https://www.seoquake.com/seo-audit/?url=${encodeURIComponent(`${siteUrl}${normalizedPath}`)}`;
};

export default {
    createSlug,
    generateProductUrl,
    generateCategoryUrl,
    generateMetaDescription,
    generateKeywords,
    generateProductStructuredData,
    buildSeoAuditLink
};

