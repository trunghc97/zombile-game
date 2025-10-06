// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title ZombieGame
 * @dev NFT game contract cho Zombie Battle
 * Mỗi Zombie có id, dna, level, wins, losses
 * Người chơi có thể tạo Zombie và đấu với nhau
 */
contract ZombieGame is ERC721, Ownable {
    using Counters for Counters.Counter;
    
    Counters.Counter private _zombieIds;
    
    // Struct chứa thông tin của mỗi Zombie
    struct Zombie {
        uint256 id;
        uint256 dna;
        uint32 level;
        uint32 wins;
        uint32 losses;
        uint256 readyTime; // Thời gian có thể đấu tiếp
    }
    
    // Mapping từ zombieId đến Zombie struct
    mapping(uint256 => Zombie) public zombies;
    
    // Mapping từ owner address đến số lượng zombie
    mapping(address => uint256) public ownerZombieCount;
    
    // Events
    event ZombieCreated(uint256 indexed zombieId, address indexed owner, uint256 dna);
    event BattleResult(uint256 indexed attackerId, uint256 indexed defenderId, bool attackerWins);
    
    // Cooldown time giữa các trận đấu (1 giờ)
    uint256 public constant COOLDOWN_TIME = 1 hours;
    
    constructor() ERC721("Zombie Battle", "ZOMBIE") {}
    
    /**
     * @dev Tạo zombie mới cho người gọi hàm
     * @param _dna DNA của zombie (số ngẫu nhiên)
     */
    function createZombie(uint256 _dna) public {
        require(ownerZombieCount[msg.sender] < 10, unicode"Mỗi người chỉ được tạo tối đa 10 zombie");
        
        _zombieIds.increment();
        uint256 newZombieId = _zombieIds.current();
        
        // Tạo zombie mới
        zombies[newZombieId] = Zombie({
            id: newZombieId,
            dna: _dna,
            level: 1,
            wins: 0,
            losses: 0,
            readyTime: block.timestamp
        });
        
        // Mint NFT cho người gọi
        _safeMint(msg.sender, newZombieId);
        ownerZombieCount[msg.sender]++;
        
        emit ZombieCreated(newZombieId, msg.sender, _dna);
    }
    
    /**
     * @dev Đấu giữa 2 zombie
     * @param _attackerId ID của zombie tấn công
     * @param _defenderId ID của zombie phòng thủ
     */
    function battle(uint256 _attackerId, uint256 _defenderId) public {
        require(ownerOf(_attackerId) == msg.sender, unicode"Bạn không sở hữu zombie tấn công");
        require(ownerOf(_defenderId) != msg.sender, unicode"Không thể đấu với zombie của chính mình");
        require(zombies[_attackerId].readyTime <= block.timestamp, unicode"Zombie chưa sẵn sàng đấu");
        require(zombies[_defenderId].readyTime <= block.timestamp, unicode"Zombie đối thủ chưa sẵn sàng đấu");
        
        Zombie storage attacker = zombies[_attackerId];
        Zombie storage defender = zombies[_defenderId];
        
        // Tính power: dna % 100 + level
        uint256 attackerPower = (attacker.dna % 100) + attacker.level;
        uint256 defenderPower = (defender.dna % 100) + defender.level;
        
        bool attackerWins = attackerPower >= defenderPower;
        
        if (attackerWins) {
            // Attacker thắng
            attacker.level++;
            attacker.wins++;
            defender.losses++;
        } else {
            // Defender thắng
            defender.level++;
            defender.wins++;
            attacker.losses++;
        }
        
        // Set cooldown time
        attacker.readyTime = block.timestamp + COOLDOWN_TIME;
        defender.readyTime = block.timestamp + COOLDOWN_TIME;
        
        emit BattleResult(_attackerId, _defenderId, attackerWins);
    }
    
    /**
     * @dev Lấy thông tin zombie
     * @param _zombieId ID của zombie
     * @return Zombie struct
     */
    function getZombie(uint256 _zombieId) public view returns (Zombie memory) {
        return zombies[_zombieId];
    }
    
    /**
     * @dev Lấy danh sách zombie của một owner
     * @param _owner Địa chỉ của owner
     * @return Array các zombie ID
     */
    function getZombiesByOwner(address _owner) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](ownerZombieCount[_owner]);
        uint256 counter = 0;
        
        for (uint256 i = 1; i <= _zombieIds.current(); i++) {
            if (ownerOf(i) == _owner) {
                result[counter] = i;
                counter++;
            }
        }
        
        return result;
    }
    
    /**
     * @dev Lấy tổng số zombie đã tạo
     * @return Tổng số zombie
     */
    function getTotalZombies() public view returns (uint256) {
        return _zombieIds.current();
    }
    
    /**
     * @dev Override _beforeTokenTransfer để cập nhật ownerZombieCount
     */
    function _beforeTokenTransfer(
        address from,
        address to,
        uint256 tokenId,
        uint256 batchSize
    ) internal override {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
        
        if (from != address(0)) {
            ownerZombieCount[from]--;
        }
        if (to != address(0)) {
            ownerZombieCount[to]++;
        }
    }
}
