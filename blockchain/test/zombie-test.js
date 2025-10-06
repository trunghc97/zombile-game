const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("ZombieGame", function () {
  let zombieGame;
  let owner;
  let addr1;
  let addr2;

  beforeEach(async function () {
    // Lấy signers
    [owner, addr1, addr2] = await ethers.getSigners();
    
    // Deploy contract
    const ZombieGame = await ethers.getContractFactory("ZombieGame");
    zombieGame = await ZombieGame.deploy();
    await zombieGame.deployed();
  });

  describe("Deployment", function () {
    it("Should set the right owner", async function () {
      expect(await zombieGame.owner()).to.equal(owner.address);
    });

    it("Should have correct name and symbol", async function () {
      expect(await zombieGame.name()).to.equal("Zombie Battle");
      expect(await zombieGame.symbol()).to.equal("ZOMBIE");
    });
  });

  describe("Create Zombie", function () {
    it("Should create a zombie successfully", async function () {
      const dna = 123456;
      
      await expect(zombieGame.createZombie(dna))
        .to.emit(zombieGame, "ZombieCreated")
        .withArgs(1, owner.address, dna);
      
      const zombie = await zombieGame.getZombie(1);
      expect(zombie.id).to.equal(1);
      expect(zombie.dna).to.equal(dna);
      expect(zombie.level).to.equal(1);
      expect(zombie.wins).to.equal(0);
      expect(zombie.losses).to.equal(0);
      
      expect(await zombieGame.ownerOf(1)).to.equal(owner.address);
      expect(await zombieGame.ownerZombieCount(owner.address)).to.equal(1);
    });

    it("Should not allow creating more than 10 zombies per address", async function () {
      // Tạo 10 zombie
      for (let i = 0; i < 10; i++) {
        await zombieGame.createZombie(i * 1000);
      }
      
      // Cố gắng tạo zombie thứ 11
      await expect(zombieGame.createZombie(10000))
        .to.be.revertedWith("Mỗi người chỉ được tạo tối đa 10 zombie");
    });
  });

  describe("Battle", function () {
    let attackerId, defenderId;

    beforeEach(async function () {
      // Tạo 2 zombie cho 2 người chơi khác nhau
      await zombieGame.createZombie(100000); // Attacker có DNA cao
      await zombieGame.connect(addr1).createZombie(50000); // Defender có DNA thấp
      
      attackerId = 1;
      defenderId = 2;
    });

    it("Should allow battle between different owners", async function () {
      await expect(zombieGame.battle(attackerId, defenderId))
        .to.emit(zombieGame, "BattleResult")
        .withArgs(attackerId, defenderId, true); // Attacker thắng vì DNA cao hơn
      
      const attacker = await zombieGame.getZombie(attackerId);
      const defender = await zombieGame.getZombie(defenderId);
      
      expect(attacker.level).to.equal(2); // Level tăng
      expect(attacker.wins).to.equal(1); // Wins tăng
      expect(defender.losses).to.equal(1); // Losses tăng
    });

    it("Should not allow battle with own zombie", async function () {
      await expect(zombieGame.battle(attackerId, attackerId))
        .to.be.revertedWith("Không thể đấu với zombie của chính mình");
    });

    it("Should not allow battle if not owner of attacker", async function () {
      await expect(zombieGame.connect(addr1).battle(attackerId, defenderId))
        .to.be.revertedWith("Bạn không sở hữu zombie tấn công");
    });

    it("Should respect cooldown time", async function () {
      await zombieGame.battle(attackerId, defenderId);
      
      // Cố gắng đấu ngay lập tức
      await expect(zombieGame.battle(attackerId, defenderId))
        .to.be.revertedWith("Zombie chưa sẵn sàng đấu");
    });
  });

  describe("Getters", function () {
    it("Should return correct zombie info", async function () {
      const dna = 999999;
      await zombieGame.createZombie(dna);
      
      const zombie = await zombieGame.getZombie(1);
      expect(zombie.id).to.equal(1);
      expect(zombie.dna).to.equal(dna);
      expect(zombie.level).to.equal(1);
    });

    it("Should return zombies by owner", async function () {
      await zombieGame.createZombie(100);
      await zombieGame.createZombie(200);
      await zombieGame.connect(addr1).createZombie(300);
      
      const ownerZombies = await zombieGame.getZombiesByOwner(owner.address);
      const addr1Zombies = await zombieGame.getZombiesByOwner(addr1.address);
      
      expect(ownerZombies.length).to.equal(2);
      expect(addr1Zombies.length).to.equal(1);
      expect(ownerZombies[0]).to.equal(1);
      expect(ownerZombies[1]).to.equal(2);
      expect(addr1Zombies[0]).to.equal(3);
    });

    it("Should return total zombies count", async function () {
      expect(await zombieGame.getTotalZombies()).to.equal(0);
      
      await zombieGame.createZombie(100);
      expect(await zombieGame.getTotalZombies()).to.equal(1);
      
      await zombieGame.createZombie(200);
      expect(await zombieGame.getTotalZombies()).to.equal(2);
    });
  });
});
