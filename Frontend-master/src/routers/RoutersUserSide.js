import { Route, Routes, BrowserRouter, Navigate } from "react-router-dom";

import Home from "../userSide/pages/Home";
import Shop from "../userSide/pages/Shop";
import Cart from "../userSide/pages/Cart";
import ProductDetails from "../userSide/pages/ProductDetails";
import Checkout from "../userSide/pages/Checkout";
import VnpayReturn from "../userSide/pages/VnpayReturn";
import Login from "../userSide/pages/Login";
import Signup from "../userSide/pages/Signup";
import Order from "../userSide/pages/Order";
import { OrderDetail } from "../userSide/components/UI/OrderDetail";
import Profile from "../userSide/pages/Profile/Profile";

const Routers = () => {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/trang-chu" />} />
            <Route path="trang-chu" element={<Home />} />
            <Route path="san-pham" element={<Shop />} />
            <Route path="san-pham/:slug/:id" element={<ProductDetails />} />
            <Route path="danh-muc/:categorySlug" element={<Shop />} />
            <Route path="tim-kiem" element={<Shop />} />
            <Route path="gio-hang" element={<Cart />} />
            <Route path="thanh-toan" element={<Checkout />} />
            <Route path="payment/vnpay-return" element={<VnpayReturn />} />
            <Route path="dang-nhap" element={<Login />} />
            <Route path="dang-ky" element={<Signup />} />
            <Route path="don-hang" element={<Order />} />
            <Route path="don-hang/:id" element={<OrderDetail />} />
            <Route path="tai-khoan" element={<Profile />} />
            
            {/* Legacy routes for backward compatibility */}
            <Route path="home" element={<Navigate to="/trang-chu" replace />} />
            <Route path="shop" element={<Navigate to="/san-pham" replace />} />
            <Route path="shop/:id" element={<Navigate to="/san-pham/product/:id" replace />} />
            <Route path="cart" element={<Navigate to="/gio-hang" replace />} />
            <Route path="checkout" element={<Navigate to="/thanh-toan" replace />} />
            <Route path="login" element={<Navigate to="/dang-nhap" replace />} />
            <Route path="signup" element={<Navigate to="/dang-ky" replace />} />
            <Route path="order" element={<Navigate to="/don-hang" replace />} />
            <Route path="order/:id" element={<Navigate to="/don-hang/:id" replace />} />
            <Route path="profile" element={<Navigate to="/tai-khoan" replace />} />
        </Routes>
    );
};

export default Routers;
