const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Khởi động localhost network...");
  
  try {
    // Lấy signer và kiểm tra balance
    const [deployer] = await ethers.getSigners();
    console.log("👤 Deploying với tài khoản:", deployer.address);
    
    const balance = await deployer.getBalance();
    console.log("💰 Balance:", ethers.utils.formatEther(balance), "ETH");
    
    // Lấy contract factory
    const ZombieGame = await ethers.getContractFactory("ZombieGame");
    
    // Deploy contract
    console.log("📝 Đang deploy contract...");
    const zombieGame = await ZombieGame.deploy({
      gasLimit: 3000000
    });
    
    // Chờ contract được deploy
    await zombieGame.deployed();
    
    console.log("✅ ZombieGame contract đã được deploy!");
    console.log("📍 Contract address:", zombieGame.address);
    
    // Tạo một zombie mẫu để test
    console.log("\n🎮 Tạo zombie mẫu...");
    const randomDna = Math.floor(Math.random() * 1000000);
    
    const tx = await zombieGame.createZombie(randomDna, {
      gasLimit: 500000
    });
    await tx.wait();
    
    console.log("✅ Đã tạo zombie mẫu với DNA:", randomDna);
    console.log("👤 Owner:", deployer.address);
    
    // Cung cấp ETH cho ví của bạn
    const yourWallet = "0xcf87fc327B737BB8d73C10Ca3245E8002cF8b2BD";
    const amount = ethers.utils.parseEther("5.0");
    console.log(`💸 Đang gửi 5 ETH đến ${yourWallet}...`);
    
    const fundTx = await deployer.sendTransaction({
      to: yourWallet,
      value: amount,
      gasLimit: 21000
    });
    await fundTx.wait();
    
    const yourBalance = await ethers.provider.getBalance(yourWallet);
    console.log(`✅ Đã gửi thành công! Balance của ví bạn: ${ethers.utils.formatEther(yourBalance)} ETH`);
    
    // Lưu contract address vào file để frontend sử dụng
    const fs = require('fs');
    const contractInfo = {
      address: zombieGame.address,
      network: "localhost",
      chainId: 31337,
      deployedAt: new Date().toISOString()
    };
    
    // Tạo thư mục nếu chưa có
    if (!fs.existsSync('../frontend/src/contracts')) {
      fs.mkdirSync('../frontend/src/contracts', { recursive: true });
    }
    
    fs.writeFileSync(
      '../frontend/src/contracts/ZombieGame.json', 
      JSON.stringify(contractInfo, null, 2)
    );
    
    console.log("💾 Đã lưu contract info vào frontend/src/contracts/ZombieGame.json");
    console.log("\n🌐 Bây giờ bạn có thể:");
    console.log("1. Chạy frontend: cd ../frontend && npm run dev");
    console.log("2. Kết nối MetaMask với mạng localhost (chainId: 31337)");
    console.log("3. Sử dụng địa chỉ ví: 0xcf87fc327B737BB8d73C10Ca3245E8002cF8b2BD");
    
  } catch (error) {
    console.error("❌ Lỗi:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Lỗi:", error);
    process.exit(1);
  });
