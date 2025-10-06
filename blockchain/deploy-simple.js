const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Bắt đầu deploy ZombieGame contract...");
  
  try {
    // Lấy contract factory
    const ZombieGame = await ethers.getContractFactory("ZombieGame");
    
    // Deploy contract
    console.log("📝 Đang deploy contract...");
    const zombieGame = await ZombieGame.deploy();
    
    // Chờ contract được deploy
    await zombieGame.deployed();
    
    console.log("✅ ZombieGame contract đã được deploy!");
    console.log("📍 Contract address:", zombieGame.address);
    
    // Tạo một zombie mẫu để test
    console.log("\n🎮 Tạo zombie mẫu...");
    const [owner] = await ethers.getSigners();
    const randomDna = Math.floor(Math.random() * 1000000);
    
    const tx = await zombieGame.createZombie(randomDna);
    await tx.wait();
    
    console.log("✅ Đã tạo zombie mẫu với DNA:", randomDna);
    console.log("👤 Owner:", owner.address);
    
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
