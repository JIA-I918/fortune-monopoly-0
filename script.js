const 初始金額 = 1000;
const 勝利金額 = 5000;
const 最大回合 = 20;
const 最高金額鍵 = 'fortune-monopoly-best-money';
const 最快通關鍵 = 'fortune-monopoly-best-round';

const 路線座標 = [
  [1, 1], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7],
  [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [7, 7],
  [7, 6], [7, 5], [7, 4], [7, 3], [7, 2], [7, 1],
  [6, 1], [5, 1], [4, 1], [3, 1], [2, 1],
];

const 棋盤 = [
  '出發',
  '獎勵',
  '機會',
  '商店',
  '命運',
  '禮物',
  '銀行',
  '稅務局',
  '幸運輪盤',
  '懲罰',
  '獎勵',
  '機會',
  '商店',
  '命運',
  '銀行',
  '禮物',
  '稅務局',
  '獎勵',
  '幸運輪盤',
  '懲罰',
  '機會',
  '命運',
  '禮物',
  '終點',
];

const 格子資料 = {
  出發: { 圖示: '🏁', 顏色: 'blue' },
  獎勵: { 圖示: '💰', 顏色: 'green' },
  機會: { 圖示: '❓', 顏色: 'yellow' },
  命運: { 圖示: '🔮', 顏色: 'blue' },
  禮物: { 圖示: '🎁', 顏色: 'red' },
  商店: { 圖示: '🏪', 顏色: 'green' },
  銀行: { 圖示: '🏦', 顏色: 'blue' },
  稅務局: { 圖示: '📄', 顏色: 'red' },
  幸運輪盤: { 圖示: '🎡', 顏色: 'yellow' },
  懲罰: { 圖示: '💀', 顏色: 'red' },
  終點: { 圖示: '🏆', 顏色: 'yellow' },
};

const 獎勵金額 = [200, 300, 400, 500];
const 懲罰金額 = [200, 300, 400, 500];

const 機會卡 = [
  { 標題: '中樂透', 金額: 500 },
  { 標題: '投資成功', 金額: 300 },
  { 標題: '找到寶藏', 金額: 400 },
  { 標題: '紅包收入', 金額: 250 },
  { 標題: '獎學金', 金額: 350 },
];

const 命運卡 = [
  { 標題: '股票大跌', 金額: -500 },
  { 標題: '手機壞掉', 金額: -300 },
  { 標題: '車輛維修', 金額: -400 },
  { 標題: '被罰款', 金額: -250 },
  { 標題: '信用卡盜刷', 金額: -350 },
];

const 突發選項 = {
  overtime: { 標題: '加班', 金額: 450, 訊息: '努力加班完成大案子，獲得 $450。' },
  rest: { 標題: '休息', 金額: 150, 訊息: '好好休息恢復精神，獲得 $150。' },
  slack: { 標題: '偷懶', 金額: -300, 訊息: '偷懶被抓到，扣除 $300。' },
};

const 狀態 = {
  金額: 初始金額,
  位置: 0,
  回合: 0,
  骰子: 1,
  遊戲狀態: '進行中',
  移動中: false,
  等待突發事件: false,
  角色: '🚗',
  角色名稱: '跑車',
  最高金額: Number(localStorage.getItem(最高金額鍵)) || 初始金額,
  最快通關: Number(localStorage.getItem(最快通關鍵)) || null,
};

const 元件 = {
  棋盤: document.getElementById('board'),
  金額: document.getElementById('money'),
  回合: document.getElementById('round'),
  位置: document.getElementById('position'),
  最高金額: document.getElementById('bestMoney'),
  最快通關: document.getElementById('bestRound'),
  目前角色: document.getElementById('currentCharacter'),
  訊息: document.getElementById('message'),
  擲骰按鈕: document.getElementById('rollButton'),
  重開按鈕: document.getElementById('resetButton'),
  骰子: document.getElementById('dice'),
  卡牌彈窗: document.getElementById('cardPopup'),
  彈窗圖示: document.getElementById('popupIcon'),
  彈窗類型: document.getElementById('popupKind'),
  彈窗標題: document.getElementById('popupTitle'),
  彈窗訊息: document.getElementById('popupMessage'),
  彈窗按鈕: document.getElementById('popupButton'),
  突發彈窗: document.getElementById('bossPopup'),
};

let 玩家;

function 金額格式(數字) {
  return `$${數字.toLocaleString('en-US')}`;
}

function 等待(毫秒) {
  return new Promise((resolve) => setTimeout(resolve, 毫秒));
}

function 隨機取出(清單) {
  return 清單[Math.floor(Math.random() * 清單.length)];
}

function 顯示訊息(文字) {
  元件.訊息.textContent = 文字;
}

function 建立棋盤() {
  棋盤.forEach((名稱, 索引) => {
    const [列, 欄] = 路線座標[索引];
    const 資料 = 格子資料[名稱];
    const 格子 = document.createElement('div');
    格子.className = `tile ${資料.顏色}`;
    格子.dataset.index = 索引;
    格子.style.gridRow = 列;
    格子.style.gridColumn = 欄;
    格子.innerHTML = `
      <span class="tile-number">${索引}</span>
      <span class="tile-icon">${資料.圖示}</span>
      <span class="tile-name">${名稱}</span>
    `;
    元件.棋盤.appendChild(格子);
  });

  玩家 = document.createElement('div');
  玩家.className = 'player';
  玩家.textContent = 狀態.角色;
  元件.棋盤.appendChild(玩家);
}

function 取得格子中心(索引) {
  const 格子 = 元件.棋盤.querySelector(`[data-index="${索引}"]`);
  const 棋盤範圍 = 元件.棋盤.getBoundingClientRect();
  const 格子範圍 = 格子.getBoundingClientRect();

  return {
    left: 格子範圍.left - 棋盤範圍.left + 格子範圍.width / 2,
    top: 格子範圍.top - 棋盤範圍.top + 格子範圍.height / 2,
  };
}

function 放置玩家(索引) {
  const 中心 = 取得格子中心(索引);
  玩家.style.left = `${中心.left}px`;
  玩家.style.top = `${中心.top}px`;

  document.querySelectorAll('.tile').forEach((格子) => {
    格子.classList.toggle('active', Number(格子.dataset.index) === 索引);
  });
}

async function 移動玩家(步數) {
  狀態.移動中 = true;

  for (let i = 0; i < 步數; i += 1) {
    狀態.位置 = (狀態.位置 + 1) % 棋盤.length;
    放置玩家(狀態.位置);
    玩家.classList.remove('jump');
    void 玩家.offsetWidth;
    玩家.classList.add('jump');
    更新畫面();
    await 等待(310);
  }

  狀態.移動中 = false;
}

function 更新紀錄(是否勝利) {
  if (狀態.金額 > 狀態.最高金額) {
    狀態.最高金額 = 狀態.金額;
    localStorage.setItem(最高金額鍵, String(狀態.最高金額));
  }

  if (是否勝利 && (!狀態.最快通關 || 狀態.回合 < 狀態.最快通關)) {
    狀態.最快通關 = 狀態.回合;
    localStorage.setItem(最快通關鍵, String(狀態.最快通關));
  }
}

function 更新畫面() {
  元件.金額.textContent = 金額格式(狀態.金額);
  元件.回合.textContent = 狀態.回合;
  元件.位置.textContent = 狀態.位置;
  元件.最高金額.textContent = 金額格式(狀態.最高金額);
  元件.最快通關.textContent = 狀態.最快通關 ? `${狀態.最快通關} 回合` : '尚未通關';
  元件.目前角色.textContent = `${狀態.角色} ${狀態.角色名稱}`;
  元件.擲骰按鈕.disabled = 狀態.遊戲狀態 !== '進行中' || 狀態.移動中 || 狀態.等待突發事件;
}

function 調整金額(金額) {
  狀態.金額 += 金額;
  更新紀錄(false);
  更新畫面();
}

function 顯示卡牌({ 圖示, 類型, 標題, 訊息 }) {
  元件.彈窗圖示.textContent = 圖示;
  元件.彈窗類型.textContent = 類型;
  元件.彈窗標題.textContent = 標題;
  元件.彈窗訊息.textContent = 訊息;
  元件.卡牌彈窗.classList.remove('hidden');
}

function 關閉卡牌() {
  元件.卡牌彈窗.classList.add('hidden');
}

function 處理格子(名稱) {
  if (名稱 === '獎勵') {
    const 金額 = 隨機取出(獎勵金額);
    調整金額(金額);
    顯示訊息(`獎勵格！獲得 ${金額格式(金額)}。`);
    return;
  }

  if (名稱 === '懲罰') {
    const 金額 = 隨機取出(懲罰金額);
    調整金額(-金額);
    顯示訊息(`懲罰格！扣除 ${金額格式(金額)}。`);
    return;
  }

  if (名稱 === '機會') {
    const 卡 = 隨機取出(機會卡);
    調整金額(卡.金額);
    顯示卡牌({
      圖示: '❓',
      類型: '機會卡',
      標題: 卡.標題,
      訊息: `好運來了！獲得 ${金額格式(卡.金額)}。`,
    });
    顯示訊息(`抽到機會卡：${卡.標題}。`);
    return;
  }

  if (名稱 === '命運') {
    const 卡 = 隨機取出(命運卡);
    調整金額(卡.金額);
    顯示卡牌({
      圖示: '🔮',
      類型: '命運卡',
      標題: 卡.標題,
      訊息: `命運考驗！扣除 ${金額格式(Math.abs(卡.金額))}。`,
    });
    顯示訊息(`抽到命運卡：${卡.標題}。`);
    return;
  }

  if (名稱 === '禮物') {
    調整金額(600);
    顯示訊息('打開禮物盒，獲得 $600！');
    return;
  }

  if (名稱 === '商店') {
    調整金額(-150);
    顯示訊息('逛商店買道具，花費 $150。');
    return;
  }

  if (名稱 === '銀行') {
    調整金額(300);
    顯示訊息('銀行利息入帳，獲得 $300。');
    return;
  }

  if (名稱 === '稅務局') {
    調整金額(-350);
    顯示訊息('稅務局收稅，扣除 $350。');
    return;
  }

  if (名稱 === '幸運輪盤') {
    const 金額 = 隨機取出([-300, -100, 200, 400, 700]);
    調整金額(金額);
    顯示訊息(金額 >= 0 ? `幸運輪盤轉到獎金，獲得 ${金額格式(金額)}！` : `幸運輪盤轉到損失，扣除 ${金額格式(Math.abs(金額))}。`);
    return;
  }

  if (名稱 === '終點') {
    調整金額(800);
    顯示訊息('抵達終點，獲得 $800！');
    return;
  }

  顯示訊息('回到出發點，新的旅程開始！');
}

function 結束遊戲(結果, 訊息) {
  狀態.遊戲狀態 = 結果;
  更新紀錄(結果 === '勝利');
  顯示訊息(訊息);
  顯示卡牌({
    圖示: 結果 === '勝利' ? '🏆' : '💀',
    類型: 結果,
    標題: 結果 === '勝利' ? '恭喜勝利！' : '挑戰失敗',
    訊息,
  });
}

function 檢查結束() {
  if (狀態.金額 >= 勝利金額) {
    結束遊戲('勝利', `金額達到 ${金額格式(狀態.金額)}，立即獲勝！`);
    return true;
  }

  if (狀態.金額 <= 0) {
    結束遊戲('失敗', '金額小於等於 $0，挑戰失敗。');
    return true;
  }

  if (狀態.回合 >= 最大回合) {
    結束遊戲('勝利', `完成 ${最大回合} 回合，成功通關！`);
    return true;
  }

  return false;
}

function 顯示突發事件() {
  if (狀態.回合 > 0 && 狀態.回合 % 5 === 0 && 狀態.回合 < 最大回合 && 狀態.遊戲狀態 === '進行中') {
    狀態.等待突發事件 = true;
    元件.突發彈窗.classList.remove('hidden');
    顯示訊息('突發事件！請選擇你的行動。');
    更新畫面();
    return true;
  }

  return false;
}

function 設定骰面(點數) {
  const 角度 = {
    1: 'rotateX(-18deg) rotateY(28deg)',
    2: 'rotateX(-108deg) rotateY(28deg)',
    3: 'rotateX(-18deg) rotateY(-62deg)',
    4: 'rotateX(-18deg) rotateY(118deg)',
    5: 'rotateX(72deg) rotateY(28deg)',
    6: 'rotateX(-18deg) rotateY(208deg)',
  };

  元件.骰子.style.transform = 角度[點數];
}

async function 擲骰子() {
  if (狀態.遊戲狀態 !== '進行中' || 狀態.移動中 || 狀態.等待突發事件) return;

  狀態.骰子 = Math.floor(Math.random() * 6) + 1;
  元件.擲骰按鈕.disabled = true;
  元件.骰子.classList.add('rolling');
  顯示訊息('骰子轉動中...');

  await 等待(850);
  元件.骰子.classList.remove('rolling');
  設定骰面(狀態.骰子);

  狀態.回合 += 1;
  顯示訊息(`擲出 ${狀態.骰子} 點，角色開始移動！`);
  更新畫面();

  await 移動玩家(狀態.骰子);

  處理格子(棋盤[狀態.位置]);
  更新畫面();

  if (!檢查結束()) {
    顯示突發事件();
  }

  更新畫面();
}

function 選擇角色(按鈕) {
  if (狀態.移動中) return;

  狀態.角色 = 按鈕.dataset.character;
  狀態.角色名稱 = 按鈕.dataset.name;
  玩家.textContent = 狀態.角色;

  document.querySelectorAll('.character-select button').forEach((角色按鈕) => {
    角色按鈕.classList.toggle('selected', 角色按鈕 === 按鈕);
  });

  更新畫面();
  顯示訊息(`已選擇角色：${狀態.角色名稱}。`);
}

function 處理突發選項(選項) {
  const 結果 = 突發選項[選項];
  狀態.等待突發事件 = false;
  元件.突發彈窗.classList.add('hidden');
  調整金額(結果.金額);
  顯示卡牌({
    圖示: '👑',
    類型: '突發事件',
    標題: 結果.標題,
    訊息: 結果.訊息,
  });
  顯示訊息(`突發事件選擇：${結果.標題}。`);
  檢查結束();
  更新畫面();
}

function 重新開始() {
  狀態.金額 = 初始金額;
  狀態.位置 = 0;
  狀態.回合 = 0;
  狀態.骰子 = 1;
  狀態.遊戲狀態 = '進行中';
  狀態.移動中 = false;
  狀態.等待突發事件 = false;
  元件.卡牌彈窗.classList.add('hidden');
  元件.突發彈窗.classList.add('hidden');
  設定骰面(1);
  放置玩家(0);
  顯示訊息('選擇角色後，按下擲骰子開始冒險！');
  更新畫面();
}

元件.擲骰按鈕.addEventListener('click', 擲骰子);
元件.重開按鈕.addEventListener('click', 重新開始);
元件.彈窗按鈕.addEventListener('click', 關閉卡牌);
document.querySelectorAll('.character-select button').forEach((按鈕) => {
  按鈕.addEventListener('click', () => 選擇角色(按鈕));
});
document.querySelectorAll('.boss-actions button').forEach((按鈕) => {
  按鈕.addEventListener('click', () => 處理突發選項(按鈕.dataset.choice));
});

建立棋盤();
window.addEventListener('resize', () => 放置玩家(狀態.位置));
requestAnimationFrame(() => {
  設定骰面(1);
  放置玩家(0);
  更新畫面();
});
