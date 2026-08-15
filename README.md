# web-shoes-moi — Website bán giày trực tuyến

Website thương mại điện tử bán giày, gồm hai phân hệ: giao diện người dùng (mua sắm, đặt hàng, thanh toán) và giao diện quản trị (quản lý sản phẩm, đơn hàng, người dùng, thống kê doanh thu).

## Công nghệ sử dụng

- **Frontend:** ReactJS 18, Redux Toolkit, React Router DOM, Ant Design, Material UI, Bootstrap
- **Backend:** ASP.NET Core Web API (.NET 8), Entity Framework Core
- **Cơ sở dữ liệu:** SQL Server
- **Thanh toán:** PayPal, VNPay (môi trường sandbox)

## Cấu trúc thư mục

```
Frontend-master/   # Ứng dụng ReactJS (frontend)
backend/            # Solution ASP.NET Core Web API (backend)
  backend.sln
  backend/          # Project chính (Controllers, Models, Program.cs...)
```

## Cài đặt và chạy thử

### Backend

1. Mở `backend/backend.sln` bằng Visual Studio.
2. Chạy file `backend/backend/Final.sql` trong SQL Server Management Studio để tạo cơ sở dữ liệu `FINAL`.
3. Copy `backend/backend/appsettings.Example.json` thành `backend/backend/appsettings.json`, điền connection string và các key (PayPal, VNPay, JWT) của bạn.
4. Nhấn F5 để chạy (mặc định `https://localhost:7102`).

Xem thêm hướng dẫn scaffold DbContext tại `backend/backend/HUONGDAN_CAIDAT.txt`.

### Frontend

```bash
cd Frontend-master
npm install
npm start
```

Copy `Frontend-master/.env.example` thành `Frontend-master/.env` và điền giá trị của bạn trước khi chạy (nếu dùng tính năng live chat Subiz).

## Ghi chú

Báo cáo chi tiết về phân tích yêu cầu, thiết kế hệ thống, cài đặt và kiểm thử được trình bày trong file báo cáo đính kèm của nhóm.
