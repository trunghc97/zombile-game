#!/bin/sh

echo "📦 Cài đặt dependencies..."
npm ci || npm install

echo "🚀 Compile contracts..."
npx hardhat compile

echo "🚀 Khởi động Hardhat node..."

# Chạy Hardhat node trong background
npx hardhat node --hostname 0.0.0.0 --port 8545 &

# Đợi một chút để node khởi động
sleep 10

echo "📝 Deploy contract..."

# Deploy contract
npx hardhat run scripts/deploy.js --network localhost

echo "✅ Blockchain đã sẵn sàng!"
echo "📍 RPC URL: http://localhost:8545"
echo "🔗 Contract address đã được lưu trong frontend/src/contracts/ZombieGame.json"

# Giữ container chạy
tail -f /dev/null
