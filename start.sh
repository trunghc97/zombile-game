#!/bin/bash

echo "🧟‍♂️ Zombie Game - Docker Compose Manager"
echo "========================================"

case "$1" in
  "start")
    echo "🚀 Khởi động Zombie Game..."
    docker-compose up --build -d
    echo "✅ Đã khởi động thành công!"
    echo "🌐 Frontend: http://localhost:3000"
    echo "🔗 Blockchain: http://localhost:8545"
    echo "📍 Contract: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0"
    echo "💰 Ví của bạn: 0xcf87fc327B737BB8d73C10Ca3245E8002cF8b2BD (5 ETH)"
    ;;
  "stop")
    echo "🛑 Dừng Zombie Game..."
    docker-compose down
    echo "✅ Đã dừng thành công!"
    ;;
  "restart")
    echo "🔄 Khởi động lại Zombie Game..."
    docker-compose down
    docker-compose up --build -d
    echo "✅ Đã khởi động lại thành công!"
    ;;
  "logs")
    echo "📋 Xem logs..."
    docker-compose logs -f
    ;;
  "status")
    echo "📊 Trạng thái containers..."
    docker-compose ps
    ;;
  "clean")
    echo "🧹 Dọn dẹp containers và images..."
    docker-compose down -v
    docker system prune -f
    echo "✅ Đã dọn dẹp thành công!"
    ;;
  *)
    echo "Sử dụng: $0 {start|stop|restart|logs|status|clean}"
    echo ""
    echo "Commands:"
    echo "  start   - Khởi động Zombie Game"
    echo "  stop    - Dừng Zombie Game"
    echo "  restart - Khởi động lại Zombie Game"
    echo "  logs    - Xem logs"
    echo "  status  - Xem trạng thái"
    echo "  clean   - Dọn dẹp containers"
    ;;
esac
