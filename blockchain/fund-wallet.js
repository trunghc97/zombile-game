const { ethers } = require("hardhat");

async function main() {
  console.log("💰 Cung cấp ETH cho ví của bạn...");
  
  try {
    // Lấy signer (tài khoản có 10,000 ETH từ hardhat)
    const [deployer] = await ethers.getSigners();
    console.log("👤 Tài khoản deployer:", deployer.address);
    console.log("💰 Balance deployer:", ethers.utils.formatEther(await deployer.getBalance()), "ETH");
    
    // Địa chỉ ví của bạn
    const yourWallet = "0xcf87fc327B737BB8d73C10Ca3245E8002cF8b2BD";
    
    // Gửi 5 ETH cho ví của bạn
    const amount = ethers.utils.parseEther("5.0");
    console.log(`💸 Đang gửi 5 ETH đến ${yourWallet}...`);
    
    const tx = await deployer.sendTransaction({
      to: yourWallet,
      value: amount,
      gasLimit: 21000
    });
    
    await tx.wait();
    
    // Kiểm tra balance của ví bạn
    const balance = await ethers.provider.getBalance(yourWallet);
    console.log(`✅ Đã gửi thành công!`);
    console.log(`💰 Balance của ví bạn: ${ethers.utils.formatEther(balance)} ETH`);
    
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
