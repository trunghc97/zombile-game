const { ethers } = require("hardhat");

async function main() {
  console.log("🚀 Bắt đầu deploy ZombieGame contract...");
  
  // Lấy contract factory
  const ZombieGame = await ethers.getContractFactory("ZombieGame");
  
  // Deploy contract
  console.log("📝 Đang deploy contract...");
  const zombieGame = await ZombieGame.deploy();
  
  // Chờ contract được deploy
  await zombieGame.deployed();
  
  console.log("✅ ZombieGame contract đã được deploy!");
  console.log("📍 Contract address:", zombieGame.address);
  console.log("🔗 Network:", network.name);
  console.log("⛽ Gas used:", (await zombieGame.deployTransaction.wait()).gasUsed.toString());
  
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
  const path = require('path');
  const contractInfo = {
    address: zombieGame.address,
    network: network.name,
    chainId: network.config.chainId,
    deployedAt: new Date().toISOString()
  };
  
  const candidatePaths = [
    path.resolve(__dirname, '../../frontend/src/contracts/ZombieGame.json'),
    path.resolve(__dirname, '../../../frontend/src/contracts/ZombieGame.json'),
    path.resolve('/workspace/frontend/src/contracts/ZombieGame.json'),
    path.resolve('/app/../frontend/src/contracts/ZombieGame.json')
  ];

  let saved = false;
  for (const p of candidatePaths) {
    try {
      // đảm bảo thư mục tồn tại
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, JSON.stringify(contractInfo, null, 2));
      console.log(`💾 Đã lưu contract info vào ${p}`);
      saved = true;
      break;
    } catch (e) {
      // thử path tiếp theo
    }
  }

  if (!saved) {
    console.warn('⚠️ Không thể ghi file contract info vào frontend. Hãy cập nhật thủ công:', contractInfo);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Lỗi khi deploy:", error);
    process.exit(1);
  });
