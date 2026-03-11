/**
 * 카드 뒤집기 게임 - 주술회전 캐릭터, 스톱워치
 */

// 주술회전 캐릭터 (images 폴더에 저장된 위키미디어 이미지)
const CHARACTERS = [
  { id: 'yuji', name: '이타도리 유지', file: 'yuji.png' },
  { id: 'megumi', name: '후시구로 메구미', file: 'megumi.png' },
  { id: 'nobara', name: '쿠기사키 노바라', file: 'nobara.png' },
  { id: 'gojo', name: '고죠 사토루', file: 'gojo.png' },
  { id: 'sukuna', name: '스쿠나', file: 'sukuna.jpg' },
  { id: 'yuta', name: '옥코츠 유타', file: 'yuta.png' }
];
const PAIRS = 6;

const board = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const timerEl = document.getElementById('timer');
const restartBtn = document.getElementById('restart');
const winModal = document.getElementById('win-modal');
const finalMovesEl = document.getElementById('final-moves');
const finalTimeEl = document.getElementById('final-time');
const playAgainBtn = document.getElementById('play-again');

let cards = [];
let flipped = [];
let moves = 0;
let matched = 0;
let timer = null;
let stopwatchStart = 0;
let stopwatchInterval = null;
let lock = false;

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getCharacterById(id) {
  return CHARACTERS.find(c => c.id === id);
}

function createCards() {
  const ids = CHARACTERS.slice(0, PAIRS).map(c => c.id);
  const deck = shuffle([...ids, ...ids]);

  board.innerHTML = '';
  cards = [];
  flipped = [];
  matched = 0;
  moves = 0;
  lock = false;
  stopwatchStart = 0;
  movesEl.textContent = '0';
  timerEl.textContent = '00:00.000';
  winModal.classList.add('hidden');

  if (stopwatchInterval) {
    clearInterval(stopwatchInterval);
    stopwatchInterval = null;
  }

  deck.forEach((charId, index) => {
    const char = getCharacterById(charId);
    const imgSrc = `images/${char.file}`;
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = index;
    card.dataset.characterId = charId;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back"></div>
        <div class="card-face card-front">
          <img src="${imgSrc}" alt="${char.name}" loading="lazy">
        </div>
      </div>
    `;
    card.addEventListener('click', () => handleCardClick(card));
    board.appendChild(card);
    cards.push(card);
  });
}

function formatStopwatch(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const msPart = Math.floor(ms % 1000);
  return (
    m.toString().padStart(2, '0') + ':' +
    s.toString().padStart(2, '0') + '.' +
    msPart.toString().padStart(3, '0')
  );
}

let lastTickSec = -1;

function startStopwatch() {
  if (stopwatchInterval) return;
  stopwatchStart = Date.now();
  lastTickSec = -1;
  stopwatchInterval = setInterval(() => {
    const elapsed = Date.now() - stopwatchStart;
    const totalSec = Math.floor(elapsed / 1000);
    timerEl.textContent = formatStopwatch(elapsed);
    if (totalSec !== lastTickSec) {
      lastTickSec = totalSec;
      timerEl.classList.remove('timer-value--tick');
      void timerEl.offsetWidth;
      timerEl.classList.add('timer-value--tick');
      setTimeout(() => timerEl.classList.remove('timer-value--tick'), 150);
    }
  }, 50);
}

function handleCardClick(card) {
  if (lock) return;
  if (card.classList.contains('flipped') || card.classList.contains('matched')) return;

  startStopwatch();
  card.classList.add('flipped');
  flipped.push(card);

  if (flipped.length === 2) {
    lock = true;
    moves++;
    movesEl.textContent = moves;

    const [first, second] = flipped;
    if (first.dataset.characterId === second.dataset.characterId) {
      first.classList.add('matched');
      second.classList.add('matched');
      matched += 2;
      flipped.length = 0;
      lock = false;

      if (matched === PAIRS * 2) {
        if (stopwatchInterval) clearInterval(stopwatchInterval);
        const elapsed = Date.now() - stopwatchStart;
        finalMovesEl.textContent = moves;
        finalTimeEl.textContent = formatStopwatch(elapsed);
        setTimeout(() => winModal.classList.remove('hidden'), 400);
      }
    } else {
      setTimeout(() => {
        first.classList.remove('flipped');
        second.classList.remove('flipped');
        flipped.length = 0;
        lock = false;
      }, 320);
    }
  }
}

restartBtn.addEventListener('click', createCards);
playAgainBtn.addEventListener('click', createCards);

createCards();
