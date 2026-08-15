import React, { useEffect } from 'react';
import SEOHead from '../../../components/SEO/SEOHead';

const SITE_NAME = 'Giày Đẹp Store';
const DEFAULT_DESCRIPTION = 'Cửa hàng Giày Đẹp Store - cung cấp giày dép, phụ kiện thời trang chính hãng với nhiều ưu đãi.';
const DEFAULT_KEYWORDS = 'giày dép, giày đẹp store, thời trang, shop giày, giày nữ, giày nam';

const Helmet = ({
    title = '',
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    image = '/img/banner_giaydep.jpg',
    url = '',
    type = 'website',
    structuredData = null,
    children
}) => {
    useEffect(() => {
        if (title) {
            document.title = `${SITE_NAME} - ${title}`;
        }
    }, [title]);

    const seoTitle = `${SITE_NAME} - ${title}`;

    return (
        <>
            <SEOHead 
                title={seoTitle}
                description={description}
                keywords={keywords}
                image={image}
                url={url}
                type={type}
                siteName={SITE_NAME}
            />
            {structuredData && (
                <script type="application/ld+json">
                    {JSON.stringify(structuredData)}
                </script>
            )}
            <div className="w-100">{children}</div>
        </>
    );
};

export default Helmet;