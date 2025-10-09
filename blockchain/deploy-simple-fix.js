const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Bắt đầu deploy ZombieGame contract...");
  
  try {
    // Lấy signer và kiểm tra balance
    const [deployer] = await ethers.getSigners();
    console.log("👤 Deploying với tài khoản:", deployer.address);
    
    const balance = await deployer.getBalance();
    console.log("💰 Balance:", ethers.utils.formatEther(balance), "ETH");
    
    if (balance === 0n) {
      throw new Error("❌ Tài khoản không có ETH! Hãy chạy 'npm run node' trước.");
    }
    
    // Lấy contract factory
    const ZombieGame = await ethers.getContractFactory("ZombieGame");
    
    // Deploy contract với gas limit cao hơn
    console.log("📝 Đang deploy contract...");
    const zombieGame = await ZombieGame.deploy({
      gasLimit: 3000000 // Tăng gas limit
    });
    
    // Chờ contract được deploy
    await zombieGame.deployed();
    
    console.log("✅ ZombieGame contract đã được deploy!");
    console.log("📍 Contract address:", zombieGame.address);
    
    // Tạo một zombie mẫu để test
    console.log("\n🎮 Tạo zombie mẫu...");
    const randomDna = Math.floor(Math.random() * 1000000);
    
    const tx = await zombieGame.createZombie(randomDna, {
      gasLimit: 500000 // Gas limit cho transaction
    });
    await tx.wait();
    
    console.log("✅ Đã tạo zombie mẫu với DNA:", randomDna);
    console.log("👤 Owner:", deployer.address);
    
    // Lưu contract address vào file để frontend sử dụng
    const fs = require('fs');
    const contractInfo = {
      address: zombieGame.address,
      network: "hardhat",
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
    
  } catch (error) {
    console.error("❌ Lỗi khi deploy:", error.message);
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Lỗi:", error);
    process.exit(1);
  });
