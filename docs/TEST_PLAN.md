# Kế hoạch kiểm thử
- Build từng project và toàn bộ solution.
- `docker compose config` xác nhận cú pháp.
- Khởi chạy tất cả container và kiểm tra 4 endpoint health.
- Đăng ký tài khoản, thử email trùng, thử mật khẩu sai.
- Tạo phiên đấu giá; đặt giá thấp hơn mức tối thiểu và đặt giá hợp lệ.
- Gửi nhiều lượt trả giá đồng thời để kiểm tra khóa dòng.
- Kiểm tra sự kiện RabbitMQ và cập nhật SignalR.
- Dừng rồi khởi động lại RabbitMQ; kiểm tra NotificationService tự kết nối lại.
- Khởi động lại từng service; xác nhận dữ liệu PostgreSQL còn nguyên.
