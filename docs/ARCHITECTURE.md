# Sơ đồ kiến trúc

```mermaid
flowchart TD
 Browser[Web Client] --> US[UserService REST]
 Browser --> AS[AuctionService REST]
 Browser --> BS[BidService REST + SignalR]
 US --> DB[(PostgreSQL)]
 AS --> DB
 BS --> DB
 BS --> MQ[(RabbitMQ)]
 MQ --> NS[NotificationService]
```

REST dùng cho thao tác đồng bộ; SignalR cập nhật giá theo thời gian thực; RabbitMQ chuyển sự kiện bất đồng bộ. Các container giao tiếp qua Docker network `auction-net` bằng service name.
