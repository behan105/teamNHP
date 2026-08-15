import React from "react";
import { Container, Row, Col, ListGroup, ListGroupItem } from "reactstrap";
import { Link } from "react-router-dom";
import NewsletterSignup from "../EmailMarketing/NewsletterSignup";

import "./footer.css";
import logo from "../../../assets/images/eco-logo.png";

const Footer = () => {
    const year = new Date().getFullYear();

    return (
        <footer className="footer">
            <Container fluid style={{ paddingLeft: "48px", paddingRight: "48px" }}>
                <Row className="text-center gx-5 justify-content-center">
                    <Col lg="3" className="mb-4" md="12">
                        <div className="footer__quick-links">
                            <h1 className="text-white">SHIP HÀNG TOÀN QUỐC</h1>
                        </div>
                        <p className="footer__text mt-4">
                            Cửa hàng chúng tôi giao hàng toàn quốc. Quý khách vui lòng kiểm tra kỹ hàng trước khi nhận.
                        </p>
                    </Col>
                    <Col lg="3" className="mb-4" md="6">
                        <div className="footer__quick-links">
                            <h1 className="text-white">
                                BẢO HÀNH
                            </h1>
                        </div>
                        <p className="footer__text mt-4">
                            Sản phẩm không được bảo hành đối với các hư hỏng do va đập hoặc sử dụng sai cách.
                        </p>
                    </Col>
                    <Col lg="3" md="6">
                        <div className="footer__quick-links">
                            <h1 className="text-white">THÔNG TIN LIÊN HỆ</h1>
                            <ListGroup className="mb-3 footer__contact mt-4">
                                <ListGroupItem className="border-0 d-flex align-items-center justify-content-center gap-2">
                                    <span>
                                        <i className="ri-map-pin-line"></i>
                                    </span>
                                    <p>Chi nhánh 1 : Huỳnh Tấn Phát - TP HCM</p>
                                </ListGroupItem>
                                <ListGroupItem className="border-0 d-flex align-items-center justify-content-center gap-2">
                                    <span>
                                        <i className="ri-map-pin-line"></i>
                                    </span>
                                    <p>Chi nhánh 2 : Nguyễn Thị Thập - TP HCM</p>
                                </ListGroupItem>
                                <ListGroupItem className="border-0 d-flex align-items-center justify-content-center gap-2">
                                    <span>
                                        <i className="ri-phone-line"></i>
                                    </span>
                                    <p>+84123456789</p>
                                </ListGroupItem>
                                <ListGroupItem className="border-0 d-flex align-items-center justify-content-center gap-2">
                                    <span>
                                        <i className="ri-mail-line"></i>
                                    </span>
                                    <p>NHP@gmail.com</p>
                                </ListGroupItem>
                            </ListGroup>
                        </div>
                    </Col>
                </Row>
                
                {/* Newsletter Signup Section */}
                <Row style={{ marginTop: '40px', marginBottom: '30px' }}>
                    <Col xs={24}>
                        <NewsletterSignup />
                    </Col>
                </Row>
                
                <Row>
                    <Col md="12">
                        <p className="footer__copyright">
                            Copyrignt {year} by Giày dép TOKO. All
                            rights reserved.
                        </p>
                    </Col>
                </Row>
            </Container>
        </footer>
    );
};

export default Footer;
