import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import contractInfo from './contracts/ZombieGame.json';
import contractABI from './contracts/ZombieGameABI.json';
import './App.css';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [zombies, setZombies] = useState([]);
  const [allZombies, setAllZombies] = useState([]);
  const [allLoading, setAllLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [attackerId, setAttackerId] = useState('');
  const [defenderId, setDefenderId] = useState('');

  // Kết nối MetaMask
  const connectWallet = async () => {
    try {
      if (window.ethereum) {
        const accounts = await window.ethereum.request({
          method: 'eth_requestAccounts'
        });
        setAccount(accounts[0]);
        
        // Đảm bảo đúng mạng (chainId khớp với contractInfo.chainId)
        const expectedChainId = Number(contractInfo.chainId || 31337);
        const hexChainId = '0x' + expectedChainId.toString(16);

        try {
          const tmpProvider = new ethers.BrowserProvider(window.ethereum);
          const network = await tmpProvider.getNetwork();
          const currentChainId = Number(network.chainId);
          if (currentChainId !== expectedChainId) {
            try {
              await window.ethereum.request({
                method: 'wallet_switchEthereumChain',
                params: [{ chainId: hexChainId }]
              });
            } catch (switchErr) {
              // Nếu mạng chưa được thêm trong MetaMask, thêm mới
              if (switchErr?.code === 4902 || switchErr?.data?.originalError?.code === 4902) {
                await window.ethereum.request({
                  method: 'wallet_addEthereumChain',
                  params: [{
                    chainId: hexChainId,
                    chainName: contractInfo.network || 'Localhost 31337',
                    nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                    rpcUrls: ['http://localhost:8545'],
                    blockExplorerUrls: []
                  }]
                });
              } else {
                throw switchErr;
              }
            }
          }
        } catch (netErr) {
          console.error('Lỗi kiểm tra/switch mạng:', netErr);
          setMessage('❌ Vui lòng chuyển MetaMask sang mạng 31337 (localhost).');
          return;
        }

        // Tạo provider và contract instance với ethers v6
        const provider = new ethers.BrowserProvider(window.ethereum);
        setProvider(provider);
        
        const signer = await provider.getSigner();
        const contract = new ethers.Contract(
          contractInfo.address,
          contractABI,
          signer
        );
        setContract(contract);
        
        setMessage('✅ Đã kết nối MetaMask thành công!');
        loadZombies(contract, accounts[0]);
        loadAllZombies(contract);
      } else {
        setMessage('❌ Vui lòng cài đặt MetaMask!');
      }
    } catch (error) {
      console.error('Lỗi kết nối MetaMask:', error);
      setMessage('❌ Lỗi kết nối MetaMask: ' + error.message);
    }
  };

  // Load toàn bộ zombies của tất cả người chơi
  const loadAllZombies = async (contractInstance) => {
    if (!contractInstance) return;
    setAllLoading(true);
    try {
      const total = await contractInstance.getTotalZombies();
      const totalNum = Number(total);
      if (!Number.isFinite(totalNum) || totalNum <= 0) {
        setAllZombies([]);
        setAllLoading(false);
        return;
      }
      const ids = Array.from({ length: totalNum }, (_, i) => i + 1);
      const zombiePromises = ids.map((id) => contractInstance.getZombie(id));
      const ownerPromises = ids.map((id) => contractInstance.ownerOf(id).catch(() => '0x'));
      const [zombieData, owners] = await Promise.all([
        Promise.all(zombiePromises),
        Promise.all(ownerPromises)
      ]);

      const formatted = zombieData.map((z, idx) => ({
        id: z.id.toString(),
        dna: z.dna.toString(),
        level: z.level.toString(),
        wins: z.wins.toString(),
        losses: z.losses.toString(),
        readyTime: z.readyTime.toString(),
        isReady: parseInt(z.readyTime) <= Math.floor(Date.now() / 1000),
        owner: owners[idx]
      }));
      setAllZombies(formatted);
    } catch (err) {
      console.error('Lỗi load tất cả zombies:', err);
    }
    setAllLoading(false);
  };

  // Load danh sách zombie của user
  const loadZombies = async (contractInstance, userAccount) => {
    try {
      const zombieIds = await contractInstance.getZombiesByOwner(userAccount);
      const zombiePromises = zombieIds.map(id => contractInstance.getZombie(id));
      const zombieData = await Promise.all(zombiePromises);
      
      const formattedZombies = zombieData.map((zombie, index) => ({
        id: zombie.id.toString(),
        dna: zombie.dna.toString(),
        level: zombie.level.toString(),
        wins: zombie.wins.toString(),
        losses: zombie.losses.toString(),
        readyTime: zombie.readyTime.toString(),
        isReady: parseInt(zombie.readyTime) <= Math.floor(Date.now() / 1000)
      }));
      
      setZombies(formattedZombies);
    } catch (error) {
      console.error('Lỗi load zombies:', error);
      const isBadData = error?.code === 'BAD_DATA' || /could not decode result data/i.test(String(error?.message || ''));
      if (isBadData) {
        setMessage(
          `❌ Lỗi load danh sách zombie: Có thể sai mạng hoặc địa chỉ contract. Hãy chuyển MetaMask sang mạng ${contractInfo.network || 'localhost'} (chainId ${contractInfo.chainId}) và đảm bảo đã deploy đúng địa chỉ ${contractInfo.address}.`
        );
      } else {
        setMessage('❌ Lỗi load danh sách zombie: ' + error.message);
      }
    }
  };

  // Tạo zombie mới
  const createZombie = async () => {
    if (!contract) {
      setMessage('❌ Vui lòng kết nối MetaMask trước!');
      return;
    }

    setLoading(true);
    try {
      const randomDna = Math.floor(Math.random() * 1000000);
      // Legacy tx để tránh MetaMask kẹt Review alert trên local
      const network = await provider.getNetwork();
      const isLocal = Number(network.chainId) === 31337;
      // Dùng legacy tx type:0 và gasPrice cực nhỏ để tránh kẹt popup
      const gasPrice = isLocal ? 1n : (await provider.getFeeData()).gasPrice || ethers.parseUnits('1', 'gwei');
      const estimated = await contract.createZombie.estimateGas(randomDna).catch(() => null);
      const gasLimit = estimated ? estimated + (estimated / 5n) : 300000n; // +20% hoặc fallback
      const tx = await contract.createZombie(randomDna, {
        type: 0,
        gasPrice,
        gasLimit
      });
      await tx.wait();
      
      setMessage('✅ Đã tạo zombie thành công! DNA: ' + randomDna);
      loadZombies(contract, account);
      loadAllZombies(contract);
    } catch (error) {
      console.error('Lỗi tạo zombie:', error);
      setMessage('❌ Lỗi tạo zombie: ' + error.message);
    }
    setLoading(false);
  };

  // Đấu zombie
  const battleZombies = async () => {
    if (!contract) {
      setMessage('❌ Vui lòng kết nối MetaMask trước!');
      return;
    }

    if (!attackerId || !defenderId) {
      setMessage('❌ Vui lòng nhập ID của cả 2 zombie!');
      return;
    }

    setLoading(true);
    try {
      // Validate IDs
      const attacker = Number(attackerId);
      const defender = Number(defenderId);
      if (!Number.isInteger(attacker) || !Number.isInteger(defender) || attacker <= 0 || defender <= 0) {
        setMessage('❌ ID không hợp lệ. Vui lòng nhập số nguyên dương.');
        setLoading(false);
        return;
      }

      const total = await contract.getTotalZombies();
      if (attacker > Number(total) || defender > Number(total)) {
        setMessage('❌ Token ID không tồn tại. Vui lòng kiểm tra lại.');
        setLoading(false);
        return;
      }

      // Ownership checks
      const attackerOwner = await contract.ownerOf(attacker);
      const defenderOwner = await contract.ownerOf(defender);
      if (attackerOwner.toLowerCase() !== account.toLowerCase()) {
        setMessage('❌ Bạn phải sở hữu zombie tấn công.');
        setLoading(false);
        return;
      }
      if (defenderOwner.toLowerCase() === account.toLowerCase()) {
        setMessage('❌ Không thể đấu với zombie của chính mình.');
        setLoading(false);
        return;
      }

      // Ready time checks
      const attackerInfo = await contract.getZombie(attacker);
      const defenderInfo = await contract.getZombie(defender);
      const now = Math.floor(Date.now() / 1000);
      if (Number(attackerInfo.readyTime) > now) {
        setMessage('❌ Zombie tấn công chưa sẵn sàng.');
        setLoading(false);
        return;
      }
      if (Number(defenderInfo.readyTime) > now) {
        setMessage('❌ Zombie đối thủ chưa sẵn sàng.');
        setLoading(false);
        return;
      }

      const network = await provider.getNetwork();
      const isLocal = Number(network.chainId) === 31337;
      // Dùng legacy tx type:0 và gasPrice cực nhỏ để tránh kẹt popup
      const gasPrice = isLocal ? 1n : (await provider.getFeeData()).gasPrice || ethers.parseUnits('1', 'gwei');
      const estimated = await contract.battle.estimateGas(attacker, defender).catch(() => null);
      const gasLimit = estimated ? estimated + (estimated / 5n) : 300000n; // +20% hoặc fallback
      const tx = await contract.battle(attacker, defender, {
        type: 0,
        gasPrice,
        gasLimit
      });
      const receipt = await tx.wait();
      
      // Tìm event BattleResult trong receipt
      const battleEvent = receipt.events?.find(e => e.event === 'BattleResult');
      if (battleEvent) {
        const attackerWins = battleEvent.args.attackerWins;
        setMessage(attackerWins ? 
          `🎉 Zombie ${attackerId} thắng!` : 
          `💀 Zombie ${attackerId} thua! Zombie ${defenderId} thắng!`
        );
      } else {
        setMessage('✅ Trận đấu hoàn thành!');
      }
      
      loadZombies(contract, account);
      loadAllZombies(contract);
      setAttackerId('');
      setDefenderId('');
    } catch (error) {
      console.error('Lỗi đấu zombie:', error);
      const msg = String(error?.message || '');
      if (/invalid token id|ERC721/i.test(msg)) {
        setMessage('❌ Token ID không hợp lệ hoặc chưa tồn tại.');
      } else if (/ownerOf/i.test(msg)) {
        setMessage('❌ Kiểm tra quyền sở hữu zombie và thử lại.');
      } else if (/Internal JSON-RPC error/i.test(msg)) {
        setMessage('❌ Giao dịch bị từ chối do dữ liệu không hợp lệ (kiểm tra ID, quyền sở hữu, cooldown).');
      } else {
        setMessage('❌ Lỗi đấu zombie: ' + error.message);
      }
    }
    setLoading(false);
  };

  // Tính power của zombie
  const calculatePower = (dna, level) => {
    return (parseInt(dna) % 100) + parseInt(level);
  };

  // Format thời gian
  const formatTime = (timestamp) => {
    const date = new Date(parseInt(timestamp) * 1000);
    return date.toLocaleString('vi-VN');
  };

  // Kiểm tra cooldown
  const getCooldownTime = (readyTime) => {
    const now = Math.floor(Date.now() / 1000);
    const cooldown = parseInt(readyTime) - now;
    return cooldown > 0 ? cooldown : 0;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🧟‍♂️ Zombie Battle Game 🧟‍♀️</h1>
        <p>Game NFT Zombie Battle trên Blockchain</p>
      </header>

      <main className="App-main">
        {/* MetaMask Connection */}
        <div className="wallet-section">
          {!account ? (
            <button onClick={connectWallet} className="connect-btn">
              🔗 Kết nối MetaMask
            </button>
          ) : (
            <div className="wallet-info">
              <p>👤 Địa chỉ: {account.slice(0, 6)}...{account.slice(-4)}</p>
              <p>📍 Contract: {contractInfo.address || 'Chưa deploy'}</p>
            </div>
          )}
        </div>

        {/* Message Display */}
        {message && (
          <div className={`message ${message.includes('❌') ? 'error' : 'success'}`}>
            {message}
          </div>
        )}

        {/* Create Zombie */}
        <div className="action-section">
          <h2>🎮 Tạo Zombie Mới</h2>
          <button 
            onClick={createZombie} 
            disabled={loading || !account}
            className="action-btn"
          >
            {loading ? '⏳ Đang tạo...' : '🧟‍♂️ Tạo Zombie'}
          </button>
        </div>

        {/* Battle Section */}
        <div className="battle-section">
          <h2>⚔️ Đấu Zombie</h2>
          <div className="battle-form">
            <div className="input-group">
              <label>Zombie Tấn Công (ID):</label>
              <input
                type="number"
                value={attackerId}
                onChange={(e) => setAttackerId(e.target.value)}
                placeholder="Nhập ID zombie tấn công"
              />
            </div>
            <div className="input-group">
              <label>Zombie Phòng Thủ (ID):</label>
              <input
                type="number"
                value={defenderId}
                onChange={(e) => setDefenderId(e.target.value)}
                placeholder="Nhập ID zombie phòng thủ"
              />
            </div>
            <button 
              onClick={battleZombies}
              disabled={loading || !account || !attackerId || !defenderId}
              className="battle-btn"
            >
              {loading ? '⏳ Đang đấu...' : '⚔️ Bắt Đầu Đấu'}
            </button>
          </div>
        </div>

        {/* Zombies List */}
        <div className="zombies-section">
          <h2>🧟‍♂️ Zombie Của Bạn ({zombies.length})</h2>
          {zombies.length === 0 ? (
            <p>Chưa có zombie nào. Hãy tạo zombie đầu tiên!</p>
          ) : (
            <div className="zombies-grid">
              {zombies.map((zombie) => (
                <div key={zombie.id} className="zombie-card">
                  <h3>Zombie #{zombie.id}</h3>
                  <div className="zombie-stats">
                    <p><strong>DNA:</strong> {zombie.dna}</p>
                    <p><strong>Level:</strong> {zombie.level}</p>
                    <p><strong>Power:</strong> {calculatePower(zombie.dna, zombie.level)}</p>
                    <p><strong>Thắng:</strong> {zombie.wins}</p>
                    <p><strong>Thua:</strong> {zombie.losses}</p>
                    <p><strong>Trạng thái:</strong> 
                      {zombie.isReady ? ' ✅ Sẵn sàng' : ' ⏳ Cooldown'}
                    </p>
                    {!zombie.isReady && (
                      <p><strong>Cooldown:</strong> {getCooldownTime(zombie.readyTime)}s</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* All Zombies List */}
        <div className="zombies-section">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2>🌐 Tất Cả Zombies ({allZombies.length})</h2>
            <button onClick={() => loadAllZombies(contract)} disabled={!contract || allLoading} className="action-btn">
              {allLoading ? '⏳ Đang tải...' : '🔄 Tải lại'}
            </button>
          </div>
          {allZombies.length === 0 ? (
            <p>Chưa có zombie nào trên mạng.</p>
          ) : (
            <div className="zombies-grid">
              {allZombies.map((zombie) => (
                <div key={`all-${zombie.id}`} className="zombie-card">
                  <h3>Zombie #{zombie.id}</h3>
                  <div className="zombie-stats">
                    <p><strong>Owner:</strong> {zombie.owner && zombie.owner !== '0x' ? `${zombie.owner.slice(0, 6)}...${zombie.owner.slice(-4)}` : 'N/A'}</p>
                    <p><strong>DNA:</strong> {zombie.dna}</p>
                    <p><strong>Level:</strong> {zombie.level}</p>
                    <p><strong>Power:</strong> {calculatePower(zombie.dna, zombie.level)}</p>
                    <p><strong>Thắng:</strong> {zombie.wins}</p>
                    <p><strong>Thua:</strong> {zombie.losses}</p>
                    <p><strong>Trạng thái:</strong> {zombie.isReady ? ' ✅ Sẵn sàng' : ' ⏳ Cooldown'}</p>
                    {!zombie.isReady && (
                      <p><strong>Cooldown:</strong> {getCooldownTime(zombie.readyTime)}s</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Game Rules */}
        <div className="rules-section">
          <h2>📋 Luật Chơi</h2>
          <ul>
            <li>Mỗi người chỉ được tạo tối đa 10 zombie</li>
            <li>Power = (DNA % 100) + Level</li>
            <li>Zombie thắng sẽ tăng level và wins</li>
            <li>Zombie thua sẽ tăng losses</li>
            <li>Cooldown 1 giờ giữa các trận đấu</li>
            <li>Không thể đấu với zombie của chính mình</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

export default App;
