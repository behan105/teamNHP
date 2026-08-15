import { Button } from "antd";
import { motion } from "framer-motion";
import React from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { Col } from "reactstrap";
import {
    addProductToCartApi
} from "../../../redux/slices/cartSlice";
import { VND } from "../../../utils/convertVND";
import { generateProductUrl } from "../../../utils/seoUtils";
import { EyeOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import "../../styles/product-card.css";

const DESCRIPTION_MAX_LENGTH = 80;

const ProductCard = (props) => {
    const { item } = props;
    const user = JSON.parse(localStorage.getItem("user"));
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const discountPercent = Number(item.discountPercent) || 0;
    const priceNumber = Number(item.price) || 0;
    const computedPriceSale = Number(item.priceSale) > 0 ? Number(item.priceSale) : Math.round(priceNumber * (100 - discountPercent) / 100);
    const truncatedDescription = item.detail && item.detail.length > DESCRIPTION_MAX_LENGTH
        ? `${item.detail.slice(0, DESCRIPTION_MAX_LENGTH).trim()}…`
        : item.detail;

    const addToCart = async () => {
        if (!user) {
            toast.error("Bạn cần đăng nhập để thêm vào giỏ hàng!");
            return;
        }

        if (item.quantity <= 0) {
            toast.error("Sản phẩm đã hết hàng!");
            return;
        }

        const data = {
            idProduct: item.id,
            quantity: 1,
            price: computedPriceSale || item.price,
        };
        
        try {
            const result = await dispatch(addProductToCartApi(data));
            if (result.payload) {
                toast.success(`Thêm ${item.name} vào giỏ hàng thành công!`);
            } else {
                toast.error("Có lỗi xảy ra khi thêm vào giỏ hàng!");
            }
        } catch (error) {
            toast.error("Có lỗi xảy ra khi thêm vào giỏ hàng!");
        }
    };

    const handleViewDetail = () => {
        navigate(generateProductUrl(item));
    };

    return (
        <Col lg="3" md="4" sm="6" className="mb-4">
            <motion.div 
                className="product__item"
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
            >
                <div className="product__img">
                    <div className="product__image-container">
                        <motion.img
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.3 }}
                            src={item.pathImg}
                            alt="productImg"
                            className="product__image"
                        />
                        {discountPercent > 0 && (
                            <div className="discount-ribbon">
                                <span>-{discountPercent}%</span>
                            </div>
                        )}
                        
                        {/* Badge trạng thái */}
                        {item.quantity <= 0 && (
                            <div className="out-of-stock-badge">
                                Hết hàng
                            </div>
                        )}

                        {/* Overlay buttons */}
                        <div className="product__overlay">
                            <div className="overlay__buttons">
                                <Button
                                    type="primary"
                                    shape="circle"
                                    icon={<EyeOutlined />}
                                    onClick={handleViewDetail}
                                    className="overlay__btn view-btn"
                                    title="Xem chi tiết"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="product__info">
                        <h3 className="product__name">
                            <Link to={generateProductUrl(item)} title={item.name}>
                                {item.name}
                            </Link>
                        </h3>
                        <div className="product__category">
                            <span className="category__tag">{item.categoryName}</span>
                        </div>
                        {truncatedDescription && (
                            <p className="product__description">{truncatedDescription}</p>
                        )}
                    </div>

                    <div className="product__card-bottom">
                        <div className="product__price">
                            {discountPercent > 0 ? (
                                <>
                                    <span className="price__value" style={{ color: '#e74c3c' }}>{VND.format(computedPriceSale)}</span>
                                    <span style={{ textDecoration: 'line-through', color: '#888', marginLeft: 8 }}>{VND.format(priceNumber)}</span>
                                    <span style={{ marginLeft: 6, color: '#27ae60', fontWeight: 600 }}>-{discountPercent}%</span>
                                </>
                            ) : (
                                <>
                                    <span className="price__label">Giá:</span>
                                    <span className="price__value">{VND.format(priceNumber)}</span>
                                </>
                            )}
                        </div>
                        
                        <div className="product__actions">
                            <Button
                                type="primary"
                                icon={<ShoppingCartOutlined />}
                                onClick={addToCart}
                                className="add-to-cart-btn"
                                disabled={item.quantity <= 0}
                                block
                            >
                                {item.quantity > 0 ? "Thêm vào giỏ" : "Hết hàng"}
                            </Button>
                        </div>
                    </div>
                </div>
            </motion.div>
        </Col>
    );
};

export default ProductCard;
