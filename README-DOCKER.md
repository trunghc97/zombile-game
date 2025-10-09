# 🧟‍♂️ Zombie Game - Docker Setup

Game NFT Zombie Battle trên Blockchain sử dụng Docker Compose.

## 🚀 Khởi động nhanh

```bash
# Khởi động toàn bộ hệ thống
./start.sh start

# Hoặc sử dụng docker-compose trực tiếp
docker-compose up --build -d
```

## 📋 Các lệnh quản lý

```bash
# Khởi động
./start.sh start

# Dừng
./start.sh stop

# Khởi động lại
./start.sh restart

# Xem logs
./start.sh logs

# Xem trạng thái
./start.sh status

# Dọn dẹp
./start.sh clean
```

## 🌐 Truy cập ứng dụng

- **Frontend**: http://localhost:3000
- **Blockchain RPC**: http://localhost:8545
- **Contract Address**: `0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0`

## 🔗 Kết nối MetaMask

1. Mở MetaMask
2. Thêm mạng mới:
   - **Network Name**: Localhost 31337
   - **RPC URL**: http://localhost:8545
   - **Chain ID**: 31337
   - **Currency Symbol**: ETH
3. Import tài khoản với private key: `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80`
4. Hoặc sử dụng địa chỉ ví của bạn: `0xcf87fc327B737BB8d73C10Ca3245E8002cF8b2BD` (đã có 5 ETH)

## 🎮 Cách chơi

1. Kết nối MetaMask với mạng localhost
2. Tạo zombie đầu tiên
3. Đấu zombie với nhau
4. Thu thập kinh nghiệm và nâng cấp

## 🛠️ Cấu trúc dự án

```
zombie-game/
├── blockchain/          # Smart contracts (Hardhat)
├── frontend/           # React app (Vite)
├── docker-compose.yml  # Docker configuration
└── start.sh           # Management script
```

## 🔧 Troubleshooting

### Lỗi "Insufficient funds"
- Đảm bảo đã kết nối đúng mạng localhost (chainId: 31337)
- Sử dụng tài khoản test có sẵn ETH

### Lỗi kết nối MetaMask
- Kiểm tra RPC URL: http://localhost:8545
- Kiểm tra Chain ID: 31337
- Refresh trang web

### Container không khởi động
```bash
# Xem logs chi tiết
docker-compose logs blockchain
docker-compose logs frontend

# Khởi động lại
./start.sh restart
```

## 📝 Ghi chú

- Tất cả dữ liệu sẽ mất khi dừng containers
- Contract được deploy tự động khi khởi động
- Sử dụng mạng test local, không phải mainnet
