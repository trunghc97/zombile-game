#!/bin/bash

echo "🔧 Hướng dẫn cấu hình MetaMask cho Zombie Game"
echo "=============================================="
echo ""

echo "📋 Thông tin mạng blockchain:"
echo "• Chain ID: 31337"
echo "• RPC URL: http://localhost:8545"
echo "• Symbol: ETH"
echo "• Block Explorer: (không có)"
echo ""

echo "🔑 Tài khoản test có sẵn ETH:"
echo "• Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10,000 ETH)"
echo "• Private Key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
echo ""

echo "📍 Contract Address:"
echo "• ZombieGame: 0x5FbDB2315678afecb367f032d93F642f64180aa3"
echo ""

echo "🚀 Các bước cấu hình MetaMask:"
echo "1. Mở MetaMask extension"
echo "2. Click vào network dropdown (hiện tại có thể là Ethereum Mainnet)"
echo "3. Click 'Add network' hoặc 'Add network manually'"
echo "4. Nhập thông tin sau:"
echo "   - Network name: Localhost 31337"
echo "   - RPC URL: http://localhost:8545"
echo "   - Chain ID: 31337"
echo "   - Currency symbol: ETH"
echo "   - Block explorer URL: (để trống)"
echo "5. Click 'Save'"
echo ""

echo "🔐 Import tài khoản test (tùy chọn):"
echo "1. Click vào avatar MetaMask"
echo "2. Click 'Import account'"
echo "3. Chọn 'Private key'"
echo "4. Paste private key: 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80"
echo "5. Click 'Import'"
echo ""

echo "🌐 Truy cập ứng dụng:"
echo "• Frontend: http://localhost:3000"
echo "• Blockchain RPC: http://localhost:8545"
echo ""

echo "✅ Sau khi cấu hình xong:"
echo "1. Truy cập http://localhost:3000"
echo "2. Click 'Kết nối MetaMask'"
echo "3. Chọn mạng 'Localhost 31337'"
echo "4. Bắt đầu chơi game!"
echo ""

echo "🔍 Kiểm tra trạng thái services:"
docker-compose ps
