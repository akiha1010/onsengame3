const gameArea = document.getElementById('gameArea');
const onsen = document.getElementById('onsen');

let badCount = 0;
let currentOpacity = 0; // 濁り度 0～1
let gameTime = 15000; // 15秒
let spawnInterval = 1000; // 1秒ごとに出現

// キャラクター画像のリスト
const badImages = Array.from({ length: 8 }, (_, i) => `bad${i+1}.png`);
const redImages = Array.from({ length: 4 }, (_, i) => `red${i+1}.png`);

// キャラクターサイズ（画面幅の割合で自動調整）
function getCharSize() {
    return Math.min(window.innerWidth * 0.15, 225); // 最大225px
}

// 湯船の高さ（画面サイズに応じて）
function updateOnsenSize() {
    onsen.style.height = Math.min(window.innerHeight * 0.2, 150) + 'px';
}
updateOnsenSize();
window.addEventListener('resize', updateOnsenSize);

// キャラクター出現
function spawnCharacter() {
    const char = document.createElement('img');
    char.className = 'character';

    // 赤 or 悪キャラ
    const isBad = Math.random() < 0.7;
    let imgSrc;
    if (isBad) {
        imgSrc = badImages[Math.floor(Math.random() * badImages.length)];
        char.dataset.bad = '1';
    } else {
        imgSrc = redImages[Math.floor(Math.random() * redImages.length)];
        char.dataset.bad = '0';
    }

    char.src = imgSrc;

    const CHAR_SIZE = getCharSize();
    char.style.width = CHAR_SIZE + 'px';
    char.style.height = CHAR_SIZE + 'px';
    char.style.position = 'absolute';
    char.style.left = Math.random() * (window.innerWidth - CHAR_SIZE) + 'px';
    char.style.top = '0px';

    gameArea.appendChild(char);
    moveCharacter(char, CHAR_SIZE);
}

// キャラクター移動
function moveCharacter(char, CHAR_SIZE) {
    let pos = 0;
    let reachedOnsen = false;

    // ランダム速度
    const speed = 1.5 + Math.random() * 2; // 1.5～3.5 px/frame

    const id = setInterval(() => {
        pos += speed;
        char.style.top = pos + 'px';

        if (pos + CHAR_SIZE >= window.innerHeight - parseInt(onsen.style.height) && !reachedOnsen) {
            reachedOnsen = true;
            if (char.dataset.bad === '1' || char.dataset.bad === 'ok') {
                badCount++;
            }
            char.remove();
            clearInterval(id);
        }
    }, 20);

    // クリック・タップ対応
    const handleClick = (e) => {
        e.preventDefault();
        if (char.dataset.bad === '1') {
            reachedOnsen = true;
            char.remove();
            clearInterval(id);
        } else if (char.dataset.bad === '0') {
            char.src = 'okooko.png';
            char.dataset.bad = 'ok';
        }
    };
    char.addEventListener('click', handleClick);
    char.addEventListener('touchstart', handleClick);
}

// 湯船の濁り更新
function updateOnsen() {
    const targetOpacity = Math.min(badCount * 0.25, 1);
    currentOpacity += (targetOpacity - currentOpacity) * 0.05;

    const r = Math.floor(102 * (1 - currentOpacity));
    const g = Math.floor(204 * (1 - currentOpacity));
    const b = Math.floor(255 * (1 - currentOpacity));
    onsen.style.background = `rgb(${r},${g},${b})`;

    requestAnimationFrame(updateOnsen);
}

// ゲーム開始
const spawnTimer = setInterval(spawnCharacter, spawnInterval);
updateOnsen();

// 15秒後にホームページへ
setTimeout(() => {
    clearInterval(spawnTimer);
    localStorage.setItem('onsenMuddy', currentOpacity);
    window.location.href = 'onsen_homepage.html';
}, gameTime);
