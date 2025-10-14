// index.js (오류 수정 및 기능 통합 최종본)

// ===============================================================
// 1. 초기 설정: 필요한 모든 요소를 한 번만 가져오기
// ===============================================================
const gifLayer = document.getElementById('gif-mosaic-layer');
const boxLayer = document.getElementById('box-layer');
const sizeUpBtn = document.getElementById('size-up-btn');
const sizeDownBtn = document.getElementById('size-down-btn');
const resetSizeBtn = document.getElementById('reset-size-btn');
const addressee = document.getElementById('addressee');
const sender = document.getElementById('sender');
const bodyInput = document.getElementById('body');
const monitor1 = document.getElementById('monitor1');
const monitor2 = document.getElementById('monitor2');
const monitor3 = document.getElementById('monitor3');
const gameMessage = document.getElementById('game-message');
const moonImg = document.getElementById('moon-img');
const sunImg = document.getElementById('sun-img');
const earthImg = document.getElementById('earth-img');
const captureButton = document.getElementById('capture-button');

// 상태 관리 변수
const starSymbols = ['&&*', '╲', '☾', '★', '☆', '✦', '⛤', '⟡', '⋆.˚', '⋆｡', '⊹', ''];
let userTextChunks = [];
let sizeStep = 0;
let selectedEclipseType = '';
let gameAnswer = [];
let playerSequence = [];
const MAX_SEQUENCE_LENGTH = 3;

// ===============================================================
// 2. 핵심 기능 함수들
// ===============================================================

function applyAllSizes() {
    const BASE_GIF_SIZE = 100, BASE_BOX_SIZE = 100, BASE_FONT_SIZE = 1.2;
    const STEP = 20, FONT_STEP = 0.2;
    const newGifSize = Math.max(20, BASE_GIF_SIZE + (sizeStep * STEP));
    const newBoxSize = Math.max(20, BASE_BOX_SIZE + (sizeStep * STEP));
    const newFontSize = Math.max(0.5, BASE_FONT_SIZE + (sizeStep * FONT_STEP));

    boxLayer.innerHTML = '';
    const screenWidth = window.innerWidth, screenHeight = window.innerHeight;
    const cols = Math.ceil(screenWidth / newBoxSize), rows = Math.ceil(screenHeight / newBoxSize);

    for (let i = 0; i < cols * rows; i++) {
        const box = document.createElement('div');
        box.classList.add('opacity-box');
        box.classList.add(Math.random() < 0.5 ? 'style-a' : 'style-b');
        boxLayer.appendChild(box);
    }

    gifLayer.style.backgroundSize = `${newGifSize}px`;
    boxLayer.style.gridTemplateColumns = `repeat(auto-fill, ${newBoxSize}px)`;
    boxLayer.style.gridAutoRows = `${newBoxSize}px`;
    document.querySelectorAll('.opacity-box').forEach(box => {
        box.style.fontSize = `${newFontSize}rem`;
    });
}

function updateTileContent() {
    document.querySelectorAll('.opacity-box').forEach(box => {
        if (Math.random() < 0.1) {
            const content = (Math.random() < 0.7 && userTextChunks.length > 0)
                ? userTextChunks[Math.floor(Math.random() * userTextChunks.length)]
                : starSymbols[Math.floor(Math.random() * starSymbols.length)];
            box.textContent = content;
        }
    });
}

function updateAllTextChunks() {
    const combinedText = addressee.value + bodyInput.value + sender.value;
    userTextChunks = [];
    if (combinedText.length > 0) {
        for (let i = 0; i < combinedText.length; i += 2) {
            userTextChunks.push(combinedText.substring(i, i + 2));
        }
    }
}

function initializeGame() {
    const eclipseType = localStorage.getItem('eclipseName');
    
    // ▼▼▼ 여기가 수정한 부분 ▼▼▼
    if (eclipseType && eclipseType.includes('일식')) {
        selectedEclipseType = 'Solar';
        gameAnswer = [1, 2, 3];
        document.querySelector('#mini-game-section p:nth-child(2)').innerHTML = '순서: [달] - [태양] - [지구] (키보드 1, 2, 3으로 맞추세요)';
    } else if (eclipseType && eclipseType.includes('월식')) {
        selectedEclipseType = 'Lunar';
        gameAnswer = [2, 3, 1];
        document.querySelector('#mini-game-section p:nth-child(2)').innerHTML = '순서: [태양] - [지구] - [달] (키보드 1, 2, 3으로 맞추세요)';
    } else {
        selectedEclipseType = 'Unknown';
        gameAnswer = [1, 2, 3]; // 기본값
    }
    // ▲▲▲ 여기까지 ▲▲▲

    playerSequence = [];
    gameMessage.textContent = '순서대로 키를 눌러보세요!';
    document.querySelectorAll('.game-planet').forEach(planet => {
        planet.classList.remove('selected', 'correct', 'wrong');
        planet.style.order = 0;
    });
    captureButton.disabled = true;
    captureButton.style.cursor = 'not-allowed';
    document.removeEventListener('keydown', handleKeyPress);
    document.addEventListener('keydown', handleKeyPress);
    updatePlanetDisplay();
}

function updatePlanetDisplay() {
    moonImg.style.order = playerSequence.indexOf(1) !== -1 ? playerSequence.indexOf(1) : 0;
    sunImg.style.order = playerSequence.indexOf(2) !== -1 ? playerSequence.indexOf(2) : 0;
    earthImg.style.order = playerSequence.indexOf(3) !== -1 ? playerSequence.indexOf(3) : 0;
}

function handleKeyPress(event) {
    if (!captureButton.disabled) return;
    const key = parseInt(event.key);
    let selectedPlanet = null;
    let planetIndex = 0;

    if (key === 1) { selectedPlanet = moonImg; planetIndex = 1; }
    else if (key === 2) { selectedPlanet = sunImg; planetIndex = 2; }
    else if (key === 3) { selectedPlanet = earthImg; planetIndex = 3; }

    if (selectedPlanet && playerSequence.length < MAX_SEQUENCE_LENGTH && !playerSequence.includes(planetIndex)) {
        selectedPlanet.classList.add('selected');
        setTimeout(() => selectedPlanet.classList.remove('selected'), 300);
        playerSequence.push(planetIndex);
        updatePlanetDisplay();
        if (playerSequence.length === MAX_SEQUENCE_LENGTH) {
            checkGameResult();
        }
    }
}

function checkGameResult() {
    const isCorrect = playerSequence.every((val, index) => val === gameAnswer[index]);
    if (isCorrect) {
        gameMessage.textContent = '정답입니다! 편지 이미지를 저장할 수 있습니다.';
        document.querySelectorAll('.game-planet').forEach(p => p.classList.add('correct'));
        captureButton.disabled = false;
        captureButton.style.cursor = 'pointer';
        document.removeEventListener('keydown', handleKeyPress);
    } else {
        gameMessage.textContent = '틀렸습니다. 다시 시도해 보세요.';
        document.querySelectorAll('.game-planet').forEach(p => p.classList.add('wrong'));
        setTimeout(() => initializeGame(), 1500);
    }
}

// ▼▼▼ 여기가 교체된 캡처 함수 ▼▼▼
async function captureLetterWithBlob() {
    captureButton.disabled = true;
    gameMessage.textContent = '이미지 생성 중...';
    
    const bgGifUrl = gifLayer.style.backgroundImage.slice(5, -2);
    const wrapLetterElement = document.querySelector('.wrap-letter');
    let blobUrl = null;

    try {
        const response = await fetch(bgGifUrl);
        const blob = await response.blob();
        blobUrl = URL.createObjectURL(blob);

        const canvas = await html2canvas(wrapLetterElement, {
            backgroundColor: null,
            useCORS: true,
            onclone: (clonedDoc) => {
                const clonedWrapLetter = clonedDoc.querySelector('.wrap-letter');
                if (clonedWrapLetter && blobUrl) {
                    clonedWrapLetter.style.backgroundImage = `url(${blobUrl})`;
                    clonedWrapLetter.style.backgroundSize = 'cover';
                    clonedWrapLetter.style.backgroundPosition = 'center';
                }
            }
        });

        const image = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = 'my-letter.png';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        gameMessage.textContent = '편지 이미지가 성공적으로 저장되었습니다!';
    } catch (error) {
        console.error('화면 캡처 실패:', error);
        gameMessage.textContent = '이미지 저장에 실패했습니다. 콘솔을 확인해주세요.';
    } finally {
        captureButton.disabled = false;
        if (blobUrl) {
            URL.revokeObjectURL(blobUrl);
        }
    }
}

// ===============================================================
// 3. 이벤트 리스너 및 초기 실행 코드
// ===============================================================

document.addEventListener('DOMContentLoaded', () => {
    const storedGifUrl = localStorage.getItem('eclipseBackgroundGif');
    const selectedName = localStorage.getItem('eclipseName');
    const selectedDate = localStorage.getItem('eclipseDate');
    
    document.getElementById('selected-name').textContent = selectedName || '';
    if (selectedDate) {
        document.getElementById('selected-date').textContent = `${selectedDate.split('<br>')[0]}에`;
    }
    if (storedGifUrl) {
        gifLayer.style.backgroundImage = `url(${storedGifUrl})`;
    }

    applyAllSizes();
    setInterval(() => {
        document.querySelectorAll('.opacity-box').forEach(box => {
            box.style.opacity = Math.random() < 0.5 ? '0' : '1';
        });
    }, 800);
    setInterval(updateTileContent, 100);
    initializeGame();
});

addressee.oninput = () => { monitor1.innerHTML = addressee.value; updateAllTextChunks(); };
sender.oninput = () => { monitor2.innerHTML = sender.value; updateAllTextChunks(); };
bodyInput.oninput = () => { monitor3.innerHTML = bodyInput.value; updateAllTextChunks(); };

sizeUpBtn.addEventListener('click', () => { sizeStep++; applyAllSizes(); });
sizeDownBtn.addEventListener('click', () => { sizeStep--; applyAllSizes(); });
resetSizeBtn.addEventListener('click', () => { sizeStep = 0; applyAllSizes(); });

// 캡처 버튼에는 새로 만든 함수를 연결
captureButton.addEventListener('click', captureLetterWithBlob);