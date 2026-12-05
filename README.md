# Hệ thống đấu giá trực tuyến

Sinh viên: Dương Tiến Dũng  
Mã sinh viên: DTC245200789  
Đề tài: Hệ thống đấu giá trực tuyến  
Nền tảng: C# / .NET 10 / ASP.NET Core Minimal API

## Kiến trúc
- UserService: đăng ký, đăng nhập; mật khẩu được băm PBKDF2.
- AuctionService: tạo và liệt kê phiên đấu giá.
- BidService: nhận lượt trả giá, khóa dòng phiên đấu giá trong PostgreSQL để tuần tự hóa lượt đặt giá; SignalR phát sự kiện `CapNhatGia`; RabbitMQ phát thông điệp.
- NotificationService: tiêu thụ hàng đợi `auction.bid.placed`, tự thử kết nối lại broker.
- OnlineAuction.Web: Web App tiếng Việt.
- PostgreSQL: lưu người dùng, phiên đấu giá, lượt trả giá.
- Docker Compose: các container trên bridge network `auction-net`, truy cập nội bộ qua service name.

## Chạy hệ thống
Tạo `.env` từ `.env.example`, thay mật khẩu mẫu. Tại thư mục gốc chạy:
```powershell
docker compose config
docker compose up --build -d
docker compose ps
```
Mở http://localhost:8080

Health:
- http://localhost:5101/health
- http://localhost:5102/health
- http://localhost:5103/health
- http://localhost:5104/health

RabbitMQ Management: http://localhost:15672 (dùng tài khoản/mật khẩu trong `.env`).

Xem log:
```powershell
docker compose logs -f user-service auction-service bid-service notification-service
```
Dừng: `docker compose down`. Xóa cả dữ liệu: `docker compose down -v` (cẩn thận).

## API
UserService :5101
- `POST /api/users/register` JSON `{ "fullName":"Nguyen Van A", "email":"a@example.com", "password":"MatKhau123" }`
- `POST /api/users/login` JSON `{ "email":"a@example.com", "password":"MatKhau123" }`

AuctionService :5102
- `GET /api/auctions`
- `POST /api/auctions` JSON `{ "productName":"May anh", "description":"Mo ta", "sellerId":"00000000-0000-0000-0000-000000000001", "startingPrice":1000000, "minimumIncrement":50000, "durationHours":24 }`

BidService :5103
- `GET /api/auctions/{id}/bids`
- `POST /api/auctions/{id}/bids` JSON `{ "bidderId":"00000000-0000-0000-0000-000000000002", "bidderName":"Nguyen Van B", "amount":1100000 }`
- SignalR Hub `/hubs/auction`, client gọi `ThamGiaPhien(auctionId)` và nhận `CapNhatGia`.

NotificationService :5104
- `GET /health`
- Queue RabbitMQ: `auction.bid.placed`

## Kiểm thử sơ bộ
1. Gọi health cả bốn service.
2. Đăng ký tài khoản.
3. Tạo phiên đấu giá với sellerId là UUID tài khoản hợp lệ.
4. Trả giá bằng bidderId hợp lệ; giá thấp hơn bước giá phải bị từ chối.
5. Theo dõi log NotificationService để xác nhận nhận sự kiện RabbitMQ.
6. Dùng SignalR client kết nối `/hubs/auction` để nhận sự kiện trực tiếp.

## Lưu ý quan trọng trước nghiệm thu
Đây là nền tảng phân tán mở rộng từ MVP, chưa thể tuyên bố hoàn thành hoàn toàn nếu chưa chạy build và kiểm thử trên máy cá nhân. Cần bổ sung JWT + middleware phân quyền (hiện login chưa cấp token), kiểm tra quyền sở hữu sản phẩm, giao diện web gọi API và SignalR, nghiệp vụ tự kết thúc phiên/xác định người thắng, transactional outbox/retry/DLQ/idempotent consumer, audit log và kiểm thử lỗi/tải. Không đưa lên Internet ở trạng thái hiện tại.

## Git
```powershell
git init
git add .
git commit -m "feat: build distributed online auction system foundation"
```
