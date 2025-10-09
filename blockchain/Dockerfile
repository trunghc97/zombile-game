# Sử dụng Node.js 20 LTS (Hardhat hỗ trợ tốt hơn)
FROM node:20-alpine

# Cài đặt các dependencies cần thiết
RUN apk add --no-cache git python3 make g++

# Tạo thư mục làm việc
WORKDIR /app

# Copy package files
COPY package*.json ./

# Cài đặt dependencies với retry và timeout
RUN npm install --timeout=300000 --retry=3

# Copy source code
COPY . .

# Expose port cho Hardhat node
EXPOSE 8545

# Script để chạy Hardhat node và deploy contract
COPY start-blockchain.sh /start-blockchain.sh
RUN chmod +x /start-blockchain.sh

# Chạy script khởi động
CMD ["/start-blockchain.sh"]
