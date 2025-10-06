# 🧟‍♂️ Zombie NFT Battle Game

Game NFT Zombie Battle được xây dựng trên blockchain Ethereum với Smart Contract Solidity và Frontend React.

## 🎮 Tính năng

- **Mint Zombie NFT**: Tạo zombie với DNA ngẫu nhiên
- **Battle System**: Đấu zombie với nhau dựa trên power (DNA + Level)
- **Level System**: Zombie thắng sẽ tăng level và wins
- **Cooldown System**: 1 giờ cooldown giữa các trận đấu
- **MetaMask Integration**: Kết nối ví MetaMask để chơi
- **Docker Support**: Chạy toàn bộ hệ thống với Docker

## 🏗️ Cấu trúc Project

```
zombie-game/
├── blockchain/                 # Hardhat project
│   ├── contracts/
│   │   └── ZombieGame.sol     # Smart contract chính
│   ├── scripts/
│   │   └── deploy.js          # Script deploy contract
│   ├── test/
│   │   └── zombie-test.js     # Test cases
│   ├── hardhat.config.js      # Hardhat configuration
│   ├── Dockerfile             # Docker cho blockchain
│   └── start-blockchain.sh    # Script khởi động
├── frontend/                   # React app
│   ├── src/
│   │   ├── App.jsx            # Component chính
│   │   ├── App.css            # Styles
│   │   └── contracts/         # Contract ABI và address
│   ├── Dockerfile             # Docker cho frontend
│   └── nginx.conf             # Nginx config
├── docker-compose.yml         # Docker orchestration
└── README.md                  # Hướng dẫn này
```

## 🚀 Cài đặt và Chạy

### Yêu cầu hệ thống

- Docker và Docker Compose
- Node.js 16+ (để develop local)
- MetaMask extension

### 1. Clone repository

```bash
git clone <repository-url>
cd zombie-game
```

### 2. Chạy với Docker (Khuyến nghị)

```bash
# Chạy toàn bộ hệ thống
docker-compose up -d

# Xem logs
docker-compose logs -f

# Dừng hệ thống
docker-compose down
```

Sau khi chạy:
- **Frontend**: http://localhost:3000
- **Blockchain RPC**: http://localhost:8545

### 3. Chạy local development

#### Blockchain (Hardhat)

```bash
cd blockchain

# Cài đặt dependencies
npm install

# Chạy Hardhat node
npx hardhat node

# Deploy contract (terminal mới)
npx hardhat run scripts/deploy.js --network localhost

# Chạy tests
npx hardhat test
```

#### Frontend (React)

```bash
cd frontend

# Cài đặt dependencies
npm install

# Chạy development server
npm run dev
```

## 🌐 Deploy lên Testnet (Sepolia)

### 1. Chuẩn bị

Tạo file `.env` trong thư mục `blockchain`:

```env
PRIVATE_KEY=your_private_key_here
ALCHEMY_API_URL=https://eth-sepolia.g.alchemy.com/v2/your_api_key
ETHERSCAN_API_KEY=your_etherscan_api_key
```

### 2. Deploy contract

```bash
cd blockchain

# Deploy lên Sepolia
npx hardhat run scripts/deploy.js --network sepolia

# Verify contract trên Etherscan
npx hardhat verify --network sepolia <CONTRACT_ADDRESS>
```

### 3. Cập nhật frontend

Cập nhật file `frontend/src/contracts/ZombieGame.json`:

```json
{
  "address": "0x...", // Địa chỉ contract đã deploy
  "network": "sepolia",
  "chainId": 11155111,
  "deployedAt": "2024-01-01T00:00:00.000Z"
}
```

### 4. Build và deploy frontend

```bash
cd frontend

# Build production
npm run build

# Deploy lên hosting (Vercel, Netlify, etc.)
# Hoặc sử dụng Docker
docker build -t zombie-frontend .
docker run -p 3000:3000 zombie-frontend
```

## 🎯 Cách chơi

1. **Kết nối MetaMask**: Click "Kết nối MetaMask" và chọn Sepolia network
2. **Tạo Zombie**: Click "Tạo Zombie" để mint zombie đầu tiên
3. **Xem Zombie**: Xem thông tin zombie trong danh sách
4. **Đấu Zombie**: Nhập ID của 2 zombie để đấu
5. **Theo dõi kết quả**: Zombie thắng sẽ tăng level và wins

## 🔧 Smart Contract

### ZombieGame.sol

- **ERC721**: Standard NFT với OpenZeppelin
- **Struct Zombie**: id, dna, level, wins, losses, readyTime
- **Functions**:
  - `createZombie(dna)`: Tạo zombie mới
  - `battle(attackerId, defenderId)`: Đấu 2 zombie
  - `getZombie(id)`: Lấy thông tin zombie
  - `getZombiesByOwner(owner)`: Lấy zombie của owner

### Events

- `ZombieCreated`: Khi tạo zombie mới
- `BattleResult`: Khi kết thúc trận đấu

## 🐳 Docker Configuration

### Blockchain Service

- **Image**: Node.js 18 Alpine
- **Port**: 8545 (Hardhat node)
- **Features**: Auto deploy contract khi khởi động

### Frontend Service

- **Image**: Nginx với React build
- **Port**: 3000
- **Features**: Proxy API calls đến blockchain service

## 🔒 Bảo mật

- **Access Control**: Chỉ owner mới có thể tạo zombie
- **Battle Rules**: Không thể đấu với zombie của chính mình
- **Cooldown**: 1 giờ cooldown giữa các trận đấu
- **Limits**: Tối đa 10 zombie mỗi address

## 🧪 Testing

```bash
cd blockchain

# Chạy tất cả tests
npx hardhat test

# Chạy test với coverage
npx hardhat coverage

# Chạy test specific
npx hardhat test test/zombie-test.js
```

## 📊 Gas Optimization

- Sử dụng `uint32` cho level, wins, losses
- Pack struct để tiết kiệm storage
- Events thay vì storage cho logs
- Optimizer enabled với 200 runs

## 🚨 Troubleshooting

### MetaMask không kết nối được

1. Kiểm tra network (Sepolia)
2. Reset account trong MetaMask
3. Kiểm tra contract address

### Contract không deploy được

1. Kiểm tra private key và API key
2. Đảm bảo có đủ ETH cho gas
3. Kiểm tra network configuration

### Frontend không load được

1. Kiểm tra contract address trong JSON
2. Kiểm tra network ID
3. Xem console logs để debug

## 🤝 Contributing

1. Fork repository
2. Tạo feature branch
3. Commit changes
4. Push và tạo Pull Request

## 📄 License

MIT License - xem file LICENSE để biết thêm chi tiết.

## 📞 Support

Nếu gặp vấn đề, hãy tạo issue trên GitHub hoặc liên hệ qua email.

---

**Chúc bạn chơi game vui vẻ! 🎮🧟‍♂️**
