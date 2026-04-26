let crashState = { active: false, mult: 1.00, interval: null, bet: 0, cashedOut: false };

function renderCrash() {
  return `
    <h1>🚀 Крах</h1>
    <div class="crash-display" id="crashDisplay">1.00x</div>
    ${betPanel()}
    <button class="btn-primary" id="crashStartBtn" onclick="startCrash()">Запустить 🚀</button>
    <button class="btn-secondary" id="crashCashBtn" onclick="cashoutCrash()" style="display:none">ЗАБРАТЬ</button>
    <div id="result"></div>
  `;
}

async function startCrash() {
  const bet = getBet(); if (!bet) return;
  crashState.bet = bet;
  crashState.mult = 1.00;
  crashState.cashedOut = false;
  crashState.active = true;
  
  document.getElementById('crashStartBtn').style.display = 'none';
  document.getElementById('crashCashBtn').style.display = 'block';
  const display = document.getElementById('crashDisplay');
  display.classList.remove('crashed');
  
  // Получаем точку краха заранее
  const r = Math.random();
  const crashPoint = Math.max(1.01, 0.97 / (1 - r));
  
  crashState.interval = setInterval(() => {
    crashState.mult += 0.01 + crashState.mult * 0.005;
    display.textContent = crashState.mult.toFixed(2) + 'x';
    
    if (crashState.mult >= crashPoint) {
      clearInterval(crashState.interval);
      crashState.active = false;
      display.classList.add('crashed');
      display.textContent = '💥 ' + crashPoint.toFixed(2) + 'x';
      
      if (!crashState.cashedOut) {
        playAPI('crash', crashState.bet, { cashout: 0 }).then(d => d && showResult(d, crashState.bet));
      }
      
      document.getElementById('crashStartBtn').style.display = 'block';
      document.getElementById('crashCashBtn').style.display = 'none';
    }
  }, 80);
}

async function cashoutCrash() {
  if (!crashState.active || crashState.cashedOut) return;
  crashState.cashedOut = true;
  const cashMult = crashState.mult;
  clearInterval(crashState.interval);
  crashState.active = false;
  
  const data = await playAPI('crash', crashState.bet, { cashout: cashMult });
  if (data) showResult(data, crashState.bet);
  
  document.getElementById('crashStartBtn').style.display = 'block';
  document.getElementById('crashCashBtn').style.display = 'none';
}

function renderCoinflip() {
  return `
    <h1>🪙 Монетка</h1>
    <div class="coin-display" id="coin">🪙</div>
    ${betPanel()}
    <div class="choice-buttons">
      <button class="high" onclick="playCoin('heads')">👑 Орёл</button>
      <button class="low" onclick="playCoin('tails')">🔢 Решка</button>
    </div>
    <div id="result"></div>
  `;
}

async function playCoin(choice) {
  const bet = getBet(); if (!bet) return;
  const coin = document.getElementById('coin');
  let i = 0;
  const inter = setInterval(() => { coin.textContent = i++ % 2 ? '👑' : '🔢'; }, 100);
  await new Promise(r => setTimeout(r, 1000));
  clearInterval(inter);
  const data = await playAPI('coinflip', bet, choice);
  if (data) {
    coin.textContent = data.data.flip === 'heads' ? '👑' : '🔢';
    showResult(data, bet);
  }
}
