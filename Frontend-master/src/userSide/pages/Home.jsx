import { motion } from "framer-motion";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Col, Container, Row } from "reactstrap";
import { Space, Card } from "antd";

import Clock from "../components/UI/Clock";
import Services from "../components/UI/Services";
import "../styles/home.css";

import ProductsList from "../components/UI/ProductsList";

import counterImg from "../../assets/images/counter-timer-img.png";
import heroImg from "../../assets/images/banner_giaydep.jpg";
import Helmet from "../components/Helmet/Helmet";

import { useSelector } from "react-redux";
import { buildSeoAuditLink } from "../../utils/seoUtils";

const Home = () => {
    const currentUser = JSON.parse(localStorage.getItem("user"));
    const products = useSelector((state) => state.product.products);
    const [trendingProducts, setTrendingProducts] = useState([]);
    const [newProducts, setNewProducts] = useState([]);
    const [saleProducts, setSaleProducts] = useState([]);

    const seoAuditLink = buildSeoAuditLink('/trang-chu');

    useEffect(() => {
        const currentDate = new Date();
        if (products.length !== 0) {
            const filterNewProducts = products
                .filter((item) => {
                    const productCreatedDate = new Date(item.createAt);
                    return (
                        parseFloat(
                            (currentDate - productCreatedDate) /
                                (1000 * 60 * 60 * 24)
                        ) < 30
                    );
                })
                .slice(0, 8);

            // Lấy sản phẩm có số lượng > 0 làm trending
            const withComputedSale = products.map(p => {
                const d = Number(p.discountPercent) || 0;
                const price = Number(p.price) || 0;
                const priceSale = Number(p.priceSale) > 0 ? Number(p.priceSale) : (d > 0 ? Math.round(price * (100 - d) / 100) : 0);
                return { ...p, discountPercent: d, priceSale };
            });

            const filterTrendingProducts = withComputedSale
                .map(p => {
                    const d = Number(p.discountPercent) || 0;
                    const price = Number(p.price) || 0;
                    const priceSale = Number(p.priceSale) > 0 ? Number(p.priceSale) : (d > 0 ? Math.round(price * (100 - d) / 100) : 0);
                    return { ...p, discountPercent: d, priceSale };
                })
                .filter((item) => item.quantity > 0)
                .sort((a,b) => (Number(b.discountPercent||0) - Number(a.discountPercent||0)))
                .slice(0, 8);

            const filterSaleProducts = withComputedSale
                .filter(item => (Number(item.discountPercent) > 0) && Number(item.quantity) > 0)
                .slice(0, 12);

            setNewProducts(filterNewProducts);
            setTrendingProducts(filterTrendingProducts);
            setSaleProducts(filterSaleProducts);
        }
    }, [products]);

    return (
        <Helmet 
            title="Trang chủ"
            description="Khám phá bộ sưu tập giày dép thời trang, chương trình ưu đãi và trải nghiệm mua sắm hiện đại tại Giày Đẹp Store."
            keywords="giày dép, giày đẹp store, giày sneaker, giày cao gót, khuyến mãi giày"
            image="/img/banner_giaydep.jpg"
            url="/trang-chu"
        >
            {/* Hero Section */}
            <section className="hero__section">
                <Container>
                    <Row className="align-items-center">
                        <Col lg="6" md="6" sm="12">
                            <div className="hero__content">
                                <motion.div
                                    initial={{ opacity: 0, x: -50 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ duration: 0.8 }}
                                >
                                    <h1 className="hero-title">Cửa hàng Giày Dép</h1>
                                    <h2 className="hero-subtitle">Đem đến sự hài lòng cho khách hàng</h2>
                                    <p className="hero-description">
                                        Khám phá bộ sưu tập giày dép đa dạng với chất lượng cao và giá cả hợp lý
                                    </p>
                                    <Space size="large">
                                        <motion.button
                                            whileTap={{ scale: 1.1 }}
                                            whileHover={{ scale: 1.05 }}
                                            className="buy__btn primary-btn"
                                        >
                                            <Link to="/shop">
                                                Khám phá ngay
                                            </Link>
                                        </motion.button>
                                        {!currentUser && (
                                            <motion.button
                                                whileTap={{ scale: 1.1 }}
                                                whileHover={{ scale: 1.05 }}
                                                className="buy__btn secondary-btn"
                                            >
                                                <Link to="/login">
                                                    Đăng nhập
                                                </Link>
                                            </motion.button>
                                        )}
                                    </Space>
                                </motion.div>
                            </div>
                        </Col>
                        <Col lg="6" md="6" sm="12">
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="hero-image-container"
                            >
                                <img src={heroImg} alt="Giày dép" className="hero-image" />
                            </motion.div>
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* Services Section */}
            <Services />

            {/* Trending Products Section */}
            <section className="trending__products">
                <Container>
                    <Row>
                        <Col lg="12" className="text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <h2 className="section__title">
                                    <span className="title-icon">🔥</span>
                                    Sản phẩm nổi bật
                                </h2>
                                <p className="section__subtitle">
                                    Những sản phẩm được yêu thích nhất
                                </p>
                            </motion.div>
                        </Col>
                    </Row>
                    {trendingProducts.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <Row>
                                <ProductsList
                                    data={trendingProducts}
                                />
                            </Row>
                        </motion.div>
                    )}
                </Container>
            </section>

            {/* Sale Products Section */}
            {saleProducts.length > 0 && (
                <section className="sale__products">
                    <Container>
                        <Row>
                            <Col lg="12" className="text-center">
                                <motion.div
                                    initial={{ opacity: 0, y: 30 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6 }}
                                >
                                    <h2 className="section__title">
                                        <span className="title-icon">💥</span>
                                        Đang giảm giá
                                    </h2>
                                    <p className="section__subtitle">
                                        Săn deal hot với mức giảm hấp dẫn
                                    </p>
                                </motion.div>
                            </Col>
                        </Row>
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <Row>
                                <ProductsList
                                    data={saleProducts}
                                />
                            </Row>
                        </motion.div>
                    </Container>
                </section>
            )}

            {/* Timer Count Section */}
            <section className="timer__count">
                <Container>
                    <Row className="timer__count--row align-items-center">
                        <Col lg="6" md="6" className="count__down-col">
                            <motion.div
                                initial={{ opacity: 0, x: -30 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                                className="clock__top-content"
                            >
                                <h4 className="text-white fs-6 mb-2">
                                    ⏰ Ưu đãi số lượng có hạn
                                </h4>
                                <p className="text-white-50">
                                    Đừng bỏ lỡ những ưu đãi hấp dẫn
                                </p>
                            </motion.div>
                            <Clock />
                            <motion.button
                                whileTap={{ scale: 1.2 }}
                                whileHover={{ scale: 1.1 }}
                                className="buy__btn store__btn"
                            >
                                <Link to="/shop">
                                    🛍️ Ghé thăm cửa hàng
                                </Link>
                            </motion.button>
                        </Col>
                        <Col lg="6" md="6" className="text-end counter__img">
                            <motion.img
                                initial={{ opacity: 0, scale: 0.8 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.8, delay: 0.3 }}
                                src={counterImg} 
                                alt="Ưu đãi" 
                            />
                        </Col>
                    </Row>
                </Container>
            </section>

            {/* New Arrivals Section */}
            <section className="new__arrivals">
                <Container>
                    <Row>
                        <Col lg="12" className="text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <h2 className="section__title">
                                    <span className="title-icon">🆕</span>
                                    Sản phẩm mới
                                </h2>
                                <p className="section__subtitle">
                                    Những sản phẩm mới nhất trong tháng
                                </p>
                            </motion.div>
                        </Col>
                    </Row>
                    {newProducts.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                        >
                            <Row>
                                <ProductsList
                                    data={newProducts}
                                />
                            </Row>
                        </motion.div>
                    )}
                </Container>
            </section>

            {/* SEO Audit Section */}
            <section style={{ background: '#f9fafb', padding: '40px 0' }}>
                <Container>
                    <Row className="justify-content-center">
                        <Col lg="12">
                            <Card>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                    <h3>Kiểm tra SEO (SEOQuake)</h3>
                                    <p>
                                        Bấm nút dưới để mở báo cáo SEOQuake cho trang chủ và xác thực thông tin chia sẻ Facebook (Open Graph).
                                    </p>
                                    <a 
                                        href={seoAuditLink} 
                                        target="_blank" 
                                        rel="noreferrer"
                                        className="seo-audit-link"
                                        style={{
                                            alignSelf: 'flex-start',
                                            background: '#1890ff',
                                            color: '#fff',
                                            padding: '10px 16px',
                                            borderRadius: 6,
                                            fontWeight: 600
                                        }}
                                    >
                                        Mở báo cáo SEOQuake
                                    </a>
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </section>
        </Helmet>
    );
};

export default Home;
