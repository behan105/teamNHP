import React from 'react';
import { Helmet as ReactHelmet } from 'react-helmet';

const SEOHead = ({
    title,
    description,
    keywords,
    image,
    url,
    type = 'website',
    siteName = 'Giày Đẹp Store',
    locale = 'vi_VN'
}) => {
    const fullUrl = url ? `${process.env.REACT_APP_SITE_URL || 'http://localhost:3000'}${url}` : window.location.href;
    const fullImageUrl = image ? `${process.env.REACT_APP_SITE_URL || 'http://localhost:3000'}${image}` : `${process.env.REACT_APP_SITE_URL || 'http://localhost:3000'}/img/banner_giaydep.jpg`;

    return (
        <ReactHelmet>
            {/* Basic Meta Tags */}
            <title>{title}</title>
            <meta name="description" content={description} />
            <meta name="keywords" content={keywords} />
            <meta name="viewport" content="width=device-width, initial-scale=1" />
            <meta name="robots" content="index, follow" />
            <meta name="language" content="Vietnamese" />
            <meta name="author" content="Giày Đẹp Store" />
            
            {/* Open Graph Meta Tags for Facebook */}
            <meta property="og:title" content={title} />
            <meta property="og:description" content={description} />
            <meta property="og:image" content={fullImageUrl} />
            <meta property="og:url" content={fullUrl} />
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={siteName} />
            <meta property="og:locale" content={locale} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:image:alt" content={title} />
            
            {/* Twitter Card Meta Tags */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={title} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={fullImageUrl} />
            <meta name="twitter:image:alt" content={title} />
            
            {/* Additional SEO Meta Tags */}
            <meta name="theme-color" content="#000000" />
            <meta name="msapplication-TileColor" content="#000000" />
            <meta name="apple-mobile-web-app-capable" content="yes" />
            <meta name="apple-mobile-web-app-status-bar-style" content="default" />
            <meta name="apple-mobile-web-app-title" content={siteName} />
            
            {/* Canonical URL */}
            <link rel="canonical" href={fullUrl} />
            
            {/* JSON-LD Structured Data */}
            <script type="application/ld+json">
                {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "WebSite",
                    "name": siteName,
                    "url": process.env.REACT_APP_SITE_URL || 'http://localhost:3000',
                    "description": description,
                    "potentialAction": {
                        "@type": "SearchAction",
                        "target": `${process.env.REACT_APP_SITE_URL || 'http://localhost:3000'}/shop?search={search_term_string}`,
                        "query-input": "required name=search_term_string"
                    }
                })}
            </script>
        </ReactHelmet>
    );
};

export default SEOHead;
