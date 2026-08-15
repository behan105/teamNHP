// Sitemap Generator for SEO

/**
 * Generate sitemap.xml content
 * @param {Array} products - Array of product objects
 * @param {Array} categories - Array of category objects
 * @param {string} baseUrl - Base URL of the website
 * @returns {string} - Sitemap XML content
 */
export const generateSitemap = (products = [], categories = [], baseUrl = 'http://localhost:3000') => {
    const currentDate = new Date().toISOString();
    
    const staticPages = [
        { url: '/trang-chu', priority: '1.0', changefreq: 'daily' },
        { url: '/san-pham', priority: '0.9', changefreq: 'daily' },
        { url: '/dang-nhap', priority: '0.5', changefreq: 'monthly' },
        { url: '/dang-ky', priority: '0.5', changefreq: 'monthly' },
        { url: '/gio-hang', priority: '0.6', changefreq: 'weekly' },
        { url: '/thanh-toan', priority: '0.7', changefreq: 'weekly' },
        { url: '/don-hang', priority: '0.6', changefreq: 'weekly' },
        { url: '/tai-khoan', priority: '0.5', changefreq: 'monthly' }
    ];

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    // Add static pages
    staticPages.forEach(page => {
        sitemap += `
    <url>
        <loc>${baseUrl}${page.url}</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>${page.changefreq}</changefreq>
        <priority>${page.priority}</priority>
    </url>`;
    });

    // Add category pages
    categories.forEach(category => {
        const slug = createSlug(category.name);
        sitemap += `
    <url>
        <loc>${baseUrl}/danh-muc/${slug}</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.8</priority>
    </url>`;
    });

    // Add product pages
    products.forEach(product => {
        const slug = createSlug(product.name);
        sitemap += `
    <url>
        <loc>${baseUrl}/san-pham/${slug}/${product.id}</loc>
        <lastmod>${currentDate}</lastmod>
        <changefreq>weekly</changefreq>
        <priority>0.7</priority>
    </url>`;
    });

    sitemap += `
</urlset>`;

    return sitemap;
};

/**
 * Create SEO-friendly slug
 * @param {string} text - Text to convert to slug
 * @returns {string} - SEO-friendly slug
 */
const createSlug = (text) => {
    if (!text) return '';
    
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
        'đ': 'd'
    };
    
    return text
        .toString()
        .toLowerCase()
        .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
        .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
        .replace(/[ìíịỉĩ]/g, 'i')
        .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
        .replace(/[ùúụủũưừứựửữ]/g, 'u')
        .replace(/[ỳýỵỷỹ]/g, 'y')
        .replace(/[đ]/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
};

/**
 * Generate robots.txt content
 * @param {string} baseUrl - Base URL of the website
 * @returns {string} - Robots.txt content
 */
export const generateRobotsTxt = (baseUrl = 'http://localhost:3000') => {
    return `User-agent: *
Allow: /

# Sitemaps
Sitemap: ${baseUrl}/sitemap.xml

# Disallow admin areas
Disallow: /admin/
Disallow: /adminSide/

# Allow important pages
Allow: /trang-chu
Allow: /san-pham
Allow: /danh-muc/
Allow: /tim-kiem`;
};

export default {
    generateSitemap,
    generateRobotsTxt
};


